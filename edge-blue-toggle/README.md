# Blue Background Toggler + ShieldMate UI Demo (Microsoft Edge, Manifest V3)

A browser extension for Microsoft Edge (Chromium) with two faces:

1. Blueify panel: injected into every web page, bottom right. A text and one button toggle the page background colour between the original and Dodger blue. Includes a Mistral CLI login option.
2. ShieldMate dashboard: the toolbar popup (also usable as side panel or full page) demonstrates the visual limits of an extension UI with hand-rolled SVG charts, tabs, live logs, form controls, and a settings dialog.

## Files

- `manifest.json` - Manifest V3: content script for all URLs, background service worker, storage and sidePanel permissions, host permission for `api.mistral.ai`, popup and side panel pointing to `popup.html`.
- `content.js` - Injects the Blueify panel and handles the colour toggle and login logic.
- `background.js` - Service worker that validates the stored Mistral API key against `https://api.mistral.ai/v1/models`.
- `popup.html`, `popup.css`, `popup.js` - The ShieldMate dashboard: live streaming area chart, bar+line combo, latency overlay, donut, radial bars, radar, scatter, request inspector, filterable logs, rules with switches and inputs, modal settings, light/dark theme. No external libraries: Manifest V3 CSP forbids them, so all charts are hand-rolled SVG.
- `index.html` - Landing page describing the extension.

## Installation in Edge

1. Save the whole `edge-blue-toggle` folder (all files together) or `git pull`.
2. Open Edge and go to `edge://extensions`.
3. Enable the toggle Developer mode.
4. Click Load unpacked and select the folder.
5. The Blueify panel appears bottom right on any website. Click the toolbar icon for the ShieldMate dashboard popup; right-click the icon > Open side panel for the wider layout.

For local files opened via `file://`, enable Allow access to file URLs in the extension details, otherwise Edge blocks the content script.

## What the dashboard demonstrates about extension UI limits

- Visual capability is identical to a normal web page: anything HTML/CSS/SVG can render, an extension can render.
- Popup viewport is capped (800x600 in Chrome, similar in Edge); everything must compress into it.
- Manifest V3 CSP forbids inline scripts and remote libraries, so the charts are hand-rolled SVG in `popup.js`.
- Store review policies apply on top but do not restrict visuals.

## Mistral CLI login option

A browser extension cannot run the `mistral` binary, so the panel replicates the two login paths of the Mistral CLI:

- Browser sign-in: `mistral login` opens your browser to sign in. The panel's link opens `https://console.mistral.ai/`, the same sign-in location in the browser.
- API key sign-in: paste an API key into the panel, equivalent to `mistral login --api-key -`. The key is stored in the extension's `chrome.storage.local` and validated against the Mistral API by the background service worker (content scripts cannot call `api.mistral.ai` directly because of page CORS rules).

The status text next to the button shows whether a stored key is valid. Logout removes the key. The stored key is only known to this extension: it does not sign in the CLI on your machine and is not written to the CLI config directory. Don't commit credentials.

## Notes

- The toggle is applied to the `html` and `body` elements with `!important`, so it overrides most page styles.
- Original inline background styles are saved before the first toggle and restored exactly on the second click.
- `UI_TEXT`, the button labels, and `BLUE` at the top of `content.js` are freely changeable.
- The popup adapts: 380px popup width, wider in the side panel, full width when `popup.html` is opened as a tab.
