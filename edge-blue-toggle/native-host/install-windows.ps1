# Installs the native messaging host for the Blue Background Toggler extension.
# Run once in PowerShell from the native-host folder:
#   powershell -ExecutionPolicy Bypass -File .\install-windows.ps1
# Requirements: Edge, Python 3 on PATH ("python"), the "copilot" CLI on PATH.

$ErrorActionPreference = "Stop"
$HostName = "com.frankaibluetoggle.bluehost"
$ExtensionId = "bchpcdikgmnlaifojidcijhnflmhfgbd"

$HostDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BatPath = Join-Path $HostDir "bluehost.bat"
$ManifestPath = Join-Path $env:TEMP "$HostName.json"

$manifest = @{
    name = $HostName
    description = "Native host for the Blue Background Toggler extension: launches GitHub Copilot CLI login."
    path = $BatPath
    type = "stdio"
    allowed_origins = @("chrome-extension://$ExtensionId/")
} | ConvertTo-Json

Set-Content -Path $ManifestPath -Value $manifest -Encoding ASCII

$Key = "HKCU:\Software\Microsoft\Edge\NativeMessagingHosts\$HostName"
New-Item -Path $Key -Force | Out-Null
Set-ItemProperty -Path $Key -Name "(default)" -Value $ManifestPath

Write-Host "Installed $HostName."
Write-Host "Manifest: $ManifestPath"
Write-Host "Allowed origin: chrome-extension://$ExtensionId/"
Write-Host "Remove with: Remove-Item -Recurse '$Key'"
