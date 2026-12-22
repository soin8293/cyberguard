<#
.SYNOPSIS
Add reviewed Windows control cards to a read-only security case.
.DESCRIPTION
Never executes commands from an input report or applies a Windows setting.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)][string]$InputFile,
    [ValidateSet('Text', 'Json')][string]$Format = 'Text'
)
$ErrorActionPreference = 'Stop'

$caseJson = (& (Join-Path $PSScriptRoot 'Convert-SecurityCase.ps1') -InputFile $InputFile -Format Json) -join "`n"
$case = $caseJson | ConvertFrom-Json
$catalog = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'data\control-cards.json') -Raw -Encoding UTF8 | ConvertFrom-Json
if ($catalog.catalogVersion -ne 1) { throw 'Unsupported control catalog version.' }
$cardById = @{}
foreach ($entry in $catalog.cards) { $cardById[[string]$entry.id] = $entry }

$observedAt = [datetimeoffset]::Parse([string]$case.collectedAtUtc)
$age = [datetimeoffset]::UtcNow - $observedAt
$fresh = ($age.TotalHours -ge -0.0834 -and $age.TotalHours -le 24)
$native = $case.source -eq 'native-windows-schema-4'
$report = $null
if ($native) {
    $resolvedInput = (Resolve-Path -LiteralPath $InputFile).Path
    $sourceBytes = [IO.File]::ReadAllBytes($resolvedInput)
    $algorithm = [Security.Cryptography.SHA256]::Create()
    try {
        $readHash = ([BitConverter]::ToString($algorithm.ComputeHash($sourceBytes)) -replace '-', '').ToLowerInvariant()
    } finally {
        $algorithm.Dispose()
    }
    if ($readHash -ne $case.sourceSha256) { throw 'Report changed while building the guide; run Check again.' }
    $report = ([Text.Encoding]::UTF8.GetString($sourceBytes)).TrimStart([char]0xFEFF) | ConvertFrom-Json
}

$cards = @(foreach ($finding in @($case.findings)) {
    $id = [string]$finding.id
    $catalogId = if ($id -match '^firewall-(domain|private|public)-off$') { 'firewall-off' } else { $id }
    $entry = $cardById[$catalogId]
    if ($null -eq $entry) {
        [ordered]@{
            findingId = $id
            title = [string]$finding.title
            disposition = 'investigate'
            actionId = $null
            reason = 'No reviewed control card is mapped to this finding. Verify the underlying Windows state.'
            control = 'Review the source evidence and supported Windows interface.'
            why = [string]$finding.meaning
            impact = 'Unknown until the affected setting or service is identified.'
            skipWhen = 'The evidence is unclear or the change would disrupt required work.'
            recheck = 'Run a fresh check after confirming the underlying state.'
            recovery = 'Record the current state before any owner-approved change.'
            source = $null
        }
        continue
    }

    $disposition = 'investigate'
    $actionId = $null
    $reason = 'Confirm current state and owner intent before making a change.'
    if (-not $fresh) {
        $reason = 'This report is older than 24 hours or has a future timestamp; run Check again before a change.'
    } elseif (-not $native) {
        $reason = 'Vendor findings require independent confirmation against Windows state.'
    } elseif ($id -eq 'defender-pua-audit' -and $report.checks.defender.queryStatus -eq 'succeeded' -and
        $report.checks.defender.data.antivirusEnabled -eq $true -and
        [string]$report.checks.defender.data.puaConfiguredMode -eq '2') {
        $disposition = 'guided-change'
        $actionId = 'enable-pua-blocking'
        $reason = 'A recent native check reports active Defender with PUA in AuditMode. Confirm policy ownership and trusted installer needs.'
    } elseif ($id -eq 'firewall-public-dropped-log-off' -and
        $report.checks.firewall.queryStatus -eq 'succeeded' -and
        $report.checks.networkProfiles.queryStatus -eq 'succeeded' -and
        @($report.checks.firewall.data | Where-Object { $_.profile -eq 'Public' -and $_.enabled -eq $true -and $_.logBlocked -eq $false }).Count -eq 1 -and
        @($report.checks.networkProfiles.data | Where-Object { $_.category -eq 'Public' }).Count -gt 0) {
        $disposition = 'guided-change'
        $actionId = 'enable-public-dropped-logging'
        $reason = 'A recent native check reports Public firewall dropped-packet logging off on an active Public network. Review policy and log storage.'
    } elseif ($id -eq 'taskscheduler-operational-off' -and $report.checks.eventLogAvailability.queryStatus -eq 'succeeded' -and
        @($report.checks.eventLogAvailability.data | Where-Object { $_.name -eq 'Microsoft-Windows-TaskScheduler/Operational' -and $_.queryStatus -eq 'succeeded' -and $_.enabled -eq $false }).Count -eq 1) {
        $disposition = 'guided-change'
        $actionId = 'enable-task-history'
        $reason = 'A recent native check reports this specific Task Scheduler activity log disabled. Review policy ownership and event retention.'
    } elseif ($id -eq 'defender-realtime-off' -and $report.checks.defender.queryStatus -eq 'succeeded' -and
        $report.checks.defender.coverage -ne 'unknown' -and
        $report.checks.defender.data.antivirusEnabled -eq $true -and
        $report.checks.defender.data.realTimeEnabled -eq $false) {
        $disposition = 'guided-change'
        $actionId = 'enable-defender-realtime'
        $reason = 'A recent local check reports active Defender antivirus with real-time protection off. Confirm no managed policy or other antivirus owns it.'
    } elseif ($id -match '^firewall-(domain|private|public)-off$' -and
        $report.checks.firewall.queryStatus -eq 'succeeded' -and
        $report.checks.networkProfiles.queryStatus -eq 'succeeded') {
        $profileName = $Matches[1]
        $profileState = @($report.checks.firewall.data | Where-Object { $_.profile -eq $profileName -and $_.enabled -eq $false })
        $activeCategories = @($report.checks.networkProfiles.data | ForEach-Object { if ($_.category -eq 'DomainAuthenticated') { 'Domain' } else { [string]$_.category } })
        if ($profileState.Count -gt 0 -and $profileName -in $activeCategories) {
            $disposition = 'guided-change'
            $actionId = 'enable-active-firewall-profile'
            $reason = 'A recent local check reports this firewall profile off and an active network in that category. Review required inbound access first.'
        } else {
            $reason = 'The report does not confirm that the off firewall profile is active; inspect the current network profile first.'
        }
    } elseif ($id -eq 'rdp-enabled') {
        $reason = 'Ask the owner whether Remote Desktop is needed before disabling it.'
    } elseif ($id -match '^listener-tcp-') {
        $reason = 'Identify the service and network path; a local listener does not prove outside reachability.'
    } elseif ($id -eq 'os-volume-protection-unreadable') {
        $reason = 'The status is unknown; do not treat this as encryption being off.'
    }

    [ordered]@{
        findingId = $id
        title = [string]$entry.title
        disposition = $disposition
        actionId = $actionId
        reason = $reason
        control = [string]$entry.control
        why = [string]$entry.why
        impact = [string]$entry.impact
        skipWhen = [string]$entry.skipWhen
        recheck = [string]$entry.recheck
        recovery = [string]$entry.recovery
        source = [string]$entry.source
    }
})

$output = [ordered]@{
    guideVersion = 1
    case = $case
    reportFresh = $fresh
    cards = $cards
    limits = @('Guidance only: this tool never changes a Windows setting.', 'Report contents are local evidence, not proof of compromise or internet reachability.')
}
if ($Format -eq 'Json') {
    $output | ConvertTo-Json -Depth 12
    return
}

& (Join-Path $PSScriptRoot 'Convert-SecurityCase.ps1') -InputFile $InputFile -Format Text
Write-Output ('Report freshness for change guidance: ' + $(if ($fresh) { 'recent (24 hours or less)' } else { 'stale or future-dated; run Check again' }))
if ($cards.Count -gt 0) {
    Write-Output 'Guided cards:'
    foreach ($card in $cards) {
        Write-Output ('- {0} [{1}]' -f $card.title, $card.disposition)
        Write-Output ('  Why: ' + $card.reason)
        Write-Output ('  Control: ' + $card.control)
        Write-Output ('  Impact: ' + $card.impact)
        Write-Output ('  Skip when: ' + $card.skipWhen)
        Write-Output ('  Recheck: ' + $card.recheck)
        Write-Output ('  Recovery: ' + $card.recovery)
        if ($card.source) { Write-Output ('  Source: ' + $card.source) }
    }
}
