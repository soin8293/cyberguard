#requires -Version 7.5
[CmdletBinding()]
param([string]$ToolkitRoot=(Join-Path $PSScriptRoot '../../windows-agent-hardener'))
$ErrorActionPreference='Stop'
$dist=Join-Path $PSScriptRoot '../agent-dist'
$files=[ordered]@{}
$files['LICENSE']=Join-Path $PSScriptRoot '../LICENSE'
$files['CyberGuard.cmd']=Join-Path $PSScriptRoot '../CyberGuard.cmd'
foreach($name in @('cyberguard.cjs','cyberguard.cjs.LEGAL.txt','SKILL.md','THIRD-PARTY.txt')){
  $files[$name]=Join-Path $dist $name
}
$files['Saved-Reports.html']=Join-Path $dist 'CyberGuard.html'
$files['AGENTS.md']=Join-Path $dist 'SKILL.md'
foreach($name in @('README.md','Start-CyberGuard.ps1','Get-Registrations.ps1')){
  $files[$name]=Join-Path "$PSScriptRoot/windows" $name
}
foreach($name in @('Invoke-WindowsDefense.ps1','Invoke-ExternalExposureAudit.ps1','Invoke-WindowsUpdateInventory.ps1',
  'Invoke-ProtectionReadiness.ps1','Invoke-SignInAuditInventory.ps1','Convert-SecurityCase.ps1',
  'Get-DefenseLanes.ps1','Get-GuidedSecurityCase.ps1','Save-CaseEnvelope.ps1','data/control-cards.json')){
  $files["Toolkit/$name"]=Join-Path $ToolkitRoot $name
}
$hashes=[ordered]@{}
$path=Join-Path $dist ('CyberGuard-Windows-Kit-'+[datetime]::UtcNow.ToString('yyyyMMdd-HHmmss')+'.zip')
$zip=[IO.Compression.ZipFile]::Open($path,'Create')
try{
  foreach($name in $files.Keys){
    $file=Get-Item -LiteralPath $files[$name]
    if($file.LinkType -or $file.PSIsContainer){throw 'Expected a regular file.'}
    if($file.Extension -eq '.ps1'){
      $errors=$null
      [void][System.Management.Automation.Language.Parser]::ParseFile($file.FullName,[ref]$null,[ref]$errors)
      if($errors.Count){throw $errors[0]}
    }
    $hashes[$name]=(Get-FileHash -LiteralPath $file.FullName).Hash
    [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$file.FullName,$name)
  }
  $entry=$zip.CreateEntry('checksums.json')
  $out=$entry.Open()
  try{$out.Write([Text.Encoding]::UTF8.GetBytes(($hashes|ConvertTo-Json)))}finally{$out.Dispose()}
}finally{$zip.Dispose()}
[ordered]@{archive=$path;sha256=(Get-FileHash -LiteralPath $path).Hash;files=$hashes.Count+1} | ConvertTo-Json
