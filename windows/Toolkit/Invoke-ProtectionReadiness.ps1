<# .SYNOPSIS Read selected protection modes and recovery signals without changing Windows. #>
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'

function Get-PolicyValue([string]$Path, [string]$Name) {
    try {
        if (-not (Test-Path -LiteralPath $Path -ErrorAction Stop)) {
            return [ordered]@{ queryStatus = 'unconfigured'; configuredValue = $null; evidenceKind = 'policy-only' }
        }
        $item = Get-ItemProperty -LiteralPath $Path -ErrorAction Stop
        $property = $item.PSObject.Properties[$Name]
        if ($null -eq $property) {
            return [ordered]@{ queryStatus = 'unconfigured'; configuredValue = $null; evidenceKind = 'policy-only' }
        }
        return [ordered]@{ queryStatus = 'observed'; configuredValue = [string]$property.Value; evidenceKind = 'policy-only' }
    } catch {
        return [ordered]@{ queryStatus = 'unknown'; configuredValue = $null; evidenceKind = 'policy-only' }
    }
}

$smartAppControl = [ordered]@{ queryStatus = 'unknown'; mode = $null; evidenceKind = 'reported-mode' }
try {
    $defender = ConfigDefender\Get-MpComputerStatus -ErrorAction Stop
    $mode = $defender.PSObject.Properties['SmartAppControlState']
    if ($null -ne $mode -and -not [string]::IsNullOrWhiteSpace([string]$mode.Value)) {
        $smartAppControl.queryStatus = 'observed'
        $smartAppControl.mode = [string]$mode.Value
    }
} catch {
    # A denied Defender read is unknown; it is never an inactive-mode verdict.
}

$restorePoints = [ordered]@{ queryStatus = 'unknown'; count = $null; evidenceKind = 'system-restore-points-only' }
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not (Get-Command Get-ComputerRestorePoint -ErrorAction SilentlyContinue)) {
    $restorePoints.queryStatus = 'unsupported'
} elseif ($isAdmin) {
    try {
        $points = @(Get-ComputerRestorePoint -ErrorAction Stop)
        $restorePoints.queryStatus = 'observed'
        $restorePoints.count = $points.Count
    } catch {
        $restorePoints.queryStatus = 'unknown'
    }
}

[ordered]@{
    source = 'Windows Defender status, SmartScreen policy registry, System Restore'
    status = 'partial'
    observedAtUtc = [datetimeoffset]::UtcNow.ToString('o')
    smartAppControl = $smartAppControl
    shellSmartScreenPolicy = (Get-PolicyValue 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\System' 'EnableSmartScreen')
    shellSmartScreenLevelPolicy = (Get-PolicyValue 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\System' 'ShellSmartScreenLevel')
    edgeSmartScreenMachinePolicy = (Get-PolicyValue 'HKLM:\SOFTWARE\Policies\Microsoft\Edge' 'SmartScreenEnabled')
    edgeSmartScreenUserPolicy = (Get-PolicyValue 'HKCU:\SOFTWARE\Policies\Microsoft\Edge' 'SmartScreenEnabled')
    systemRestore = $restorePoints
    backup = [ordered]@{ queryStatus = 'unknown'; evidenceKind = 'not-collected' }
    outsideReachability = [ordered]@{ queryStatus = 'unknown'; evidenceKind = 'requires-separate-vantage' }
    limits = @(
        'Policy values do not prove effective SmartScreen enforcement or browser behavior.',
        'System Restore points are not a file backup and do not prove a restore will succeed.',
        'No backup catalog, recovery secret, outside-network path, or external account is read.'
    )
} | ConvertTo-Json -Depth 6
