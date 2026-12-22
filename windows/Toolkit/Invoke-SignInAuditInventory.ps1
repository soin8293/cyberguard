<#
.SYNOPSIS
Read Logon audit policy and bounded sign-in event counts without identities.
.DESCRIPTION
Never reads event messages, account names, SIDs, credentials or network addresses.
A denied policy or event query is unknown, not disabled or zero.
#>
[CmdletBinding()]
param([ValidateRange(1,168)][int]$WindowHours = 24)
$ErrorActionPreference = 'Stop'
$guid = '{0CCE9215-69AE-11D9-BED3-505054503030}'
$collectedAt = [datetimeoffset]::UtcNow.ToString('o')
$policy = [ordered]@{ queryStatus = 'unknown'; successAudit = $null; failureAudit = $null; mode = 'unknown' }
$events = [ordered]@{ queryStatus = 'unknown'; successCount = $null; failureCount = $null; truncated = $null; windowHours = $WindowHours }
try {
    $auditpol = Join-Path $env:SystemRoot 'System32\auditpol.exe'
    $csvLines = @(& $auditpol /get "/subcategory:$guid" /r 2>&1)
    if ($LASTEXITCODE -ne 0) { throw 'auditpol query was denied or failed.' }
    $rows = @($csvLines | ConvertFrom-Csv)
    if ($rows.Count -ne 1) { throw 'Unexpected auditpol CSV row count.' }
    $values = @($rows[0].PSObject.Properties | ForEach-Object Value)
    if ($values.Count -lt 6 -or [string]$values[3] -ne $guid) { throw 'Unexpected Logon audit policy identity.' }
    $mode = [string]$values[4]
    if ($mode -notin @('No Auditing','Success','Failure','Success and Failure')) { throw 'Unrecognized audit-policy mode; cannot infer enabled state.' }
    $policy.queryStatus = 'observed'
    $policy.mode = $mode
    $policy.successAudit = $mode -in @('Success','Success and Failure')
    $policy.failureAudit = $mode -in @('Failure','Success and Failure')
} catch {
    $policy.queryStatus = 'unknown'
    $policy.errorType = $_.Exception.GetType().Name
}
try {
    # Get-WinEvent can return NoMatchingEventsFound to a caller that cannot read
    # Security. Confirm channel access before interpreting that result as zero.
    $securityLog = Get-WinEvent -ListLog 'Security' -ErrorAction Stop
    if (-not $securityLog.IsEnabled) { throw 'Security event log is disabled or unreadable.' }
    if ($null -eq $securityLog.RecordCount) { throw 'Security log record count is unreadable.' }
    if ($securityLog.RecordCount -gt 0) {
        $null = Get-WinEvent -LogName 'Security' -MaxEvents 1 -ErrorAction Stop
    }
    $rows = @(Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = @(4624,4625); StartTime = (Get-Date).AddHours(-$WindowHours) } -MaxEvents 5001 -ErrorAction Stop)
    $events.queryStatus = 'observed'
    $events.successCount = @($rows | Where-Object Id -eq 4624).Count
    $events.failureCount = @($rows | Where-Object Id -eq 4625).Count
    $events.truncated = $rows.Count -gt 5000
} catch {
    if ([string]$_.FullyQualifiedErrorId -like 'NoMatchingEventsFound*') {
        $events.queryStatus = 'observed'
        $events.successCount = 0
        $events.failureCount = 0
        $events.truncated = $false
    } else {
        $events.queryStatus = 'unknown'
        $events.errorType = $_.Exception.GetType().Name
    }
}
$status = if ($policy.queryStatus -eq 'observed' -and $events.queryStatus -eq 'observed') { 'succeeded' } elseif ($policy.queryStatus -eq 'observed' -or $events.queryStatus -eq 'observed') { 'partial' } else { 'unknown' }
[ordered]@{
    source = 'Windows auditpol and Security event log'
    status = $status
    collectedAtUtc = $collectedAt
    policy = $policy
    events = $events
    limits = @('Only the Logon audit subcategory and event IDs 4624/4625 are counted.', 'No event contents or identities are collected.', 'An enabled policy and event count do not prove every sign-in is recorded.', 'Unrecognized localized policy text is unknown, not disabled.')
} | ConvertTo-Json -Depth 5
