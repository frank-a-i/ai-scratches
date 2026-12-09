# Blue Background Toggler (Microsoft Edge, Manifest V3)

A browser extension for Microsoft Edge (Chromium) that injects a small UI panel into every web page. The panel shows a text and one button. Each click toggles the page background colour to blue and back to the original colour.

## Files

- `manifest.json` - Manifest V3, registers the content script for all URLs.
- `content.js` - Injects the panel and handles the toggle logic.

## Installation in Edge

1. Save `manifest.json` and `content.js` in one folder.
2. Open Edge and go to `edge://extensions`.
3. Enable the toggle Developer mode.
4. Click Load unpacked and select the folder.
5. Open any website. The panel appears bottom right. Click the button to turn the background blue, click again to restore it.

## Loading local HTML files

For local files opened via `file://`, enable Allow access to file URLs in the extension details at `edge://extensions`, otherwise Edge blocks the content script.

## Notes

- The toggle is applied to the `html` and `body` elements with `!important`, so it overrides most page styles.
- Original inline background styles are saved before the first toggle and restored exactly on the second click.
- `UI_TEXT`, the button labels, and `BLUE` at the top of `content.js` are freely changeable.
