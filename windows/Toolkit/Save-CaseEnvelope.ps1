<# .SYNOPSIS Persist or read a bounded combined case while keeping native evidence separate. #>
[CmdletBinding()]
param(
    [ValidateSet('Write','Read')][string]$Mode,
    [string]$NativePath,
    [object]$CaseObject,
    [string]$InputFile
)
$ErrorActionPreference = 'Stop'
$private = Join-Path $PSScriptRoot 'private-reports'
$privatePrefix = [IO.Path]::GetFullPath($private).TrimEnd('\') + '\'
if (-not (Test-Path -LiteralPath $private -PathType Container)) { throw 'Run Check first to create the protected private directory.' }
if ((Get-Item -LiteralPath $private).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Private directory must not be a reparse point.' }
$acl = Get-Acl -LiteralPath $private
if (-not $acl.AreAccessRulesProtected) { throw 'Private directory ACL is not protected.' }
$allowed = @([Security.Principal.WindowsIdentity]::GetCurrent().User.Value, 'S-1-5-18', 'S-1-5-32-544')
foreach ($rule in $acl.Access) {
    $sid = $rule.IdentityReference.Translate([Security.Principal.SecurityIdentifier]).Value
    if ($rule.AccessControlType -eq 'Allow' -and $sid -notin $allowed) { throw 'Private directory has an unexpected allowed principal.' }
}

function Resolve-PrivateLeaf([string]$Path, [long]$MaxBytes) {
    $resolved = (Resolve-Path -LiteralPath $Path -ErrorAction Stop).Path
    if (-not $resolved.StartsWith($privatePrefix, [StringComparison]::OrdinalIgnoreCase)) { throw 'Case files must stay in this toolkit private directory.' }
    $item = Get-Item -LiteralPath $resolved -ErrorAction Stop
    if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint -or $item.PSIsContainer) { throw 'Case file must be a regular file.' }
    if ($item.Length -gt $MaxBytes) { throw 'Case file exceeds its size limit.' }
    return $resolved
}

if ($Mode -eq 'Write') {
    if (-not $NativePath -or $null -eq $CaseObject -or $InputFile) { throw 'Write needs native evidence and the combined case only.' }
    $native = Resolve-PrivateLeaf $NativePath 10MB
    $nativeHash = (Get-FileHash -LiteralPath $native -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($CaseObject.mode -ne 'Check' -or $CaseObject.synthetic -ne $false -or
        $CaseObject.case.source -ne 'native-windows-schema-4' -or
        $CaseObject.case.sourceSha256 -ne $nativeHash -or
        $CaseObject.privateReportPath -ne $native) {
        throw 'Combined case does not match the current native report.'
    }
    $envelope = [ordered]@{
        kind = 'windows-defense-case'
        schemaVersion = 1
        createdAtUtc = [datetimeoffset]::UtcNow.ToString('o')
        nativePath = $native
        nativeSha256 = $nativeHash
        case = $CaseObject
    }
    $bytes = [Text.Encoding]::UTF8.GetBytes(($envelope | ConvertTo-Json -Depth 14))
    if ($bytes.Length -gt 2MB) { throw 'Combined case exceeds the 2 MiB limit.' }
    $path = Join-Path $private ('case-envelope-{0}.json' -f [guid]::NewGuid().ToString('N'))
    $stream = [IO.File]::Open($path, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
    try { $stream.Write($bytes, 0, $bytes.Length) } finally { $stream.Dispose() }
    if ((Get-FileHash -LiteralPath $native -Algorithm SHA256).Hash.ToLowerInvariant() -ne $nativeHash) {
        Remove-Item -LiteralPath $path -Force
        throw 'Native report changed while the combined case was saved.'
    }
    [pscustomobject]@{ casePath = $path; caseSha256 = (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant() }
    return
}

if ($Mode -eq 'Read') {
    if (-not $InputFile -or $NativePath -or $null -ne $CaseObject) { throw 'Read needs only -InputFile.' }
    $path = Resolve-PrivateLeaf $InputFile 2MB
    $envelope = Get-Content -LiteralPath $path -Raw -Encoding UTF8 | ConvertFrom-Json -ErrorAction Stop
    if ($envelope.kind -ne 'windows-defense-case' -or $envelope.schemaVersion -ne 1 -or
        $envelope.nativeSha256 -notmatch '^[a-f0-9]{64}$' -or
        $null -eq $envelope.case -or $envelope.case.mode -ne 'Check' -or
        $envelope.case.synthetic -ne $false -or
        $envelope.case.case.source -ne 'native-windows-schema-4') {
        throw 'Unsupported or malformed combined case.'
    }
    $native = Resolve-PrivateLeaf ([string]$envelope.nativePath) 10MB
    if ($envelope.case.privateReportPath -ne $native -or
        $envelope.case.case.sourceSha256 -ne $envelope.nativeSha256 -or
        (Get-FileHash -LiteralPath $native -Algorithm SHA256).Hash.ToLowerInvariant() -ne $envelope.nativeSha256) {
        throw 'Combined case native source changed or does not match.'
    }
    [pscustomobject]@{
        casePath = $path
        caseSha256 = (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant()
        nativePath = $native
        case = $envelope.case
    }
    return
}
throw 'Select Write or Read mode.'
