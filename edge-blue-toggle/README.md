# Blue Background Toggler (Microsoft Edge, Manifest V3)

A browser extension for Microsoft Edge (Chromium) that injects a small UI panel into every web page. The panel shows a text and a button that toggles the page background colour to blue and back. It also offers a Mistral CLI login option and a GitHub Copilot CLI login option.

## Files

- `manifest.json` - Manifest V3, registers the content script, the background service worker, the `storage` and `nativeMessaging` permissions, and host permission for `api.mistral.ai`. The `key` field pins the extension ID to `bchpcdikgmnlaifojidcijhnflmhfgbd`, which the native host manifest whitelists.
- `content.js` - Injects the panel and handles the toggle and the login UIs.
- `background.js` - Service worker: validates the stored Mistral API key and bridges the panel to the native messaging host.
- `native-host/bluehost.py` - Native messaging host that launches the real Copilot CLI login.
- `native-host/bluehost.bat` - Windows wrapper for the host.
- `native-host/install-windows.ps1` - One-time host installer for Windows (Edge registry).
- `native-host/install-macos-linux.sh` - One-time host installer for macOS/Linux (Edge config dir).

## Installation in Edge

1. Save the whole `edge-blue-toggle` folder (including `native-host/`).
2. Open Edge and go to `edge://extensions`.
3. Enable the toggle Developer mode.
4. Click Load unpacked and select the folder.
5. Open any website. The panel appears bottom right. Click the button to turn the background blue, click again to restore it.

## Loading local HTML files

For local files opened via `file://`, enable Allow access to file URLs in the extension details at `edge://extensions`, otherwise Edge blocks the content script.

## Mistral CLI login option

A browser extension cannot run the `mistral` binary, so the panel replicates the two login paths of the Mistral CLI:

- Browser sign-in: `mistral login` opens your browser to sign in. The panel's link opens `https://console.mistral.ai/`, the same sign-in location in the browser.
- API key sign-in: paste an API key into the panel, equivalent to `mistral login --api-key -`. The key is stored in the extension's `chrome.storage.local` and validated against the Mistral API by the background service worker (content scripts cannot call `api.mistral.ai` directly because of page CORS rules).

The status text next to the button shows whether a stored key is valid. Logout removes the key. The stored key is only known to this extension: it does not sign in the CLI on your machine and is not written to the CLI config directory. Don't commit credentials.

## GitHub Copilot CLI login option

Browsers deliberately give extensions no way to start local programs, so the panel uses Edge's native messaging to do it properly: the button really launches the command-line tool, it does not paste or store a key.

- Clicking "Copilot CLI login" starts the native host, which runs `copilot login --device-code` on your machine.
- The CLI's live output (device code, "Waiting for authorization...") is streamed into the panel, with a link to `https://github.com/login/device` where you enter the code.
- The CLI itself stores the OAuth token in your OS keychain (service name `copilot-cli`), exactly as if you had run the command in a terminal.

The device-code flow is forced because its output is plain text the panel can display; run `copilot login` in a terminal instead if you prefer the browser flow.

### One-time host install (required)

Native messaging hosts must be registered with the OS before Edge will start them:

- Windows: run `powershell -ExecutionPolicy Bypass -File .\native-host\install-windows.ps1` once.
- macOS/Linux: run `./native-host/install-macos-linux.sh` once.

Requirements: Python 3 on PATH and the `copilot` CLI on PATH (install Copilot CLI first, see GitHub's Copilot CLI docs). Until the host is installed, the button reports "host disconnected" in the panel log.

If the repo lives on the WSL share (`\\wsl.localhost\...`), copy `native-host/` to a Windows folder (for example `%LOCALAPPDATA%\BlueToggleHost`) and run the installer from there, so the host does not depend on WSL running. The installer derives all paths from its own location.

An extension instance loaded while `manifest.json` still had an invalid `key` keeps a different ID forever: remove the extension at `edge://extensions` and load it unpacked again from an up-to-date copy. The correct ID is `bchpcdikgmnlaifojidcijhnflmhfgbd`.

## Troubleshooting

- "Extension context invalidated" in the panel log: the tab still runs the panel of the previous extension load. Refresh the page (F5) after reloading the extension.
- "host disconnected: Access to the specified native messaging host is forbidden": Edge found the host manifest, but this extension instance's ID is not in its `allowed_origins`. The panel logs its own ID and the expected one on every click; compare them, then remove and re-load the extension from an up-to-date repo copy until they match.
- "host disconnected" without "forbidden": the host is not registered. Run the installer for your OS once and retry.
- "(process exited with code 127)" or "'copilot' is not recognized": the Copilot CLI is not on PATH of the user running Edge.
- The installer is blocked by the PowerShell execution policy: run it as `powershell -ExecutionPolicy Bypass -File .\install-windows.ps1`, which bypasses only for that process.

## Security notes

- The native host runs exactly one fixed command (`copilot login --device-code`) and passes nothing from the web into the shell. It reads a length-prefixed JSON message and ignores anything else.
- The host manifest whitelists only this extension's ID, so no other extension or website can reach it.
- Uninstall the host by deleting the registry key (Windows) or the manifest JSON (macOS/Linux) as printed by the installers.
- The Mistral API key is stored locally in the browser only and never leaves the machine except as an Authorization header to `api.mistral.ai`.

## Notes

- The toggle is applied to the `html` and `body` elements with `!important`, so it overrides most page styles.
- Original inline background styles are saved before the first toggle and restored exactly on the second click.
- `UI_TEXT`, the button labels, and `BLUE` at the top of `content.js` are freely changeable.
