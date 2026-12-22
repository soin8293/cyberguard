<#
.SYNOPSIS
Read-only Windows exposure snapshot for defense against outside attackers.
.DESCRIPTION
Reads local Windows state only. Does not probe the network, start services, change
policy, execute third-party scanners, or infer that a local listener is reachable
from the internet. Stores reduced evidence without secrets or process commands.
#>
[CmdletBinding()]
param(
    [string]$OutFile = (Join-Path $PSScriptRoot ('private-reports\external-exposure-{0}.json' -f (Get-Date -Format 'yyyyMMdd-HHmmssfff')))
)
$ErrorActionPreference = 'Stop'

function Get-Sha256Text {
    param([string]$Value)
    $algorithm = [Security.Cryptography.SHA256]::Create()
    try {
        $bytes = $algorithm.ComputeHash([Text.Encoding]::UTF8.GetBytes($Value))
        return ([BitConverter]::ToString($bytes) -replace '-', '').ToLowerInvariant()
    } finally {
        $algorithm.Dispose()
    }
}

function Invoke-ReadCheck {
    param([string]$Name, [scriptblock]$Read, [System.Collections.IDictionary]$Contract)
    $started = (Get-Date).ToUniversalTime()
    $commands = @($Contract.commands | ForEach-Object {
        $commandName = [string]$_
        $command = Get-Command -Name $commandName -ErrorAction SilentlyContinue | Select-Object -First 1
        [ordered]@{
            name = $commandName
            provider = if ($command) { [string]$command.Source } else { $null }
            version = if ($command -and $command.Version) { [string]$command.Version } else { $null }
            resolved = [bool]$command
        }
    })
    $base = [ordered]@{
        checkId = $Name
        source = @($Contract.commands)
        sourceVersions = $commands
        target = 'local-machine'
        parameters = @($Contract.parameters)
        expectedFields = @($Contract.expectedFields)
        startedUtc = $started.ToString('o')
    }
    try {
        $data = & $Read
        $rows = if ($data -is [array]) { @($data) } elseif ($null -ne $data) { @($data) } else { @() }
        $collected = @($rows | ForEach-Object {
            if ($_ -is [System.Collections.IDictionary]) { $_.Keys } else { $_.PSObject.Properties.Name }
        } | Select-Object -Unique)
        $evidenceRows = if ($Contract.rowStatusField) {
            $statusField = [string]$Contract.rowStatusField
            @($rows | Where-Object { $_.$statusField -eq 'succeeded' })
        } else { $rows }
        $missing = @(foreach ($field in $Contract.expectedFields) {
            $found = $false
            foreach ($row in $evidenceRows) {
                $names = if ($row -is [System.Collections.IDictionary]) { @($row.Keys) } else { @($row.PSObject.Properties.Name) }
                if ($field -notin $names) { continue }
                if ($row -is [System.Collections.IDictionary]) { $value = $row[$field] } else { $value = $row.$field }
                if (-not [object]::ReferenceEquals($value, $null) -and -not ($value -is [string] -and [string]::IsNullOrWhiteSpace($value))) {
                    $found = $true
                    break
                }
            }
            if (-not $found) { [string]$field }
        })
        $coverage = if ($missing.Count -gt 0 -and $Contract.coverageCeiling -eq 'complete') { 'partial' } else { [string]$Contract.coverageCeiling }
        if ($null -eq $data -and -not $Contract.emptyResultConclusive) { $coverage = 'unknown' }
        if ($data -is [array] -and @($data).Count -eq 0 -and -not $Contract.emptyResultConclusive) { $coverage = 'unknown' }
        if ($Contract.rowStatusField -and $evidenceRows.Count -eq 0) { $coverage = 'unknown' }
        $sourceUnresolved = @($commands | Where-Object { -not $_.resolved }).Count -gt 0
        if ($sourceUnresolved -and $coverage -eq 'complete') { $coverage = 'partial' }
        $base.status = 'observed' # Compatibility with schema 2 consumers; this is query outcome only.
        $base.queryStatus = 'succeeded'
        $base.coverage = $coverage
        $base.completedUtc = (Get-Date).ToUniversalTime().ToString('o')
        $base.collectedFields = @($collected)
        $base.missingFields = @($missing)
        $base.omissions = @($Contract.omissions) + $(if ($sourceUnresolved) { @('At least one source command version could not be resolved.') } else { @() })
        $base.data = $data
        return $base
    } catch {
        $base.status = 'unknown'
        $base.queryStatus = 'failed'
        $base.coverage = 'unknown'
        $base.completedUtc = (Get-Date).ToUniversalTime().ToString('o')
        $base.collectedFields = @()
        $base.missingFields = @($Contract.expectedFields)
        $base.omissions = @($Contract.omissions) + @('Query failed; no protection or absence conclusion follows.')
        $base.errorType = $_.Exception.GetType().Name
        return $base
    }
}

function Assert-PrivateReportDirectory {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path -PathType Container)) {
        New-Item -ItemType Directory -Path $Path -Force | Out-Null
    }
    $directory = Get-Item -LiteralPath $Path -ErrorAction Stop
    if ($directory.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Report directory must not be a reparse point.' }
    $acl = Get-Acl -LiteralPath $Path
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent().User
    if (-not $acl.AreAccessRulesProtected) {
        $acl.SetAccessRuleProtection($true, $false)
        $inherit = [Security.AccessControl.InheritanceFlags]'ContainerInherit, ObjectInherit'
        $propagate = [Security.AccessControl.PropagationFlags]::None
        foreach ($sid in @($identity, (New-Object Security.Principal.SecurityIdentifier 'S-1-5-18'), (New-Object Security.Principal.SecurityIdentifier 'S-1-5-32-544'))) {
            $rule = New-Object Security.AccessControl.FileSystemAccessRule($sid, [Security.AccessControl.FileSystemRights]::FullControl, $inherit, $propagate, [Security.AccessControl.AccessControlType]::Allow)
            [void]$acl.AddAccessRule($rule)
        }
        Set-Acl -LiteralPath $Path -AclObject $acl
    }
    $effective = Get-Acl -LiteralPath $Path
    if (-not $effective.AreAccessRulesProtected) { throw 'Report directory ACL is not protected.' }
    $allowed = @($identity.Value, 'S-1-5-18', 'S-1-5-32-544')
    foreach ($entry in $effective.Access) {
        $sid = $entry.IdentityReference.Translate([Security.Principal.SecurityIdentifier]).Value
        if ($entry.AccessControlType -eq 'Allow' -and $sid -notin $allowed) { throw "Report directory has an unexpected allowed principal: $sid" }
    }
}

function Get-BindCategory {
    param([string]$Address)
    if ($Address -in @('127.0.0.1', '::1')) { return 'loopback' }
    if ($Address -in @('0.0.0.0', '::')) { return 'wildcard' }
    return 'interface'
}

function Get-ProcessLabel {
    param([int]$ProcessId)
    try { return [ordered]@{ name = (Get-Process -Id $ProcessId -ErrorAction Stop).ProcessName; lookupStatus = 'succeeded' } }
    catch { return [ordered]@{ name = 'unknown'; lookupStatus = 'failed' } }
}

$parent = Split-Path -Parent $OutFile
$expectedParent = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'private-reports')).TrimEnd('\')
$actualParent = [IO.Path]::GetFullPath($parent).TrimEnd('\')
if (-not [string]::Equals($actualParent, $expectedParent, [StringComparison]::OrdinalIgnoreCase)) {
    throw 'OutFile must be inside the workbench private-reports directory.'
}

$contracts = @{
    os = @{ commands = @('Get-ItemProperty'); parameters = @('HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion'); expectedFields = @('version', 'displayVersion', 'edition', 'build'); coverageCeiling = 'complete'; emptyResultConclusive = $false; omissions = @('Registry and runtime version identity only; update applicability is separate.') }
    defender = @{ commands = @('Get-MpComputerStatus', 'Get-MpPreference'); parameters = @('local Defender status and preference'); expectedFields = @('serviceEnabled', 'antivirusEnabled', 'realTimeEnabled', 'tamperProtected', 'signatureVersion', 'signatureUpdatedAt', 'asrRuleCount', 'asrActionCount', 'asrConfiguredRules', 'puaConfiguredMode', 'networkProtectionConfiguredMode', 'controlledFolderAccessConfiguredMode'); coverageCeiling = 'partial'; emptyResultConclusive = $false; omissions = @('Configured modes do not prove enforcement on an event; effective policy owner, supported-app behavior and exclusions are not resolved.') }
    firewall = @{ commands = @('Get-NetFirewallProfile'); parameters = @('local firewall profiles'); expectedFields = @('profile', 'enabled', 'defaultInboundAction', 'defaultOutboundAction', 'logBlocked', 'logFileName', 'logMaxSizeKilobytes'); coverageCeiling = 'partial'; emptyResultConclusive = $false; omissions = @('Individual rule precedence, application/service filters and external reachability are not resolved. A logging preference does not prove the log file can be written.') }
    networkProfiles = @{ commands = @('Get-NetConnectionProfile'); parameters = @('local connection profiles'); expectedFields = @('category', 'ipv4Connectivity', 'ipv6Connectivity'); coverageCeiling = 'partial'; emptyResultConclusive = $false; omissions = @('No interface-to-listener or router path join is performed.') }
    firewallExplicitAdminPortAllows = @{ commands = @('Get-NetFirewallRule', 'Get-NetFirewallPortFilter', 'Get-NetFirewallAddressFilter'); parameters = @('ActiveStore', 'Enabled=True', 'Direction=Inbound', 'Action=Allow', 'exact ports 22/445/3389/5985/5986'); expectedFields = @('activeInboundAllowRulesCount', 'exactAdminPortMatches', 'note'); coverageCeiling = 'partial'; emptyResultConclusive = $true; omissions = @('Any-port, application/service and block rules, precedence and external reachability are not resolved.') }
    remoteAccess = @{ commands = @('Get-ItemProperty', 'Get-Service'); parameters = @('fDenyTSConnections', 'TermService/sshd/WinRM'); expectedFields = @('rdpConnectionsAllowed', 'services'); coverageCeiling = 'partial'; emptyResultConclusive = $false; omissions = @('Service state and RDP setting do not prove network reachability or authorized use.') }
    localAccounts = @{ commands = @('Get-LocalUser', 'Get-LocalGroup', 'Get-LocalGroupMember'); parameters = @('local users', 'Administrators SID S-1-5-32-544'); expectedFields = @('localUsersCount', 'enabledLocalUsersCount', 'localAdministratorsMemberCount', 'note'); coverageCeiling = 'partial'; emptyResultConclusive = $false; omissions = @('No account identities, cloud/domain principals, audit policy or sign-in events.') }
    tcpListeners = @{ commands = @('Get-NetTCPConnection', 'Get-Process'); parameters = @('State=Listen'); expectedFields = @('port', 'bind', 'process', 'processLookupStatus'); coverageCeiling = 'partial'; emptyResultConclusive = $true; omissions = @('Process name is not executable identity; interface/firewall/router/external reachability are unverified.') }
    udpBindings = @{ commands = @('Get-NetUDPEndpoint', 'Get-Process'); parameters = @('local UDP endpoints'); expectedFields = @('port', 'bind', 'process', 'processLookupStatus'); coverageCeiling = 'partial'; emptyResultConclusive = $true; omissions = @('Binding is not external reachability; process name is not executable identity.') }
    windowsHotfixes = @{ commands = @('Get-HotFix'); parameters = @('local QFE listing'); expectedFields = @('listedCount', 'latestListedId', 'latestListedDate', 'note'); coverageCeiling = 'partial'; emptyResultConclusive = $false; omissions = @('QFE listing omits parts of Windows Update and application/vendor update state.') }
    eventLogAvailability = @{ commands = @('Get-WinEvent'); parameters = @('ListLog=Security/System/Defender/PowerShell/TaskScheduler operational'); expectedFields = @('name', 'queryStatus', 'enabled', 'logMode', 'maximumSizeBytes', 'recordCount'); coverageCeiling = 'partial'; emptyResultConclusive = $false; rowStatusField = 'queryStatus'; omissions = @('Log metadata is not proof that required event IDs are captured; record count may be null. No event content is read.') }
    osVolumeProtection = @{ commands = @('Get-BitLockerVolume'); parameters = @('MountPoint=system drive'); expectedFields = @('mountPoint', 'volumeStatus', 'protectionStatus', 'encryptionPercentage'); coverageCeiling = 'partial'; emptyResultConclusive = $false; omissions = @('No recovery protector IDs or secrets are collected; a status read is not a restore test.') }
}

$checks = [ordered]@{}
$checks.os = Invoke-ReadCheck 'os' {
    $v = Get-ItemProperty -LiteralPath 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion'
    [ordered]@{
        version = [Environment]::OSVersion.Version.ToString()
        displayVersion = [string]$v.DisplayVersion
        edition = [string]$v.EditionID
        build = [string]$v.CurrentBuildNumber
    }
} $contracts.os
$checks.defender = Invoke-ReadCheck 'defender' {
    $s = Get-MpComputerStatus -ErrorAction Stop
    $p = Get-MpPreference -ErrorAction Stop
    $asrIds = @($p.AttackSurfaceReductionRules_Ids | Where-Object { $null -ne $_ })
    $asrActions = @($p.AttackSurfaceReductionRules_Actions | Where-Object { $null -ne $_ })
    $asrRules = @(for ($i = 0; $i -lt [math]::Min($asrIds.Count, $asrActions.Count); $i++) {
        [ordered]@{ id = [string]$asrIds[$i]; configuredAction = [string]$asrActions[$i] }
    })
    [ordered]@{
        serviceEnabled = [bool]$s.AMServiceEnabled
        antivirusEnabled = [bool]$s.AntivirusEnabled
        realTimeEnabled = [bool]$s.RealTimeProtectionEnabled
        tamperProtected = [bool]$s.IsTamperProtected
        signatureVersion = [string]$s.AntivirusSignatureVersion
        signatureUpdatedAt = if ($s.AntivirusSignatureLastUpdated) { $s.AntivirusSignatureLastUpdated.ToString('o') } else { $null }
        asrRuleCount = $asrIds.Count
        asrActionCount = $asrActions.Count
        asrConfiguredRules = $asrRules
        puaConfiguredMode = [string]$p.PUAProtection
        networkProtectionConfiguredMode = [string]$p.EnableNetworkProtection
        controlledFolderAccessConfiguredMode = [string]$p.EnableControlledFolderAccess
    }
} $contracts.defender
$checks.firewall = Invoke-ReadCheck 'firewall' {
    @(Get-NetFirewallProfile -ErrorAction Stop | Sort-Object Name | ForEach-Object {
        [ordered]@{
            profile = [string]$_.Name
            enabled = [bool]$_.Enabled
            defaultInboundAction = [string]$_.DefaultInboundAction
            defaultOutboundAction = [string]$_.DefaultOutboundAction
            logBlocked = [bool]$_.LogBlocked
            logFileName = [string]$_.LogFileName
            logMaxSizeKilobytes = [int]$_.LogMaxSizeKilobytes
        }
    })
} $contracts.firewall
$checks.networkProfiles = Invoke-ReadCheck 'networkProfiles' {
    @(Get-NetConnectionProfile -ErrorAction Stop | ForEach-Object {
        [pscustomobject]@{ category = [string]$_.NetworkCategory; ipv4Connectivity = [string]$_.IPv4Connectivity; ipv6Connectivity = [string]$_.IPv6Connectivity }
    })
} $contracts.networkProfiles
$checks.firewallExplicitAdminPortAllows = Invoke-ReadCheck 'firewallExplicitAdminPortAllows' {
    $rules = @(Get-NetFirewallRule -PolicyStore ActiveStore -Enabled True -Direction Inbound -Action Allow -ErrorAction Stop)
    $portFilters = @($rules | Get-NetFirewallPortFilter -ErrorAction Stop)
    $adminPorts = @('22', '445', '3389', '5985', '5986')
    $matches = @($portFilters | Where-Object { [string]$_.LocalPort -in $adminPorts } | ForEach-Object {
        $pf = $_
        $rule = @($rules | Where-Object { $_.Name -eq $pf.InstanceID -or $_.InstanceID -eq $pf.InstanceID }) | Select-Object -First 1
        if (-not $rule) { throw 'Port filter had no matching active rule' }
        $address = $rule | Get-NetFirewallAddressFilter -ErrorAction Stop
        $remote = @($address.RemoteAddress)
        [pscustomobject]@{
            port = [string]$pf.LocalPort
            protocol = [string]$pf.Protocol
            ruleIdSha256 = Get-Sha256Text ([string]$rule.Name)
            profile = [string]$rule.Profile
            remoteScope = if ($remote.Count -eq 1 -and $remote[0] -eq 'Any') { 'any' } elseif ($remote.Count -eq 1 -and $remote[0] -eq 'LocalSubnet') { 'local-subnet' } else { 'custom' }
        }
    })
    [ordered]@{ activeInboundAllowRulesCount = $rules.Count; exactAdminPortMatches = $matches; note = 'Exact-port allow rules only; broad Any-port rules, rule precedence, and external reachability are not resolved.' }
} $contracts.firewallExplicitAdminPortAllows
$checks.remoteAccess = Invoke-ReadCheck 'remoteAccess' {
    $rdp = Get-ItemProperty -LiteralPath 'HKLM:\SYSTEM\CurrentControlSet\Control\Terminal Server' -Name fDenyTSConnections
    $services = @('TermService', 'sshd', 'WinRM') | ForEach-Object {
        $serviceName = $_
        try { $svc = Get-Service -Name $serviceName -ErrorAction Stop }
        catch {
            if ([string]$_.FullyQualifiedErrorId -notlike 'NoServiceFoundForGivenName*') { throw }
            $svc = $null
        }
        [ordered]@{ name = $serviceName; installed = [bool]$svc; status = if ($svc) { [string]$svc.Status } else { 'not-installed' } }
    }
    [ordered]@{ rdpConnectionsAllowed = ([int]$rdp.fDenyTSConnections -eq 0); services = @($services) }
} $contracts.remoteAccess
$checks.localAccounts = Invoke-ReadCheck 'localAccounts' {
    $users = @(Get-LocalUser -ErrorAction Stop)
    $admins = Get-LocalGroup -SID 'S-1-5-32-544' -ErrorAction Stop
    $members = @(Get-LocalGroupMember -Group $admins.Name -ErrorAction Stop)
    [ordered]@{ localUsersCount = $users.Count; enabledLocalUsersCount = @($users | Where-Object Enabled).Count; localAdministratorsMemberCount = $members.Count; note = 'Counts only; includes disabled members and does not identify cloud/domain accounts or prove account misuse.' }
} $contracts.localAccounts
$checks.tcpListeners = Invoke-ReadCheck 'tcpListeners' {
    @(Get-NetTCPConnection -State Listen -ErrorAction Stop | ForEach-Object {
        $label = Get-ProcessLabel ([int]$_.OwningProcess)
        [pscustomobject]@{ port = [int]$_.LocalPort; bind = Get-BindCategory ([string]$_.LocalAddress); process = $label.name; processLookupStatus = $label.lookupStatus }
    } | Sort-Object port, bind, process -Unique)
} $contracts.tcpListeners
$checks.udpBindings = Invoke-ReadCheck 'udpBindings' {
    @(Get-NetUDPEndpoint -ErrorAction Stop | ForEach-Object {
        $label = Get-ProcessLabel ([int]$_.OwningProcess)
        [pscustomobject]@{ port = [int]$_.LocalPort; bind = Get-BindCategory ([string]$_.LocalAddress); process = $label.name; processLookupStatus = $label.lookupStatus }
    } | Sort-Object port, bind, process -Unique)
} $contracts.udpBindings
$checks.windowsHotfixes = Invoke-ReadCheck 'windowsHotfixes' {
    $items = @(Get-HotFix -ErrorAction Stop)
    $dated = @($items | Where-Object { $_.InstalledOn } | Sort-Object InstalledOn -Descending)
    [ordered]@{ listedCount = $items.Count; latestListedId = if ($dated.Count) { [string]$dated[0].HotFixID } else { $null }; latestListedDate = if ($dated.Count) { $dated[0].InstalledOn.ToString('yyyy-MM-dd') } else { $null }; note = 'Get-HotFix is incomplete for Windows and application update coverage.' }
} $contracts.windowsHotfixes
$checks.eventLogAvailability = Invoke-ReadCheck 'eventLogAvailability' {
    $logNames = @('Security', 'System', 'Microsoft-Windows-Windows Defender/Operational', 'Microsoft-Windows-PowerShell/Operational', 'Microsoft-Windows-TaskScheduler/Operational')
    @(foreach ($logName in $logNames) {
        try {
            $log = Get-WinEvent -ListLog $logName -ErrorAction Stop
            [pscustomobject]@{
                name = $logName
                queryStatus = 'succeeded'
                enabled = [bool]$log.IsEnabled
                logMode = [string]$log.LogMode
                maximumSizeBytes = [long]$log.MaximumSizeInBytes
                recordCount = if ($null -ne $log.RecordCount) { [long]$log.RecordCount } else { $null }
            }
        } catch {
            [pscustomobject]@{ name = $logName; queryStatus = 'failed'; enabled = $null; logMode = $null; maximumSizeBytes = $null; recordCount = $null; errorType = $_.Exception.GetType().Name }
        }
    })
} $contracts.eventLogAvailability
$checks.osVolumeProtection = Invoke-ReadCheck 'osVolumeProtection' {
    $volume = Get-BitLockerVolume -MountPoint $env:SystemDrive -ErrorAction Stop
    if (-not $volume) { throw 'OS volume protection query returned no volume.' }
    [ordered]@{
        mountPoint = [string]$volume.MountPoint
        volumeStatus = [string]$volume.VolumeStatus
        protectionStatus = [string]$volume.ProtectionStatus
        encryptionPercentage = if ($null -ne $volume.EncryptionPercentage) { [int]$volume.EncryptionPercentage } else { $null }
    }
} $contracts.osVolumeProtection

$findings = New-Object System.Collections.ArrayList
if ($checks.defender.status -eq 'observed') {
    $d = $checks.defender.data
    if (-not $d.realTimeEnabled) { [void]$findings.Add([ordered]@{ level = 'high'; id = 'defender-realtime-off'; evidence = 'RealTimeProtectionEnabled=false'; interpretation = 'Observed local protection state; not evidence of compromise.' }) }
    if (-not $d.tamperProtected) { [void]$findings.Add([ordered]@{ level = 'review'; id = 'defender-tamper-off'; evidence = 'IsTamperProtected=false'; interpretation = 'Review applicability and policy owner.' }) }
    if ($d.antivirusEnabled -and $d.puaConfiguredMode -eq '2') { [void]$findings.Add([ordered]@{ level = 'review'; id = 'defender-pua-audit'; evidence = 'Defender PUAProtection=AuditMode'; interpretation = 'PUA detections are logged rather than blocked; review legitimate installers before enabling block mode.' }) }
} else { [void]$findings.Add([ordered]@{ level = 'unknown'; id = 'defender-unreadable'; evidence = 'Defender check unavailable'; interpretation = 'Do not infer protection state.' }) }
if ($checks.firewall.status -eq 'observed') {
    foreach ($f in $checks.firewall.data) {
        if (-not $f.enabled) { [void]$findings.Add([ordered]@{ level = 'high'; id = ('firewall-' + $f.profile.ToLowerInvariant() + '-off'); evidence = ('Firewall ' + $f.profile + ' enabled=false'); interpretation = 'Observed profile setting; review active network profile and policy.' }) }
        if ($f.defaultInboundAction -eq 'Allow') { [void]$findings.Add([ordered]@{ level = 'review'; id = ('firewall-' + $f.profile.ToLowerInvariant() + '-inbound-allow'); evidence = ('Firewall ' + $f.profile + ' default inbound=Allow'); interpretation = 'Review effective rules and active profile; internet reachability not tested.' }) }
        if ($f.profile -eq 'Public' -and $f.enabled -and $f.logBlocked -eq $false -and $null -ne $f.logFileName) { [void]$findings.Add([ordered]@{ level = 'review'; id = 'firewall-public-dropped-log-off'; evidence = 'Public firewall LogBlocked=false'; interpretation = 'Dropped-packet logging is off; this limits firewall troubleshooting and incident evidence.' }) }
    }
} else { [void]$findings.Add([ordered]@{ level = 'unknown'; id = 'firewall-unreadable'; evidence = 'Firewall profile check unavailable'; interpretation = 'Do not infer firewall state.' }) }
if ($checks.remoteAccess.status -eq 'observed' -and $checks.remoteAccess.data.rdpConnectionsAllowed) {
    [void]$findings.Add([ordered]@{ level = 'review'; id = 'rdp-enabled'; evidence = 'fDenyTSConnections=0'; interpretation = 'Review intended RDP use, firewall scope, and authentication; external reachability not tested.' })
}
if ($checks.tcpListeners.status -eq 'observed') {
    foreach ($l in $checks.tcpListeners.data) {
        if ($l.bind -eq 'wildcard' -and $l.port -in @(22, 445, 3389, 5985, 5986)) {
            [void]$findings.Add([ordered]@{ level = 'review'; id = ('listener-tcp-' + $l.port); evidence = ('TCP ' + $l.port + ' wildcard bind, process=' + $l.process); interpretation = 'Local listener only; firewall, router, and external reachability not verified.' })
        }
    }
}
if ($checks.eventLogAvailability.status -eq 'observed') {
    $notReady = @($checks.eventLogAvailability.data | Where-Object { $_.queryStatus -ne 'succeeded' -or $_.enabled -ne $true })
    if ($notReady.Count) {
        [void]$findings.Add([ordered]@{ level = 'review'; id = 'selected-event-log-gap'; evidence = ('Selected log channels unavailable or disabled: ' + $notReady.Count); interpretation = 'Collection readiness gap only; it does not establish compromise or absence of events.' })
    }
    $taskLog = @($checks.eventLogAvailability.data | Where-Object { $_.name -eq 'Microsoft-Windows-TaskScheduler/Operational' -and $_.queryStatus -eq 'succeeded' -and $_.enabled -eq $false })
    if ($taskLog.Count -eq 1) {
        [void]$findings.Add([ordered]@{ level = 'review'; id = 'taskscheduler-operational-off'; evidence = 'TaskScheduler Operational log enabled=false'; interpretation = 'Task activity history is limited; this does not imply a malicious task exists.' })
    }
}
if ($checks.osVolumeProtection.status -ne 'observed') {
    [void]$findings.Add([ordered]@{ level = 'unknown'; id = 'os-volume-protection-unreadable'; evidence = 'OS volume BitLocker status unavailable to this query'; interpretation = 'Do not infer encrypted or unencrypted state.' })
}

$reportedAt = (Get-Date).ToUniversalTime()
foreach ($check in $checks.Values) {
    $completed = [datetime]::Parse([string]$check.completedUtc).ToUniversalTime()
    $check.ageSecondsAtReport = [math]::Round(($reportedAt - $completed).TotalSeconds, 3)
}
$report = [ordered]@{
    schemaVersion = 4
    auditScriptSha256 = (Get-FileHash -LiteralPath $PSCommandPath -Algorithm SHA256).Hash.ToLowerInvariant()
    observedAt = $reportedAt.ToString('o')
    windowsBuild = [Environment]::OSVersion.Version.ToString()
    powershellVersion = $PSVersionTable.PSVersion.ToString()
    evidenceTrust = 'local-unverified'
    privilege = if (([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { 'elevated-administrator' } else { 'standard-user' }
    retention = 'Owner-managed deletion; no automatic expiry is implemented.'
    scope = 'Local read-only Windows snapshot; no network probes, cloud/account checks, or external reachability verification.'
    checks = $checks
    findings = @($findings)
    gaps = @('External reachability and router/cloud forwarding not checked', 'Firewall Any-port/application rules and effective rule precedence not resolved', 'Website/API and cloud account state not checked', 'Third-party application patch coverage not checked', 'Selected event-log metadata only; event capture and persistence behavior not verified', 'Backup restore readiness not checked', 'Domain/cloud identities and sign-in events not checked')
}
Assert-PrivateReportDirectory $parent
$json = $report | ConvertTo-Json -Depth 8
$bytes = [Text.Encoding]::UTF8.GetBytes($json)
$stream = [IO.File]::Open($OutFile, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
try { $stream.Write($bytes, 0, $bytes.Length) } finally { $stream.Dispose() }
Write-Output "Report: $OutFile"
Write-Output ("Queries succeeded: {0}/{1}; complete claims: {2}; findings: {3}" -f @($checks.Values | Where-Object { $_.queryStatus -eq 'succeeded' }).Count, $checks.Count, @($checks.Values | Where-Object { $_.coverage -eq 'complete' }).Count, $findings.Count)
