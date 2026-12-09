# Installs the native messaging host for the Blue Background Toggler extension.
# Run once in PowerShell from the native-host folder:
#   powershell -ExecutionPolicy Bypass -File .\install-windows.ps1
# Requirements: Edge, Python 3 on PATH ("python"), the "copilot" CLI on PATH.
#
# allowed_origins contains two IDs:
# - bchpcdikgmnlaifojidcijhnflmhfgbd: the ID pinned by the "key" field in
#   manifest.json, honoured by Chromium and most Edge builds.
# - pcbilpejofplmlkmlokkncfefgmpilmi: the path-derived ID that Windows Edge
#   assigns when the unpacked extension is loaded from
#   \\wsl.localhost\Debian\home\frank-ai\repos\ai-scratches\edge-blue-toggle
#   (observed: this Edge build ignores the "key" field). A path-derived ID is
#   stable per folder, so both can be whitelisted side by side. If the panel
#   logs a different extension ID, add it to $AllowedOrigins too.

$ErrorActionPreference = "Stop"
$HostName = "com.frankaibluetoggle.bluehost"
$AllowedOrigins = @(
    "chrome-extension://bchpcdikgmnlaifojidcijhnflmhfgbd/",
    "chrome-extension://pcbilpejofplmlkmlokkncfefgmpilmi/"
)

$HostDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BatPath = Join-Path $HostDir "bluehost.bat"
$ManifestPath = Join-Path $env:TEMP "$HostName.json"

$manifest = @{
    name = $HostName
    description = "Native host for the Blue Background Toggler extension: launches GitHub Copilot CLI login."
    path = $BatPath
    type = "stdio"
    allowed_origins = $AllowedOrigins
} | ConvertTo-Json

Set-Content -Path $ManifestPath -Value $manifest -Encoding ASCII

$Key = "HKCU:\Software\Microsoft\Edge\NativeMessagingHosts\$HostName"
New-Item -Path $Key -Force | Out-Null
Set-ItemProperty -Path $Key -Name "(default)" -Value $ManifestPath

Write-Host "Installed $HostName."
Write-Host "Manifest: $ManifestPath"
Write-Host "Allowed origins: $($AllowedOrigins -join ', ')"
Write-Host "Remove with: Remove-Item -Recurse '$Key'"
