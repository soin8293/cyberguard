<#
.SYNOPSIS
Create a small, read-only case summary from an existing local JSON report.
.DESCRIPTION
Accepts the workbench's schema-4 report, WinSentinel JSON 1.0, or Windows Secure Toolkit 1.4.0 audit JSON.
Reads one file and writes only to stdout. It never executes a source finding's
remediation or fixCommand, and does not convert a vendor score into a safety claim.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)][string]$InputFile,
    [ValidateSet('Text', 'Json')][string]$Format = 'Text'
)
$ErrorActionPreference = 'Stop'

function Get-CleanLabel {
    param([object]$Value, [int]$Limit = 160)
    $label = [regex]::Replace([string]$Value, '[\p{Cc}\p{Cf}]', ' ')
    $label = [regex]::Replace($label, '\s+', ' ').Trim()
    if ($label.Length -gt $Limit) { return $label.Substring(0, $Limit) + '…' }
    return $label
}

function Assert-UtcTime {
    param([object]$Value)
    $parsed = [datetimeoffset]::MinValue
    $timestamp = if ($Value -is [datetime] -or $Value -is [datetimeoffset]) { $Value.ToString('o') } else { [string]$Value }
    if (-not [datetimeoffset]::TryParse($timestamp, [ref]$parsed)) {
        throw 'Report timestamp is missing or invalid.'
    }
    return $parsed.ToUniversalTime().ToString('o')
}

function Get-NativeUserMessage {
    param([string]$Id)
    switch -Regex ($Id) {
        '^defender-realtime-off$' { return [ordered]@{ title = 'Microsoft Defender real-time protection is off'; nextStep = 'Confirm Defender is the active antivirus, then review the Windows Security real-time protection control.' } }
        '^defender-pua-audit$' { return [ordered]@{ title = 'Potentially unwanted app protection is in audit mode'; nextStep = 'Review trusted installer workflows, then consider the fixed PUA block proposal.' } }
        '^firewall-public-dropped-log-off$' { return [ordered]@{ title = 'Public firewall dropped-packet logging is off'; nextStep = 'Review log storage and policy ownership, then consider the fixed logging proposal.' } }
        '^taskscheduler-operational-off$' { return [ordered]@{ title = 'Task Scheduler activity logging is off'; nextStep = 'Review event-log storage and policy ownership, then consider enabling this one channel.' } }
        '^firewall-(domain|private|public)-off$' { return [ordered]@{ title = 'A Windows Firewall profile is off'; nextStep = 'Confirm whether the profile is active and review required inbound access before changing it.' } }
        '^rdp-enabled$' { return [ordered]@{ title = 'Remote Desktop is enabled'; nextStep = 'Ask whether Remote Desktop is needed before changing it.' } }
        '^listener-tcp-22$' { return [ordered]@{ title = 'A service is listening on TCP 22 (usually SSH)'; nextStep = 'Identify the service and confirm whether access is intentional; check firewall and router/VPN paths before judging outside exposure.' } }
        '^listener-tcp-445$' { return [ordered]@{ title = 'A service is listening on TCP 445 (usually file sharing)'; nextStep = 'Identify the service and check which networks need file sharing; verify firewall and router access before changing it.' } }
        '^selected-event-log-gap$' { return [ordered]@{ title = 'Some Windows activity logs could not be checked'; nextStep = 'Review the unavailable or disabled log channels before relying on incident-history conclusions.' } }
        '^os-volume-protection-unreadable$' { return [ordered]@{ title = 'Drive encryption status could not be checked'; nextStep = 'Check Windows drive encryption or BitLocker with the required permissions; this result does not say encryption is off.' } }
        default { return [ordered]@{ title = (Get-CleanLabel $Id); nextStep = 'Review the source evidence before changing a Windows setting.' } }
    }
}

function Get-FriendlyCheckName {
    param([string]$Id)
    switch ($Id) {
        'osVolumeProtection' { return 'drive encryption status' }
        'eventLogAvailability' { return 'Windows activity log availability' }
        'firewall' { return 'Windows Firewall profile state' }
        default { return (Get-CleanLabel $Id) }
    }
}

function Convert-NativeReport {
    param($Source, [string]$Hash)
    if ($Source.schemaVersion -ne 4 -or $null -eq $Source.checks) { throw 'Unsupported native report schema.' }
    $checks = @($Source.checks.PSObject.Properties)
    if ($checks.Count -eq 0) { throw 'Native report has no checks.' }
    $unknown = New-Object System.Collections.ArrayList
    $partial = 0
    $complete = 0
    foreach ($entry in $checks) {
        $check = $entry.Value
        if (-not $check.queryStatus -or -not $check.coverage) { throw "Check $($entry.Name) lacks status or coverage." }
        if ($check.queryStatus -ne 'succeeded' -or $check.coverage -eq 'unknown') {
            [void]$unknown.Add((Get-FriendlyCheckName $entry.Name))
        } elseif ($check.coverage -eq 'complete') {
            $complete++
        } else {
            $partial++
        }
    }
    $items = @(foreach ($finding in @($Source.findings)) {
        if ($null -eq $finding) { continue }
        $message = Get-NativeUserMessage ([string]$finding.id)
        [ordered]@{
            level = Get-CleanLabel $finding.level 20
            id = Get-CleanLabel $finding.id
            title = $message.title
            evidence = Get-CleanLabel $finding.evidence 220
            meaning = Get-CleanLabel $finding.interpretation 220
            nextStep = $message.nextStep
        }
    })
    return [ordered]@{
        caseFileVersion = 1
        source = 'native-windows-schema-4'
        sourceSha256 = $Hash
        collectedAtUtc = Assert-UtcTime $Source.observedAt
        evidenceTrust = 'local-unverified'
        coverage = [ordered]@{ complete = $complete; partial = $partial; unknown = $unknown.Count; total = $checks.Count }
        findings = $items
        unknownChecks = @($unknown)
        limits = @('Local observations do not prove internet reachability or absence of compromise.')
    }
}

function Convert-WinSentinelReport {
    param($Source, [string]$Hash)
    if ($Source.reportVersion -ne '1.0' -or $null -eq $Source.modules) { throw 'Unsupported WinSentinel report schema.' }
    $modules = @($Source.modules)
    if ($modules.Count -eq 0) { throw 'WinSentinel report has no modules; no security conclusion is possible.' }
    $unknown = New-Object System.Collections.ArrayList
    $items = New-Object System.Collections.ArrayList
    $partial = 0
    foreach ($module in $modules) {
        if ($null -eq $module -or -not $module.name -or $null -eq $module.success -or $null -eq $module.findings) {
            throw 'WinSentinel module lacks name, success or findings.'
        }
        $name = Get-CleanLabel $module.name
        if ($module.success -ne $true) {
            [void]$unknown.Add($name)
            continue
        }
        # The vendor does not report claim completeness. A successful module is partial evidence.
        $partial++
        foreach ($finding in @($module.findings)) {
            if ($null -eq $finding -or -not $finding.title -or -not $finding.severity) {
                throw "WinSentinel module $name has a malformed finding."
            }
            if ($finding.severity -eq 'Pass' -or $finding.severity -eq 'Info') { continue }
            [void]$items.Add([ordered]@{
                level = Get-CleanLabel $finding.severity 20
                title = Get-CleanLabel $finding.title
                evidence = 'Vendor finding; verify against Windows state before a change.'
                meaning = ('Reported by WinSentinel module ' + $name + '.')
                nextStep = 'Confirm this finding against Windows state before changing a setting.'
            })
        }
    }
    return [ordered]@{
        caseFileVersion = 1
        source = 'winsentinel-json-1.0'
        sourceSha256 = $Hash
        collectedAtUtc = Assert-UtcTime $Source.generatedAt
        evidenceTrust = 'vendor-local-unverified'
        coverage = [ordered]@{ complete = 0; partial = $partial; unknown = $unknown.Count; total = $modules.Count }
        findings = @($items)
        unknownChecks = @($unknown)
        limits = @('Vendor score and grade were omitted; they do not establish protection or coverage.', 'FixCommand and remediation text were omitted; this reader cannot apply changes.', 'Module success is partial evidence until independently verified.')
    }
}

function Convert-WindowsSecureToolkitReport {
    param($Source, [string]$Hash)
    if ($Source.SchemaVersion -ne 1 -or $Source.ToolkitVersion -ne '1.4.0' -or $null -eq $Source.Items) {
        throw 'Unsupported Windows Secure Toolkit audit schema or version.'
    }
    $items = @($Source.Items)
    if ($items.Count -eq 0 -or $items.Count -gt 64) { throw 'Windows Secure Toolkit item count is invalid.' }
    $names = @{
        administrator = 'Administrator account context'; firewall = 'Windows Firewall'; defender = 'Microsoft Defender'
        pua = 'Potentially unwanted app protection'; uac = 'User Account Control'; smb1 = 'SMB version 1'
        guest = 'Guest account'; rdp = 'Remote Desktop'; autorun = 'AutoRun policy'
        'windows-update' = 'Windows Update service'; 'pending-reboot' = 'Pending restart'
        bitlocker = 'Drive encryption'; 'secure-boot' = 'Secure Boot'; system = 'System context'
        'listening-ports' = 'Listening ports'
    }
    if ($items.Count -ne $names.Count) { throw 'Windows Secure Toolkit audit is missing expected items.' }
    $seen = @{}
    $unknown = New-Object System.Collections.ArrayList
    $findings = New-Object System.Collections.ArrayList
    $partial = 0
    foreach ($item in $items) {
        $id = [string]$item.Id
        $status = [string]$item.Status
        if (-not $names.ContainsKey($id) -or $seen.ContainsKey($id) -or $status -notin @('Pass', 'Review', 'Unavailable', 'Info')) {
            throw 'Windows Secure Toolkit item is unknown, duplicated, or malformed.'
        }
        $seen[$id] = $true
        if ($status -eq 'Unavailable') {
            [void]$unknown.Add($names[$id])
        } else {
            $partial++
        }
        if ($status -eq 'Review') {
            [void]$findings.Add([ordered]@{
                level = 'review'; id = 'wst-' + $id; title = $names[$id]
                evidence = 'Windows Secure Toolkit reported Review; verify the underlying setting locally.'
                meaning = 'A vendor audit result is a lead, not a confirmed vulnerability or a fix instruction.'
                nextStep = 'Confirm the current Windows state and intended use before proposing a reviewed action.'
            })
        }
    }
    return [ordered]@{
        caseFileVersion = 1; source = 'windows-secure-toolkit-1.4.0'; sourceSha256 = $Hash
        collectedAtUtc = Assert-UtcTime $Source.GeneratedUtc; evidenceTrust = 'vendor-local-unverified'
        coverage = [ordered]@{ complete = 0; partial = $partial; unknown = $unknown.Count; total = $items.Count }
        findings = @($findings); unknownChecks = @($unknown)
        limits = @('Vendor Pass and Info are partial evidence, not proof of safety.', 'Vendor Detail and Recommendation text were omitted and cannot supply commands.', 'Unavailable means unknown, not that the control is off.')
    }
}

$resolved = (Resolve-Path -LiteralPath $InputFile -ErrorAction Stop).Path
if (-not (Test-Path -LiteralPath $resolved -PathType Leaf)) { throw 'Input must be a file.' }
$file = Get-Item -LiteralPath $resolved
if ($file.Length -gt 10MB) { throw 'Input report exceeds the 10 MiB limit.' }
$hash = (Get-FileHash -LiteralPath $resolved -Algorithm SHA256).Hash.ToLowerInvariant()
$source = Get-Content -LiteralPath $resolved -Raw -Encoding UTF8 | ConvertFrom-Json -ErrorAction Stop
if ($null -ne $source.ToolkitVersion) {
    $case = Convert-WindowsSecureToolkitReport $source $hash
} elseif ($null -ne $source.schemaVersion) {
    $case = Convert-NativeReport $source $hash
} elseif ($null -ne $source.reportVersion) {
    $case = Convert-WinSentinelReport $source $hash
} else {
    throw 'Unknown report format.'
}

if ($Format -eq 'Json') {
    $case | ConvertTo-Json -Depth 7
    return
}

Write-Output 'Windows security check summary'
Write-Output ('Source: {0}; collected: {1}' -f $case.source, $case.collectedAtUtc)
Write-Output ('Of {3} checks, {0} has complete coverage for its narrow claim, {1} partial, and {2} unknown.' -f $case.coverage.complete, $case.coverage.partial, $case.coverage.unknown, $case.coverage.total)
Write-Output 'This report does not certify that the computer is safe or that an outside attacker can reach it.'
if ($case.findings.Count) {
    Write-Output 'Items to review:'
    foreach ($item in @($case.findings | Select-Object -First 5)) {
        $label = switch ($item.level.ToLowerInvariant()) {
            'high' { 'Higher priority' }
            'critical' { 'Higher priority' }
            'unknown' { 'Could not check' }
            default { 'Needs review' }
        }
        Write-Output ('- [{0}] {1}. {2}' -f $label, $item.title, $item.nextStep)
    }
} else {
    Write-Output 'No review items in the collected results; check coverage and unknowns below.'
}
if ($case.unknownChecks.Count) {
    Write-Output ('Could not establish: ' + (($case.unknownChecks | Select-Object -First 6) -join ', '))
}
Write-Output ('Limits: ' + ($case.limits -join ' '))
