#requires -Version 7.5
[CmdletBinding()]
param(
  [ValidateSet('Setup','Start','Check','Review')][string]$Mode='Setup',
  [ValidatePattern('^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$')][string]$Device='This-PC',
  [string]$Report, [string]$Case, [string]$Inventory, [string]$Plan,
  [string]$Focus
)
$ErrorActionPreference='Stop'
if(!$IsWindows){throw 'CyberGuard requires Windows.'}
if($Mode -ne 'Review' -and ($Report -or $Case -or $Inventory -or $Plan -or $Focus)){throw 'Saved evidence and focus require Review.'}
if($Mode -eq 'Review' -and !$Report){throw 'Select a private native report explicitly.'}
$node=(Get-Command node.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
if([int](& $node -p 'process.versions.node.split(".")[0]') -lt 20 -or $LASTEXITCODE){throw 'Node.js 20 or newer is required.'}
$cli=Join-Path $PSScriptRoot 'cyberguard.cjs'
$manifest=Get-Content -LiteralPath (Join-Path $PSScriptRoot 'checksums.json') -Raw | ConvertFrom-Json -AsHashtable
$expected=@('LICENSE','CyberGuard.cmd','cyberguard.cjs','cyberguard.cjs.LEGAL.txt','Saved-Reports.html','AGENTS.md','SKILL.md','README.md','THIRD-PARTY.txt',
  'Start-CyberGuard.ps1','Get-Registrations.ps1','Toolkit/Invoke-WindowsDefense.ps1',
  'Toolkit/Invoke-ExternalExposureAudit.ps1','Toolkit/Invoke-WindowsUpdateInventory.ps1',
  'Toolkit/Invoke-ProtectionReadiness.ps1','Toolkit/Invoke-SignInAuditInventory.ps1',
  'Toolkit/Convert-SecurityCase.ps1','Toolkit/Get-DefenseLanes.ps1','Toolkit/Get-GuidedSecurityCase.ps1',
  'Toolkit/Save-CaseEnvelope.ps1','Toolkit/data/control-cards.json')
if($manifest -isnot [Collections.IDictionary] -or $manifest.Count -ne $expected.Count){throw 'Incomplete package manifest.'}
foreach($path in $manifest.Keys){
  if($path -cnotin $expected -or $manifest[$path] -isnot [string] -or $manifest[$path] -notmatch '^[a-f0-9]{64}$'){throw 'Invalid package entry.'}
  $item=Get-Item -LiteralPath (Join-Path $PSScriptRoot $path)
  if($item.PSIsContainer -or $item.LinkType -or (Get-FileHash -LiteralPath $item.FullName).Hash -ne $manifest[$path]){throw 'Package file changed. Stop and verify the original ZIP.'}
}
if($Mode -eq 'Setup'){
  [ordered]@{mode='Setup';platform='Windows';powershell=$PSVersionTable.PSVersion.ToString();node=(& $node --version)
    checkedFiles=$manifest.Count;collection=$false;result='Files and prerequisites checked. No device review performed.'} | ConvertTo-Json
  return
}
if(([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){
  throw 'Use a standard non-elevated PowerShell session.'
}
$parent=[Environment]::GetFolderPath('LocalApplicationData')
if(!$parent -or $parent -notmatch '^[a-z]:\\' -or [IO.DriveInfo]::new([IO.Path]::GetPathRoot($parent)).DriveType -ne 'Fixed'){throw 'Local application data folder unavailable.'}
for($d=[IO.DirectoryInfo]::new($parent); $d; $d=$d.Parent){
  if($d.Attributes -band [IO.FileAttributes]::ReparsePoint -or $d.Name -match '^(OneDrive.*|public|wwwroot|htdocs|dist)$' -or (Test-Path -LiteralPath (Join-Path $d.FullName '.git'))){ throw 'Choose a session with a private local application data folder.' }
}
$folder=Join-Path $parent ('CyberGuard-'+[guid]::NewGuid().ToString('N'))
$acl=[Security.AccessControl.DirectorySecurity]::new()
$acl.SetAccessRuleProtection($true,$false)
$allowed=@([Security.Principal.WindowsIdentity]::GetCurrent().User.Value,'S-1-5-18','S-1-5-32-544')
foreach($sid in $allowed){
  $acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new([Security.Principal.SecurityIdentifier]::new($sid),'FullControl','ContainerInherit,ObjectInherit','None','Allow'))
}
if(Test-Path -LiteralPath $folder){throw 'Output folder already exists.'}
[IO.FileSystemAclExtensions]::Create([IO.DirectoryInfo]::new($folder),$acl)
$actual=Get-Acl -LiteralPath $folder
if(!$actual.AreAccessRulesProtected -or $actual.Access.Count -ne 3 -or (Get-Item -LiteralPath $folder).LinkType){throw 'Private folder required.'}
foreach($entry in $actual.Access){
  if($entry.IdentityReference.Translate([Security.Principal.SecurityIdentifier]).Value -notin $allowed -or $entry.InheritanceFlags -ne 3){throw 'Unexpected report permissions.'}
}
if($Mode -in 'Start','Check'){
  $started=[datetimeoffset]::UtcNow
  $runtime=Join-Path $folder 'Toolkit'
  [void][IO.Directory]::CreateDirectory((Join-Path $runtime 'data'))
  foreach($path in $manifest.Keys){
    if(!$path.StartsWith('Toolkit/')){continue}
    $copy=Join-Path $folder $path
    [IO.File]::Copy((Join-Path $PSScriptRoot $path),$copy,$false)
    if((Get-FileHash -LiteralPath $copy).Hash -ne $manifest[$path]){throw 'Collector verification failed.'}
  }
  $result=(& (Join-Path $runtime 'Invoke-WindowsDefense.ps1') -Mode Check -Format Json -IncludeProtectionReadiness -IncludeSignInAudit -IncludeWindowsUpdates) -join [Environment]::NewLine | ConvertFrom-Json -DateKind String
  if($result.mode -cne 'Check' -or $result.synthetic -isnot [bool] -or $result.synthetic -or $result.reportFresh -ne $true){throw 'No fresh local case returned.'}
  $leaf=Join-Path $runtime 'private-reports'
  $Report=$result.privateReportPath
  $Case=$result.privateCasePath
  foreach($path in @($Report,$Case)){
    if([IO.Path]::GetDirectoryName($path) -ne $leaf -or (Get-Item -LiteralPath $path).LinkType){throw 'Unexpected evidence location.'}
  }
  if((Get-FileHash -LiteralPath $Report).Hash -ne $result.case.sourceSha256 -or (Get-FileHash -LiteralPath $Case).Hash -ne $result.privateCaseSha256){throw 'Capture changed.'}
  $capture=Get-Content -LiteralPath $Report -Raw | ConvertFrom-Json -DateKind String
  $observed=[datetimeoffset]::Parse($capture.observedAt)
  if($observed -lt $started -or $observed -gt [datetimeoffset]::UtcNow){throw 'Unexpected capture time.'}
  $Inventory=Join-Path $folder 'Installed-apps.json'
  & (Join-Path $PSScriptRoot 'Get-Registrations.ps1') -Native $Report -Envelope $Case -Destination $Inventory
}
$output=Join-Path $folder 'CyberGuard.html'
$arguments=@($cli,$Report,$Device,$output,'--interactive')
if($Case){$arguments+=@('--case',$Case)}
if($Inventory){$arguments+=@('--inventory',$Inventory)}
if($Plan){$arguments+=@('--plan',$Plan)}
if($Focus){$arguments+=@('--focus',$Focus)}
$json=& $node @arguments
if($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $output -PathType Leaf)){throw 'No verified review. Do not reuse an older file.'}
$review=($json -join [Environment]::NewLine) | ConvertFrom-Json -DateKind String
if($review.format -ne 'cyberguard.review.v2' -or $review.sha256 -ne (Get-FileHash -LiteralPath $Report).Hash -or
  ($Case -and $review.combined.sha256 -ne (Get-FileHash -LiteralPath $Case).Hash) -or
  ($Inventory -and $review.registrations.sha256 -ne (Get-FileHash -LiteralPath $Inventory).Hash) -or
  ($Plan -and $review.plan.sha256 -ne (Get-FileHash -LiteralPath $Plan).Hash)){throw 'Evidence mismatch. Do not use this result.'}
$files=[ordered]@{report=$Report;case=$Case;inventory=$Inventory;plan=$Plan}
[IO.File]::WriteAllText((Join-Path $folder 'sources.json'),($files|ConvertTo-Json))
$apps=$review.registrations
$openRequested=$false
if($Mode -eq 'Start'){
  if($review.olderThanDayAtRender -or !$apps -or !$review.combined -or $review.observedAt -ne $capture.observedAt){
    throw 'Incomplete or stale dashboard. Nothing opened.'
  }
  try {
    Invoke-Item -LiteralPath $output -ErrorAction Stop
    $openRequested=$true
  } catch {
    [Console]::Error.WriteLine('Could not open the dashboard. Use the returned dashboard path.')
  }
}
[ordered]@{
  mode=$Mode; dashboard=$output; openRequested=$openRequested; observedAt=$review.observedAt; historical=$review.olderThanDayAtRender
  reportSha256=$review.sha256; caseSha256=$review.combined.sha256; inventorySha256=$apps.sha256; planSha256=$review.plan.sha256
  focus=$review.focus; findings=$review.findings; settings=$review.observations; controls=$review.controls
  coverage=$review.coverage; combined=$review.combined
  desktop=if($apps.desktopStatus -eq 'observed'){$apps.desktop.Count}else{$null}
  packages=if($apps.packageStatus -eq 'observed'){$apps.packages.Count}else{$null}
} | ConvertTo-Json -Depth 10
