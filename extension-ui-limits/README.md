# extension-ui-limits

A Microsoft Edge / Chrome extension (Manifest V3) that demonstrates the visual limits of a browser extension UI. It renders a full simulated "ShieldMate" dashboard with charts, tabs, live logs, dialogs, and form controls, entirely inside the popup, side panel, or a full options page.

## What it demonstrates

- Hand-rolled SVG charts (no external libraries, MV3 CSP forbids them): streaming area chart, bar+line combo, area overlay, donut, radial bars, radar, scatter
- Live data streams updating every 1.2s, with pause control
- Tabbed navigation, animated log feed with filters, request inspector with latency bars
- Toggle switches, slider, select, text input with validation, modal settings dialog
- Light/dark theme toggle
- Same page usable as popup (380px), side panel, or full page (width adapts automatically)

## Real limits of extension UIs

- Visual capability is identical to a normal web page: anything HTML/CSS/SVG can render, an extension can render.
- Popup viewport is capped (800x600 in Chrome, similar in Edge); everything must compress into it.
- Manifest V3 CSP forbids inline scripts and remote libraries, so charts are hand-rolled SVG in `popup.js`.
- Store review policies apply on top, but do not restrict visuals.

## Install (local)

1. Open `edge://extensions` (or `chrome://extensions`).
2. Enable "Developer mode".
3. Click "Load unpacked" and select this folder.
4. Click the ShieldMate toolbar icon for the popup, or right-click > "Open side panel" for the wider layout. Opening `popup.html` in a tab gives the full-page view.

## Files

- `manifest.json` - Manifest V3 config
- `popup.html` - UI structure
- `popup.css` - Theming and layout
- `popup.js` - Rendering, live data, SVG chart engine
- `README.md` - This file
