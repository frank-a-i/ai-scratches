# Blue Background Toggler (Microsoft Edge, Manifest V3)

A browser extension for Microsoft Edge (Chromium) that injects a small UI panel into every web page. The panel shows a text and one button. Each click toggles the page background colour to blue and back to the original colour. The panel also offers a Mistral CLI login option.

## Files

- `manifest.json` - Manifest V3, registers the content script for all URLs, the background service worker, the `storage` permission, and host permission for `api.mistral.ai`.
- `content.js` - Injects the panel and handles the toggle and login logic.
- `background.js` - Service worker that validates the stored Mistral API key against `https://api.mistral.ai/v1/models`.

## Installation in Edge

1. Save `manifest.json`, `content.js`, and `background.js` in one folder.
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

## Notes

- The toggle is applied to the `html` and `body` elements with `!important`, so it overrides most page styles.
- Original inline background styles are saved before the first toggle and restored exactly on the second click.
- `UI_TEXT`, the button labels, and `BLUE` at the top of `content.js` are freely changeable.
- The API key is stored locally in the browser only and never leaves the machine except as an Authorization header to `api.mistral.ai`.
