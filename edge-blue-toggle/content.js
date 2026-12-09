(function () {
  'use strict';

  // Guard against double injection.
  if (window.__blueToggleInjected) return;
  window.__blueToggleInjected = true;

  // --- Arbitrary text and colour, change these freely ---
  const UI_TEXT = 'Blueify says: this page can be blue.';
  const BUTTON_LABEL_ON = 'Make background blue';
  const BUTTON_LABEL_OFF = 'Restore background';
  const BLUE = '#1e90ff'; // dodger blue

  // --- Build the UI panel ---
  const panel = document.createElement('div');
  Object.assign(panel.style, {
    position: 'fixed',
    bottom: '16px',
    right: '16px',
    zIndex: '2147483647',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 14px',
    background: '#ffffff',
    color: '#111111',
    font: '14px/1.4 system-ui, sans-serif',
    border: '1px solid #cccccc',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.25)'
  });

  const text = document.createElement('span');
  text.textContent = UI_TEXT;

  const button = document.createElement('button');
  Object.assign(button.style, {
    padding: '6px 12px',
    border: 'none',
    borderRadius: '6px',
    background: '#1e90ff',
    color: '#ffffff',
    font: 'inherit',
    cursor: 'pointer'
  });
  button.textContent = BUTTON_LABEL_ON;

  panel.append(text, button);
  document.documentElement.appendChild(panel);

  // --- Toggle logic ---
  let isBlue = false;
  let saved = null;

  button.addEventListener('click', function () {
    const html = document.documentElement;
    const body = document.body;

    if (!isBlue) {
      // Remember the original inline background styles so we can restore them.
      saved = {
        htmlBg: html.style.backgroundColor,
        bodyBg: body ? body.style.backgroundColor : ''
      };
      html.style.setProperty('background-color', BLUE, 'important');
      if (body) body.style.setProperty('background-color', BLUE, 'important');
      isBlue = true;
      button.textContent = BUTTON_LABEL_OFF;
    } else {
      html.style.backgroundColor = saved.htmlBg;
      if (body) body.style.backgroundColor = saved.bodyBg;
      isBlue = false;
      button.textContent = BUTTON_LABEL_ON;
    }
  });
})();
