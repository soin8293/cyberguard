@echo off
setlocal
set "CG_ROOT=%~dp0"
if not exist "%CG_ROOT%Start-CyberGuard.ps1" set "CG_ROOT=%~dp0windows\"
if not exist "%CG_ROOT%Start-CyberGuard.ps1" (
 echo CyberGuard files missing. Extract the entire download before starting.
 exit /b 1
)
where pwsh.exe >nul 2>&1 || (echo Missing PowerShell 7.5+. Install Microsoft PowerShell 7, reopen Terminal and retry. See README.md. & exit /b 1)
where node.exe >nul 2>&1 || (echo Missing Node.js 20+. Install Node.js LTS, reopen Terminal and retry. See README.md. & exit /b 1)
if /i "%~1"=="setup" (
 pwsh.exe -NoProfile -File "%CG_ROOT%Start-CyberGuard.ps1" -Mode Setup
 exit /b
)
if not "%~1"=="" (echo Use CyberGuard.cmd or CyberGuard.cmd setup. & exit /b 1)
echo Checking Windows and installed apps in read-only mode. Your dashboard will open when ready.
pwsh.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $result = & (Join-Path $env:CG_ROOT 'Start-CyberGuard.ps1') -Mode Start -Device This-PC | ConvertFrom-Json -DateKind String; if (!$result.dashboard) {throw 'No new dashboard.'}; Write-Host ('Dashboard: '+$result.dashboard); if (!$result.openRequested) {Write-Host 'Open this file in your browser.'}"
exit /b %errorlevel%
