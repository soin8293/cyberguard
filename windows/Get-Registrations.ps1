#requires -Version 7.5
[CmdletBinding()]
param([Parameter(Mandatory)][string]$Native,[Parameter(Mandatory)][string]$Envelope,[Parameter(Mandatory)][string]$Destination)
$ErrorActionPreference='Stop'
$desktopStatus='observed'
$packageStatus='observed'
$nativeHash=(Get-FileHash -LiteralPath $Native).Hash.ToLowerInvariant()
$caseHash=(Get-FileHash -LiteralPath $Envelope).Hash.ToLowerInvariant()
$start=(Get-Date).ToUniversalTime().ToString('o')
$desktop=@()
$readKeys=0
try {
foreach($scope in 'LocalMachine','CurrentUser'){
  foreach($view in 'Registry64','Registry32'){
    $base=[Microsoft.Win32.RegistryKey]::OpenBaseKey($scope,$view)
    $key=$null
    try {
    $key=$base.OpenSubKey('SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall',$false)
    if($null -ne $key){
      $readKeys++
      foreach($leaf in $key.GetSubKeyNames()){
        $entry=$key.OpenSubKey($leaf,$false)
        if(!$entry){throw "key missing"}
        try{
          $name=([string]$entry.GetValue('DisplayName',$null,1)).Trim()
          if(!$name -or $entry.GetValue('SystemComponent') -eq 1 -or $entry.GetValue('ParentKeyName') -or $entry.GetValue('ReleaseType') -in @('Hotfix','Security Update','Update','Update Rollup')){continue}
          $version=([string]$entry.GetValue('DisplayVersion',$null,1)).Trim()
          $vendor=([string]$entry.GetValue('Publisher',$null,1)).Trim()
          $desktop+=[pscustomobject]@{name=$name;version=$version;publisher=$vendor;scope=$scope}
        }finally{$entry.Dispose()}
      }

    }
    } finally { if($key){$key.Dispose()}; $base.Dispose() }
  }
}
if(!$readKeys){$desktopStatus='unknown'}
$desktop=@($desktop | Sort-Object name,version,publisher,scope -Unique | Select-Object name,version,scope)
 } catch { $desktop=@(); $desktopStatus='unknown' }
try {
try { $menu=@(Get-StartApps -ErrorAction Stop) } catch { $menu=@() }
$packages=@(Get-AppxPackage -PackageTypeFilter Main -ErrorAction Stop | Where-Object {-not $_.IsFramework -and -not $_.NonRemovable} | ForEach-Object {
  $package=$_
  $labels=@($menu | Where-Object {$_.AppID.StartsWith($package.PackageFamilyName+'!', [StringComparison]::OrdinalIgnoreCase)} | Select-Object -ExpandProperty Name | Sort-Object -Unique)
  [pscustomobject]@{name=if($labels.Count){$labels -join ' / '}else{$package.Name};id=$package.Name;version=[string]$package.Version}
} | Sort-Object name,id,version -Unique)
} catch { $packages=@(); $packageStatus='unknown' }
if ((Get-FileHash -LiteralPath $Native).Hash -ne $nativeHash -or (Get-FileHash -LiteralPath $Envelope).Hash -ne $caseHash) { throw 'Evidence changed during inventory.' }
$snapshot=[ordered]@{
  source='local-windows-registrations-v1'; nativeHash=$nativeHash; caseHash=$caseHash
  started=$start; observedAt=[datetime]::UtcNow.ToString('o')
  desktopStatus=$desktopStatus; packageStatus=$packageStatus
  desktop=$desktop; packages=$packages
}
$bytes=[Text.Encoding]::UTF8.GetBytes(($snapshot | ConvertTo-Json -Depth 5))
if($bytes.Length -gt 2MB){ throw 'App inventory exceeds 2 MiB.' }
$stream=[IO.File]::Open($Destination,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write,[IO.FileShare]::None)
try{$stream.Write($bytes,0,$bytes.Length)}finally{$stream.Dispose()}
