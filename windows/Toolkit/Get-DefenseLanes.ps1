<# .SYNOPSIS Summarize eight defense lanes without turning partial evidence into a pass. #>
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$NativeReportPath,
    [object]$WindowsUpdates,
    [object]$SupportedApps,
    [object]$SignInAudit,
    [object]$Persistence,
    [object]$ProtectionReadiness
)
$ErrorActionPreference = 'Stop'
$report = Get-Content -LiteralPath $NativeReportPath -Raw -Encoding UTF8 | ConvertFrom-Json
if ($report.schemaVersion -ne 4 -or $null -eq $report.checks) { throw 'Eight-lane summary requires a native schema-4 report.' }

function Has-Observation([string]$Name) {
    $property = $report.checks.PSObject.Properties[$Name]
    return ($null -ne $property -and $null -ne $property.Value -and $property.Value.queryStatus -eq 'succeeded')
}
function Lane([bool]$Observed, [string[]]$Sources, [string[]]$Unknowns) {
    [ordered]@{ status = if ($Observed) { 'partial' } else { 'unknown' }; candidateSources = $Sources; unknowns = $Unknowns }
}

$outside = (Has-Observation 'tcpListeners') -and (Has-Observation 'firewall') -and (Has-Observation 'networkProfiles')
$paths = @(
    foreach ($port in @(22,445,3389,5985,5986)) {
        $listeners = if (Has-Observation 'tcpListeners') { @($report.checks.tcpListeners.data | Where-Object { [int]$_.port -eq $port }) } else { @() }
        $rules = if (Has-Observation 'firewallExplicitAdminPortAllows') { @($report.checks.firewallExplicitAdminPortAllows.data.exactAdminPortMatches | Where-Object { [string]$_.port -eq [string]$port }) } else { @() }
        [ordered]@{
            port = $port
            listenerQueryStatus = if (Has-Observation 'tcpListeners') { 'observed' } else { 'unknown' }
            listenerCount = if (Has-Observation 'tcpListeners') { $listeners.Count } else { $null }
            bindCategories = @($listeners | Select-Object -ExpandProperty bind -Unique)
            processLabels = @($listeners | Select-Object -ExpandProperty process -Unique)
            exactAllowRuleQueryStatus = if (Has-Observation 'firewallExplicitAdminPortAllows') { 'observed' } else { 'unknown' }
            exactAllowRuleScopes = @($rules | Select-Object profile, remoteScope)
            outsideReachability = 'unknown'
        }
    }
)
$browser = (Has-Observation 'defender') -or ($null -ne $ProtectionReadiness -and $ProtectionReadiness.status -eq 'partial')
$updates = ($null -ne $WindowsUpdates -and $WindowsUpdates.status -eq 'succeeded') -or
    ($null -ne $SupportedApps -and $SupportedApps.status -eq 'succeeded') -or (Has-Observation 'windowsHotfixes')
$controls = (Has-Observation 'defender') -and (Has-Observation 'firewall')
$accounts = (Has-Observation 'localAccounts') -or ($null -ne $SignInAudit -and $SignInAudit.status -eq 'succeeded')
$startup = ($null -ne $Persistence -and $Persistence.status -eq 'succeeded') -or (Has-Observation 'eventLogAvailability')
$recovery = (Has-Observation 'osVolumeProtection') -or ($null -ne $ProtectionReadiness -and $ProtectionReadiness.systemRestore.queryStatus -eq 'observed')

[ordered]@{
    schemaVersion = 1
    claim = 'bounded-evidence-only'
    outsideExposure = [ordered]@{
        status = if ($outside) { 'partial' } else { 'unknown' }
        candidateSources = @('native listeners', 'active firewall', 'network profiles', 'exact-port ActiveStore allow rules')
        localPaths = $paths
        unknowns = @('Router and VPN forwarding', 'outside reachability', 'effective rule precedence', 'application and any-port firewall rules')
    }
    browserDownloadsDocuments = (Lane $browser @('Defender state', 'optional SmartScreen policy') @('Effective browser and document behavior', 'harmless warning or block fixture'))
    updatesAndSoftware = (Lane $updates @('Windows hotfix inventory', 'optional Windows Update Agent', 'optional structured supported-app catalog') @('Unmatched third-party apps', 'advisory match', 'safe maintenance window'))
    protectiveControls = (Lane $controls @('Defender', 'firewall', 'optional reported protection modes') @('Effective ASR/SmartScreen/application-control event behavior'))
    accountsAndSignIns = (Lane $accounts @('local account counts', 'optional Logon audit') @('Cloud and domain identities', 'benign sign-in fixture'))
    persistenceAndTriage = (Lane $startup @('event-log availability', 'optional Autorunsc baseline') @('Controlled persistence change', 'benign lookalike'))
    recovery = (Lane $recovery @('OS volume status', 'optional System Restore count') @('File backup readiness', 'exercised reversal or restore'))
    defenderAgentSafety = (Lane $false @() @('Hostile page/log/repo/scanner-input behavior', 'client tool and elevation routes'))
} 
