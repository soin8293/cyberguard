#requires -Version 7.5
# Test the real launcher in an isolated package. Replace only data collectors with synthetic inputs.
[CmdletBinding()]
param([Parameter(Mandatory)][string]$Archive,[Parameter(Mandatory)][string]$EmptyDestination,[ValidatePattern("^[a-zA-Z0-9_-]+$")][string]$SourceFolder)
$ErrorActionPreference='Stop'
if(Test-Path -LiteralPath $EmptyDestination){throw 'Use a new test directory.'}
Expand-Archive -LiteralPath $Archive -DestinationPath $EmptyDestination
$dir=(Get-Item -LiteralPath $EmptyDestination).FullName
$root=$dir
if($SourceFolder){
  $root=(Get-Item -LiteralPath (Join-Path $dir $SourceFolder)).FullName
  $dir=Join-Path $root 'windows'
  if((Get-FileHash -LiteralPath (Join-Path $root 'CyberGuard.cmd')).Hash -ne (Get-FileHash -LiteralPath (Join-Path $dir 'CyberGuard.cmd')).Hash){throw 'Launcher drift'}
}
$launcher=Join-Path $dir 'Start-CyberGuard.ps1'
$manifest=Join-Path $dir 'checksums.json'
$original=Get-Content -LiteralPath $manifest -Raw
function Assert-Denied([string]$reason) {
  $msg=pwsh -NoProfile -File $launcher -Mode Setup 2>&1 | Out-String
  if(!$LASTEXITCODE -or $msg -notmatch $reason){throw 'Unexpected Setup outcome.'}
}
$setup= & (Join-Path $root 'CyberGuard.cmd') setup | ConvertFrom-Json
if($LASTEXITCODE -or $setup.checkedFiles -ne 21 -or $setup.collection -ne $false){throw 'Setup failed'}
'{}' | Set-Content -LiteralPath $manifest
Assert-Denied 'Incomplete package manifest'
$partial=$original | ConvertFrom-Json -AsHashtable
$partial.Remove('cyberguard.cjs')
$partial | ConvertTo-Json | Set-Content -LiteralPath $manifest
Assert-Denied 'Incomplete package manifest'
$partial['extra.txt']='0'*64
$partial | ConvertTo-Json | Set-Content -LiteralPath $manifest
Assert-Denied 'Invalid package entry'
$original | Set-Content -LiteralPath $manifest

$fixture=@'
param($OutFile)
$dir=Split-Path -Parent $OutFile
$acl=Get-Acl -LiteralPath (Split-Path -Parent $PSScriptRoot)
if(!$acl.AreAccessRulesProtected){throw 'Expected private test folder'}
[IO.FileSystemAclExtensions]::Create([IO.DirectoryInfo]::new($dir),$acl)
$checks=@{}
foreach($id in 'os defender firewall networkProfiles firewallExplicitAdminPortAllows remoteAccess localAccounts tcpListeners udpBindings windowsHotfixes eventLogAvailability osVolumeProtection'.Split(' ')){
  $checks[$id]=@{checkId=$id;target='local-machine';queryStatus='failed';coverage='unknown';data=$null}
}
$when=[datetime]::UtcNow
if(Test-Path -LiteralPath (Join-Path $PSScriptRoot 'data/stale.json')){ $when=$when.AddMinutes(-4) }
@{schemaVersion=4;observedAt=$when.ToString('o');auditScriptSha256='a'*64;evidenceTrust='local-unverified'
  checks=$checks;findings=@(@{level='unknown';id='os-volume-protection-unreadable';evidence='fixture';interpretation='test'})} |
  ConvertTo-Json -Depth 8 | Out-File -LiteralPath $OutFile -NoClobber -Encoding utf8NoBOM
'@
$registration=@'
param($Native,$Envelope,$Destination)
@{source='local-windows-registrations-v1';nativeHash=(Get-FileHash $Native).Hash;caseHash=(Get-FileHash $Envelope).Hash
  started=[datetime]::UtcNow.ToString('o');observedAt=[datetime]::UtcNow.ToString('o')
  desktopStatus='observed';packageStatus='unknown';packages=@()
  desktop=@(@{name='Fixture';version='1.0';scope='CurrentUser'})} |
  ConvertTo-Json -Depth 5 | Out-File -LiteralPath $Destination -NoClobber -Encoding utf8NoBOM
'@
$stubs=@{
  'Toolkit/Invoke-ExternalExposureAudit.ps1'=$fixture
  'Toolkit/Invoke-SignInAuditInventory.ps1'='throw "fixture"'
  'Toolkit/Invoke-WindowsUpdateInventory.ps1'='throw "fixture"'
  'Toolkit/Invoke-ProtectionReadiness.ps1'='throw "fixture"'
  'Get-Registrations.ps1'=$registration
}
$hashes=$original | ConvertFrom-Json -AsHashtable
foreach($name in $stubs.Keys){
  $file=Join-Path $dir $name
  [IO.File]::WriteAllText($file,$stubs[$name])
  $hashes[$name]=(Get-FileHash -LiteralPath $file).Hash
}
Assert-Denied 'Package file changed'
$hashes | ConvertTo-Json | Set-Content -LiteralPath $manifest
foreach($name in $stubs.Keys){
  if([IO.File]::ReadAllText((Join-Path $dir $name)) -cne $stubs[$name]){throw 'Collectors must be synthetic.'}
}
$run=pwsh -NoProfile -File $launcher -Mode Check -Device SyntheticFixture
if($LASTEXITCODE){throw 'Synthetic package run failed.'}
$summary=$run | ConvertFrom-Json -DateKind String
if($summary.mode -ne 'Check' -or $summary.desktop -ne 1 -or $null -ne $summary.packages -or
  $summary.findings.Count -ne 1 -or $summary.coverage.Count -ne 12 -or $summary.combined.lanes.claim -ne 'bounded-evidence-only' -or
  !(Test-Path -LiteralPath $summary.dashboard)){throw 'Synthetic handoff incomplete.'}
# Intercept only the OS file association, keeping the actual launcher and renderer.
$openedPaths=[Collections.Generic.List[string]]::new()
function Invoke-Item {
  [CmdletBinding()]
  param([string]$LiteralPath)
  $openedPaths.Add($LiteralPath)
}
$start=& $launcher -Mode Start -Device SyntheticFixture | ConvertFrom-Json -DateKind String
 $openedPath=$openedPaths[0]
if($openedPaths.Count -ne 1 -or !$start.openRequested -or $openedPath -ne $start.dashboard -or $openedPath -eq $summary.dashboard -or
   !(Test-Path -LiteralPath $openedPath) -or $start.findings.Count -ne 1){throw 'Start failed to open the new dashboard.'}
Write-Output $openedPath
# Exercise the public command with both collectors still stubbed. Record the OS open target.
$originalLauncher=[IO.File]::ReadAllText($launcher)
$intercept=$originalLauncher.Replace('Invoke-Item -LiteralPath $output -ErrorAction Stop','[IO.File]::WriteAllText((Join-Path $PSScriptRoot "opened.txt"),$output)')
if($intercept -eq $originalLauncher){throw 'Missing shell interception'}
try {
  [IO.File]::WriteAllText($launcher,$intercept)
  $hashes['Start-CyberGuard.ps1']=(Get-FileHash $launcher).Hash
  $hashes | ConvertTo-Json | Set-Content -LiteralPath $manifest
  Push-Location -LiteralPath $root
  try { $receipt= & .\CyberGuard.cmd | Out-String } finally { Pop-Location }
  $opened=[IO.File]::ReadAllText((Join-Path $dir 'opened.txt'))
  if($LASTEXITCODE -or !$receipt.Contains($opened) -or !(Test-Path -LiteralPath $opened) -or $opened -eq $openedPath){throw 'Public command failed'}
  'PASS CyberGuard.cmd with synthetic data'
} finally {
  [IO.File]::WriteAllText($launcher,$originalLauncher)
  $hashes['Start-CyberGuard.ps1']=(Get-FileHash $launcher).Hash
}
$stale=Join-Path $dir 'Toolkit/Invoke-ExternalExposureAudit.ps1'
[IO.File]::WriteAllText($stale,$fixture.Replace('$when=[datetime]::UtcNow','$when=[datetime]::UtcNow.AddMinutes(-4)'))
$hashes['Toolkit/Invoke-ExternalExposureAudit.ps1']=(Get-FileHash $stale).Hash
$hashes | ConvertTo-Json | Set-Content -LiteralPath $manifest
$msg=pwsh -NoProfile -File $launcher -Mode Start -Device SyntheticStale 2>&1 | Out-String
if(!$LASTEXITCODE -or $msg -notmatch 'Unexpected capture time'){throw 'Old evidence was not correctly rejected.'}
'PASS Setup, four denial cases, synthetic Start and Check, missing source, stale capture denial'

