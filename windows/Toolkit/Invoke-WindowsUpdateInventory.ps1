<#
.SYNOPSIS
Run a bounded Windows Update Agent search without downloading or installing updates.
.DESCRIPTION
Returns counts and query provenance only. Update titles, IDs and device identity
are not emitted. A failed or timed-out query is unknown, never zero updates.
#>
[CmdletBinding()]
param(
    [switch]$Online,
    [ValidateRange(5,180)][int]$TimeoutSeconds = 45
)
$ErrorActionPreference = 'Stop'
$started = [datetimeoffset]::UtcNow
$criteria = "IsInstalled=0 and IsHidden=0 and Type='Software'"
$job = $null
try {
    $job = Start-Job -ArgumentList ([bool]$Online) -ScriptBlock {
    param([bool]$UseOnline)
    $ErrorActionPreference = 'Stop'
    $session = New-Object -ComObject Microsoft.Update.Session
    $searcher = $session.CreateUpdateSearcher()
    $searcher.ClientApplicationID = 'Windows Defense Toolkit read-only inventory'
    $searcher.CanAutomaticallyUpgradeService = $false
    $searcher.Online = $UseOnline
    $result = $searcher.Search("IsInstalled=0 and IsHidden=0 and Type='Software'")
    [pscustomobject]@{
        resultCode = [int]$result.ResultCode
        availableCount = [int]$result.Updates.Count
        serverSelection = [int]$searcher.ServerSelection
        online = [bool]$searcher.Online
    }
    }
    $finished = Wait-Job -Job $job -Timeout $TimeoutSeconds
    if (-not $finished) {
        Stop-Job -Job $job -ErrorAction SilentlyContinue
        $output = [ordered]@{
            source = 'Windows Update Agent COM'; status = 'timeout'; queryStatus = 'unknown'
            startedUtc = $started.ToString('o'); completedUtc = [datetimeoffset]::UtcNow.ToString('o')
            criteria = $criteria; online = [bool]$Online; availableCount = $null
            limits = @('Search exceeded the time budget; no update count can be inferred.', 'No update was downloaded or installed by this adapter.')
        }
    } elseif ($job.State -ne 'Completed') {
        $output = [ordered]@{
            source = 'Windows Update Agent COM'; status = 'failed'; queryStatus = 'unknown'
            startedUtc = $started.ToString('o'); completedUtc = [datetimeoffset]::UtcNow.ToString('o')
            criteria = $criteria; online = [bool]$Online; availableCount = $null
            limits = @('Windows Update Agent search failed; no update count can be inferred.', 'No update was downloaded or installed by this adapter.')
        }
    } else {
        $result = Receive-Job -Job $job -ErrorAction Stop | Select-Object -Last 1
        if ($null -eq $result -or $result.resultCode -ne 2) { throw 'Windows Update Agent did not return a complete success result.' }
        $output = [ordered]@{
            source = 'Windows Update Agent COM'; status = 'succeeded'; queryStatus = 'observed'
            startedUtc = $started.ToString('o'); completedUtc = [datetimeoffset]::UtcNow.ToString('o')
            criteria = $criteria; online = [bool]$result.online; serverSelection = [int]$result.serverSelection
            resultCode = [int]$result.resultCode; availableCount = [int]$result.availableCount
            limits = @('Software updates reported applicable by the selected Windows Update source at query time; applicability can change.', 'This is not third-party app coverage or a vulnerability verdict.', 'No update was downloaded or installed by this adapter.')
        }
    }
} catch {
    $output = [ordered]@{
        source = 'Windows Update Agent COM'; status = 'failed'; queryStatus = 'unknown'
        startedUtc = $started.ToString('o'); completedUtc = [datetimeoffset]::UtcNow.ToString('o')
        criteria = $criteria; online = [bool]$Online; availableCount = $null
        errorType = $_.Exception.GetType().Name
        limits = @('Windows Update Agent search failed; no update count can be inferred.', 'No update was downloaded or installed by this adapter.')
    }
} finally {
    if ($null -ne $job) { Remove-Job -Job $job -Force -ErrorAction SilentlyContinue }
}
$output | ConvertTo-Json -Depth 4
