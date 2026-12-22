#requires -Version 7.5
# Verify the unopened archive. Never execute or extract an archive entry here.
[CmdletBinding()]
param(
  [Parameter(Mandatory)][string]$Archive,
  [Parameter(Mandatory)][ValidatePattern('^[a-fA-F0-9]{64}$')][string]$ExpectedSha256
)
$ErrorActionPreference='Stop'
$expected=@(
 'LICENSE','CyberGuard.cmd','cyberguard.cjs','cyberguard.cjs.LEGAL.txt','Saved-Reports.html','AGENTS.md','README.md','SKILL.md',
 'Start-CyberGuard.ps1','Get-Registrations.ps1','THIRD-PARTY.txt','checksums.json',
 'Toolkit/Invoke-WindowsDefense.ps1','Toolkit/Invoke-ExternalExposureAudit.ps1',
 'Toolkit/Invoke-WindowsUpdateInventory.ps1','Toolkit/Invoke-ProtectionReadiness.ps1',
 'Toolkit/Invoke-SignInAuditInventory.ps1','Toolkit/Convert-SecurityCase.ps1',
 'Toolkit/Get-DefenseLanes.ps1','Toolkit/Get-GuidedSecurityCase.ps1',
 'Toolkit/Save-CaseEnvelope.ps1','Toolkit/data/control-cards.json'
)
$file=Get-Item -LiteralPath $Archive
if($file.PSIsContainer -or $file.LinkType -or $file.Length -gt 16MB){throw 'Unexpected archive type or size.'}
$stream=[IO.File]::OpenRead($file.FullName)
try {
  $digest=[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($stream))
  if($digest -ne $ExpectedSha256){throw 'Archive SHA-256 mismatch.'}
  $stream.Position=0
  $zip=[IO.Compression.ZipArchive]::new($stream,[IO.Compression.ZipArchiveMode]::Read,$true)
  try {
    if($zip.Entries.Count -ne $expected.Count){throw 'Unexpected entry count.'}
    $files=@{}
    $total=0
    foreach($entry in $zip.Entries){
      $name=$entry.FullName
      $total+=$entry.Length
      if($name -cnotin $expected -or $files.ContainsKey($name) -or
         ($entry.ExternalAttributes -band 0x410) -or
         (($entry.ExternalAttributes -shr 16) -band 0xf000) -notin 0,0x8000 -or
         $entry.Length -lt 1 -or $entry.Length -gt 8MB -or $total -gt 20MB){
        throw 'Unexpected, duplicate or oversized entry.'
      }
      $inputStream=$entry.Open()
      try {
        $bytes=[byte[]]::new($entry.Length)
        $inputStream.ReadExactly($bytes,0,$bytes.Length)
        if($inputStream.ReadByte() -ne -1){throw 'Entry length mismatch.'}
      } finally {$inputStream.Dispose()}
      $files[$name]=[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($bytes))
      $text=[Text.UTF8Encoding]::new($false,$true).GetString($bytes)
      if($text -match '(?i)[a-z]:[\\/]+Users[\\/]+|-----BEGIN [A-Z ]*PRIVATE KEY-----|<template id="cyberguard-review">[A-Za-z0-9+/]{100}|(?:^|\s)(?:\d{6}-){7}\d{6}(?:\s|$)'){
        throw "Possible private data in $name."
      }
      if($name -ceq 'checksums.json'){$manifest=$text | ConvertFrom-Json -AsHashtable}
    }
    if($manifest -isnot [Collections.IDictionary] -or $manifest.Count -ne $expected.Count-1){throw 'Incomplete manifest.'}
    foreach($name in $expected){
      if($name -ceq 'checksums.json'){continue}
      if($name -cnotin $manifest.Keys -or $manifest[$name] -isnot [string] -or $manifest[$name] -ne $files[$name]){
        throw "Entry digest mismatch for $name."
      }
    }
    [pscustomobject]@{archiveSha256=$digest;entries=$files.Count;verifiedPayloads=$manifest.Count;signatureVerified=$false}
  } finally {$zip.Dispose()}
} finally {$stream.Dispose()}
