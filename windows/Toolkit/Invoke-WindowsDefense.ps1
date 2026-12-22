<#
.SYNOPSIS
Run a local read-only Windows check or review an existing report.
.EXAMPLE
.\Invoke-WindowsDefense.ps1 -Mode Check
.EXAMPLE
.\Invoke-WindowsDefense.ps1 -Mode Read -InputFile .\private-reports\report.json -Format Json
#>
[CmdletBinding()]
param(
    [ValidateSet('Check', 'Read', 'Demo')][string]$Mode = 'Check',
    [string]$InputFile,
    [string]$WstExePath,
    [string]$AutorunscExePath,
    [string]$AutorunsBaselineCsv,
    [switch]$IncludeWindowsUpdates,
    [switch]$WindowsUpdateOnline,
    [ValidateRange(5,180)][int]$WindowsUpdateTimeoutSeconds = 45,
    [switch]$IncludeSupportedApps,
    [ValidateRange(10,180)][int]$AppInventoryTimeoutSeconds = 60,
    [switch]$IncludeSignInAudit,
    [switch]$IncludeProtectionReadiness,
    [ValidateSet('Text', 'Json')][string]$Format = 'Text'
)
$ErrorActionPreference = 'Stop'
if ($Mode -eq 'Read' -and [string]::IsNullOrWhiteSpace($InputFile)) { throw 'Read mode requires -InputFile.' }
if ($Mode -ne 'Read' -and $PSBoundParameters.ContainsKey('InputFile')) { throw '-InputFile is only valid in Read mode.' }
if ($Mode -ne 'Check' -and $PSBoundParameters.ContainsKey('WstExePath')) { throw '-WstExePath is only valid in Check mode.' }
if ($Mode -ne 'Check' -and ($PSBoundParameters.ContainsKey('AutorunscExePath') -or $PSBoundParameters.ContainsKey('AutorunsBaselineCsv'))) { throw 'Autorunsc options are only valid in Check mode.' }
if ($AutorunsBaselineCsv -and -not $AutorunscExePath) { throw '-AutorunsBaselineCsv requires -AutorunscExePath.' }
if ($Mode -ne 'Check' -and ($IncludeWindowsUpdates -or $WindowsUpdateOnline -or $PSBoundParameters.ContainsKey('WindowsUpdateTimeoutSeconds'))) { throw 'Windows Update options are only valid in Check mode.' }
if ($WindowsUpdateOnline -and -not $IncludeWindowsUpdates) { throw '-WindowsUpdateOnline requires -IncludeWindowsUpdates.' }
if ($Mode -ne 'Check' -and ($IncludeSupportedApps -or $PSBoundParameters.ContainsKey('AppInventoryTimeoutSeconds'))) { throw 'Supported-app options are only valid in Check mode.' }
if ($PSBoundParameters.ContainsKey('AppInventoryTimeoutSeconds') -and -not $IncludeSupportedApps) { throw '-AppInventoryTimeoutSeconds requires -IncludeSupportedApps.' }
if ($Mode -ne 'Check' -and $IncludeSignInAudit) { throw '-IncludeSignInAudit is only valid in Check mode.' }
if ($Mode -ne 'Check' -and $IncludeProtectionReadiness) { throw '-IncludeProtectionReadiness is only valid in Check mode.' }

$upstream = $null
$persistence = $null
$windowsUpdates = $null
$supportedApps = $null
$signInAudit = $null
$protectionReadiness = $null
$lanes = $null
$captured = $null

if ($Mode -eq 'Check') {
    $InputFile = Join-Path $PSScriptRoot ('private-reports\external-exposure-{0}-{1}.json' -f (Get-Date -Format 'yyyyMMdd-HHmmssfff'), [guid]::NewGuid().ToString('N').Substring(0, 8))
    & (Join-Path $PSScriptRoot 'Invoke-ExternalExposureAudit.ps1') -OutFile $InputFile | Out-Null
    if (-not (Test-Path -LiteralPath $InputFile -PathType Leaf)) { throw 'Collector did not write the expected report.' }
    if ($PSBoundParameters.ContainsKey('WstExePath')) {
        try {
            $auditJson = (& (Join-Path $PSScriptRoot 'Invoke-WindowsSecureToolkitAudit.ps1') -ExePath $WstExePath) -join "`n"
            $audit = $auditJson | ConvertFrom-Json
            $upstream = [ordered]@{
                source = 'windows-secure-toolkit-1.4.0'; status = 'succeeded'
                reportPath = $audit.reportPath; reportSha256 = $audit.reportSha256
                collectedAtUtc = $audit.collectedAtUtc; coverage = $audit.coverage
                findings = @($audit.findings); unknownChecks = @($audit.unknownChecks)
                limits = @($audit.limits)
            }
        } catch {
            $upstream = [ordered]@{
                source = 'windows-secure-toolkit-1.4.0'; status = 'failed'
                error = 'Optional audit failed; no WST coverage can be inferred.'
                findings = @(); unknownChecks = @('Windows Secure Toolkit audit')
            }
        }
    }
    if ($PSBoundParameters.ContainsKey('AutorunscExePath')) {
        try {
            $arguments = @{ Mode = 'Run'; ExePath = $AutorunscExePath }
            if ($AutorunsBaselineCsv) { $arguments.BaselineCsv = $AutorunsBaselineCsv }
            $inventoryJson = (& (Join-Path $PSScriptRoot 'Invoke-AutorunsInventory.ps1') @arguments) -join "`n"
            $persistence = $inventoryJson | ConvertFrom-Json
        } catch {
            $persistence = [ordered]@{
                source = 'Microsoft-Autorunsc-14.3'; status = 'failed'
                error = 'Optional persistence inventory failed; no persistence coverage can be inferred.'
                total = $null; comparison = $null
            }
        }
    }
    if ($IncludeWindowsUpdates) {
        try {
            $updateJson = (& (Join-Path $PSScriptRoot 'Invoke-WindowsUpdateInventory.ps1') -Online:$WindowsUpdateOnline -TimeoutSeconds $WindowsUpdateTimeoutSeconds) -join "`n"
            $windowsUpdates = $updateJson | ConvertFrom-Json
        } catch {
            $windowsUpdates = [ordered]@{ source = 'Windows Update Agent COM'; status = 'failed'; queryStatus = 'unknown'; availableCount = $null; error = 'Optional update inventory failed; applicability is unknown.' }
        }
    }
    if ($IncludeSupportedApps) {
        try {
            $appJson = (& (Join-Path $PSScriptRoot 'Invoke-SupportedAppInventory.ps1') -TimeoutSeconds $AppInventoryTimeoutSeconds) -join [Environment]::NewLine
            $supportedApps = $appJson | ConvertFrom-Json
        } catch {
            $supportedApps = [ordered]@{ source = 'Microsoft.WinGet.Client Get-WinGetPackage'; status = 'unknown'; apps = @(); error = 'Optional supported-app inventory failed; installed and update state are unknown.' }
        }
    }
    if ($IncludeSignInAudit) {
        try {
            $auditJson = (& (Join-Path $PSScriptRoot 'Invoke-SignInAuditInventory.ps1')) -join "`n"
            $signInAudit = $auditJson | ConvertFrom-Json
        } catch {
            $signInAudit = [ordered]@{ source = 'Windows auditpol and Security event log'; status = 'unknown'; error = 'Optional sign-in audit failed; policy and event coverage are unknown.' }
        }
    }
    if ($IncludeProtectionReadiness) {
        try {
            $readinessJson = (& (Join-Path $PSScriptRoot 'Invoke-ProtectionReadiness.ps1')) -join [Environment]::NewLine
            $protectionReadiness = $readinessJson | ConvertFrom-Json
        } catch {
            $protectionReadiness = [ordered]@{ source = 'Windows protection and recovery signals'; status = 'unknown'; error = 'Optional protection-readiness inventory failed; its coverage is unknown.' }
        }
    }
    try {
        $lanes = & (Join-Path $PSScriptRoot 'Get-DefenseLanes.ps1') -NativeReportPath $InputFile -WindowsUpdates $windowsUpdates -SupportedApps $supportedApps -SignInAudit $signInAudit -Persistence $persistence -ProtectionReadiness $protectionReadiness
    } catch {
        $lanes = [ordered]@{ schemaVersion = 1; claim = 'unknown'; error = 'Eight-lane summary failed; inspect the source checks directly.' }
    }
} elseif ($Mode -eq 'Read' -and (Split-Path -Leaf $InputFile) -like 'case-envelope-*.json') {
    $captured = & (Join-Path $PSScriptRoot 'Save-CaseEnvelope.ps1') -Mode Read -InputFile $InputFile
    $InputFile = $captured.nativePath
    $upstream = $captured.case.upstream
    $persistence = $captured.case.persistence
    $windowsUpdates = $captured.case.windowsUpdates
    $supportedApps = $captured.case.supportedApps
    $signInAudit = $captured.case.signInAudit
    $protectionReadiness = $captured.case.protectionReadiness
    $lanes = $captured.case.lanes
} elseif ($Mode -eq 'Demo') {
    $InputFile = Join-Path $PSScriptRoot 'samples\sample-native-report.json'
}

$guideJson = (& (Join-Path $PSScriptRoot 'Get-GuidedSecurityCase.ps1') -InputFile $InputFile -Format Json) -join [Environment]::NewLine
$guide = $guideJson | ConvertFrom-Json
$guide | Add-Member -NotePropertyName mode -NotePropertyValue $Mode
$guide | Add-Member -NotePropertyName synthetic -NotePropertyValue ($Mode -eq 'Demo')
if ($Mode -eq 'Check' -or $null -ne $captured) { $guide | Add-Member -NotePropertyName privateReportPath -NotePropertyValue $InputFile }
if ($null -ne $upstream) { $guide | Add-Member -NotePropertyName upstream -NotePropertyValue $upstream }
if ($null -ne $persistence) { $guide | Add-Member -NotePropertyName persistence -NotePropertyValue $persistence }
if ($null -ne $windowsUpdates) { $guide | Add-Member -NotePropertyName windowsUpdates -NotePropertyValue $windowsUpdates }
if ($null -ne $supportedApps) { $guide | Add-Member -NotePropertyName supportedApps -NotePropertyValue $supportedApps }
if ($null -ne $signInAudit) { $guide | Add-Member -NotePropertyName signInAudit -NotePropertyValue $signInAudit }
if ($null -ne $protectionReadiness) { $guide | Add-Member -NotePropertyName protectionReadiness -NotePropertyValue $protectionReadiness }
if ($null -ne $lanes) { $guide | Add-Member -NotePropertyName lanes -NotePropertyValue $lanes }
if ($Mode -eq 'Check') {
    $saved = & (Join-Path $PSScriptRoot 'Save-CaseEnvelope.ps1') -Mode Write -NativePath $InputFile -CaseObject $guide
    $guide | Add-Member -NotePropertyName privateCasePath -NotePropertyValue $saved.casePath
    $guide | Add-Member -NotePropertyName privateCaseSha256 -NotePropertyValue $saved.caseSha256
} elseif ($null -ne $captured) {
    $guide | Add-Member -NotePropertyName privateCasePath -NotePropertyValue $captured.casePath
    $guide | Add-Member -NotePropertyName privateCaseSha256 -NotePropertyValue $captured.caseSha256
}
if ($Format -eq 'Json') {
    $guide | ConvertTo-Json -Depth 12
} else {
    if ($Mode -eq 'Check') { Write-Output ('Private report: ' + $InputFile) }
    if ($Mode -eq 'Check') { Write-Output ('Private combined case: ' + $saved.casePath) }
    if ($null -ne $captured) { Write-Output ('CAPTURED CASE: ' + $captured.casePath + '; no new Windows queries ran.') }
    if ($Mode -eq 'Demo') { Write-Output 'SYNTHETIC DEMO: these are example findings, not this computer.' }
    & (Join-Path $PSScriptRoot 'Get-GuidedSecurityCase.ps1') -InputFile $InputFile -Format Text
    if ($null -ne $lanes) {
        if ($lanes.claim -eq 'unknown') {
            Write-Output 'Eight-lane summary unavailable; inspect individual source checks.'
        } else {
            Write-Output 'Eight-lane evidence summary (partial or unknown; no safety verdict):'
            foreach ($name in @('outsideExposure','browserDownloadsDocuments','updatesAndSoftware','protectiveControls','accountsAndSignIns','persistenceAndTriage','recovery','defenderAgentSafety')) {
                $lane = if ($lanes -is [System.Collections.IDictionary]) { $lanes[$name] } else { $lanes.PSObject.Properties[$name].Value }
                Write-Output ('- {0}: {1}' -f $name, $lane.status)
            }
        }
    }
    if ($null -ne $upstream) {
        if ($upstream.status -eq 'failed') {
            Write-Output 'Optional Windows Secure Toolkit audit failed; its coverage is unknown.'
        } else {
            Write-Output ('Optional Windows Secure Toolkit audit: {0} review leads, {1} unknown checks.' -f @($upstream.findings).Count, @($upstream.unknownChecks).Count)
            foreach ($finding in $upstream.findings) { Write-Output ('- Investigate: ' + $finding.title) }
            foreach ($unknown in $upstream.unknownChecks) { Write-Output ('- Could not establish: ' + $unknown) }
        }
    }
    if ($null -ne $persistence) {
        if ($persistence.status -eq 'failed') {
            Write-Output 'Optional Autorunsc persistence inventory failed; its coverage is unknown.'
        } else {
            Write-Output ('Autorunsc inventory: {0} entries; logon {1}, scheduled tasks {2}, WMI {3}. This is not a malware verdict.' -f $persistence.total, $persistence.categories.logon, $persistence.categories.scheduledTasks, $persistence.categories.wmi)
            if ($persistence.comparison) {
                Write-Output ('Since the selected baseline: {0} added, {1} removed; investigate changes before judging them.' -f $persistence.comparison.added, $persistence.comparison.removed)
            }
        }
    }
    if ($null -ne $windowsUpdates) {
        if ($windowsUpdates.status -eq 'succeeded') {
            Write-Output ('Windows Update Agent: {0} applicable, uninstalled software updates from the selected source ({1} search). This is not a vulnerability verdict.' -f $windowsUpdates.availableCount, $(if ($windowsUpdates.online) { 'online' } else { 'cached' }))
        } else {
            Write-Output 'Windows Update Agent search did not complete; applicable update count is unknown.'
        }
    }
    if ($null -ne $supportedApps) {
        if ($supportedApps.status -eq 'succeeded') {
            Write-Output ('Supported app catalog: {0} fixed package IDs examined; process and update flags are separate; advisory status is unknown.' -f @($supportedApps.apps).Count)
        } else {
            Write-Output 'Supported app catalog unavailable; installed and update state are unknown.'
        }
    }
    if ($null -ne $signInAudit) {
        if ($signInAudit.status -eq 'succeeded') {
            Write-Output ('Sign-in audit: Logon success audit {0}, failure audit {1}; recent event counts {2} success, {3} failure. No identities collected.' -f $signInAudit.policy.successAudit, $signInAudit.policy.failureAudit, $signInAudit.events.successCount, $signInAudit.events.failureCount)
        } else {
            Write-Output 'Sign-in audit policy or event read is incomplete; unavailable fields are unknown.'
        }
    }
    if ($null -ne $protectionReadiness) {
        if ($protectionReadiness.status -eq 'unknown') {
            Write-Output 'Protection readiness inventory failed; its coverage is unknown.'
        } else {
            Write-Output ('Protection readiness: Smart App Control {0}; shell SmartScreen machine policy {1}; Edge SmartScreen machine/user policy {2}/{3}; System Restore points {4}. Policy reads do not prove effective protection or backup readiness.' -f $protectionReadiness.smartAppControl.queryStatus, $protectionReadiness.shellSmartScreenPolicy.queryStatus, $protectionReadiness.edgeSmartScreenMachinePolicy.queryStatus, $protectionReadiness.edgeSmartScreenUserPolicy.queryStatus, $protectionReadiness.systemRestore.queryStatus)
        }
    }
}
