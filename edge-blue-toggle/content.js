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

  // --- Mistral CLI login constants ---
  const MISTRAL_ORANGE = '#ff7000';
  const MISTRAL_CONSOLE_URL = 'https://console.mistral.ai/';
  const MISTRAL_KEY_STORAGE = 'mistralApiKey';

  // --- Copilot CLI login constants ---
  const GITHUB_GREEN = '#1a7f37';
  const GITHUB_DEVICE_URL = 'https://github.com/login/device';

  // Extension IDs the native host manifest whitelists in allowed_origins:
  // - the ID pinned by the "key" field in manifest.json (honoured by Chromium
  //   and most Edge builds),
  // - the path-derived ID a Windows Edge build assigns when it ignores the
  //   "key" field while loading the unpacked extension from the WSL share.
  const HOST_ALLOWED_IDS = [
    'bchpcdikgmnlaifojidcijhnflmhfgbd',
    'pcbilpejofplmlkmlokkncfefgmpilmi'
  ];

  // --- Stale content script detection ---
  // Reloading the unpacked extension in edge://extensions invalidates the
  // content script of every already-open tab. That orphaned script throws
  // "Extension context invalidated" on any chrome.runtime call. Detect it
  // and tell the user to refresh instead of showing the raw error.
  function contextInvalidated() {
    try {
      return !chrome.runtime || chrome.runtime.id === undefined;
    } catch (err) {
      return true;
    }
  }

  function invalidatedNotice() {
    return 'this page still runs the panel of the previous extension load. ' +
      'Refresh the page (F5) after reloading the extension, then try again.';
  }

  function invalidatedError(err) {
    return !!err && /invalidated/i.test(String(err));
  }

  // --- Shared style helpers ---
  function styleButton(el, background, colour) {
    Object.assign(el.style, {
      padding: '6px 12px',
      border: 'none',
      borderRadius: '6px',
      background: background,
      color: colour,
      font: 'inherit',
      cursor: 'pointer',
      whiteSpace: 'nowrap'
    });
  }

  function styleStatus(el) {
    Object.assign(el.style, { color: '#666666' });
  }

  // --- Build the UI panel ---
  const panel = document.createElement('div');
  Object.assign(panel.style, {
    position: 'fixed',
    bottom: '16px',
    right: '16px',
    zIndex: '2147483647',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    padding: '10px 14px',
    background: '#ffffff',
    color: '#111111',
    font: '14px/1.4 system-ui, sans-serif',
    border: '1px solid #cccccc',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.25)'
  });

  // Row 1: the original text and blue toggle.
  const row1 = document.createElement('div');
  Object.assign(row1.style, { display: 'flex', alignItems: 'center', gap: '10px' });

  const text = document.createElement('span');
  text.textContent = UI_TEXT;

  const button = document.createElement('button');
  styleButton(button, BLUE, '#ffffff');
  button.textContent = BUTTON_LABEL_ON;

  row1.append(text, button);

  // Row 2: Mistral CLI login.
  const row2 = document.createElement('div');
  Object.assign(row2.style, { display: 'flex', alignItems: 'center', gap: '10px' });

  const mistralButton = document.createElement('button');
  styleButton(mistralButton, MISTRAL_ORANGE, '#ffffff');
  mistralButton.textContent = 'Mistral CLI login';

  const mistralStatus = document.createElement('span');
  styleStatus(mistralStatus);
  mistralStatus.textContent = 'not signed in';

  row2.append(mistralButton, mistralStatus);

  // Collapsible Mistral login box.
  const loginBox = document.createElement('div');
  Object.assign(loginBox.style, {
    display: 'none',
    flexDirection: 'column',
    gap: '8px',
    padding: '10px',
    border: '1px solid #e8e8e8',
    borderRadius: '6px',
    background: '#fafafa'
  });

  const hint = document.createElement('span');
  hint.textContent =
    'mistral login opens your browser. Use the link below to sign in, or paste an API key (equivalent of mistral login --api-key -).';

  const keyRow = document.createElement('div');
  Object.assign(keyRow.style, { display: 'flex', gap: '8px' });

  const keyInput = document.createElement('input');
  Object.assign(keyInput.style, {
    flex: '1',
    minWidth: '160px',
    padding: '6px 8px',
    border: '1px solid #cccccc',
    borderRadius: '6px',
    font: 'inherit'
  });
  keyInput.type = 'password';
  keyInput.placeholder = 'Mistral API key';

  const signInButton = document.createElement('button');
  styleButton(signInButton, MISTRAL_ORANGE, '#ffffff');
  signInButton.textContent = 'Sign in';

  keyRow.append(keyInput, signInButton);

  const linkRow = document.createElement('div');
  Object.assign(linkRow.style, {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  });

  const consoleLink = document.createElement('a');
  Object.assign(consoleLink.style, {
    color: MISTRAL_ORANGE,
    font: 'inherit'
  });
  consoleLink.href = MISTRAL_CONSOLE_URL;
  consoleLink.target = '_blank';
  consoleLink.rel = 'noopener';
  consoleLink.textContent = 'Open console.mistral.ai sign-in';

  const logoutButton = document.createElement('button');
  Object.assign(logoutButton.style, {
    padding: '4px 10px',
    border: '1px solid #cccccc',
    borderRadius: '6px',
    background: '#ffffff',
    color: '#333333',
    font: 'inherit',
    cursor: 'pointer',
    whiteSpace: 'nowrap'
  });
  logoutButton.textContent = 'Logout';
  logoutButton.style.display = 'none';

  linkRow.append(consoleLink, logoutButton);

  loginBox.append(hint, keyRow, linkRow);

  // Row 3: GitHub Copilot CLI login (launches the real CLI via a native host).
  const row3 = document.createElement('div');
  Object.assign(row3.style, { display: 'flex', alignItems: 'center', gap: '10px' });

  const copilotButton = document.createElement('button');
  styleButton(copilotButton, GITHUB_GREEN, '#ffffff');
  copilotButton.textContent = 'Copilot CLI login';

  const copilotStatus = document.createElement('span');
  styleStatus(copilotStatus);
  copilotStatus.textContent = 'idle';

  row3.append(copilotButton, copilotStatus);

  // Copilot log box: shows the live output of "copilot login --device-code".
  const copilotBox = document.createElement('div');
  Object.assign(copilotBox.style, {
    display: 'none',
    flexDirection: 'column',
    gap: '8px',
    padding: '10px',
    border: '1px solid #e8e8e8',
    borderRadius: '6px',
    background: '#fafafa'
  });

  const copilotLinkRow = document.createElement('div');
  Object.assign(copilotLinkRow.style, { display: 'flex', alignItems: 'center', gap: '12px' });

  const deviceLink = document.createElement('a');
  Object.assign(deviceLink.style, {
    color: GITHUB_GREEN,
    font: 'inherit'
  });
  deviceLink.href = GITHUB_DEVICE_URL;
  deviceLink.target = '_blank';
  deviceLink.rel = 'noopener';
  deviceLink.textContent = 'Open github.com/login/device';

  copilotLinkRow.append(deviceLink);

  const copilotLog = document.createElement('pre');
  Object.assign(copilotLog.style, {
    margin: '0',
    maxHeight: '120px',
    overflow: 'auto',
    padding: '6px 8px',
    border: '1px solid #e8e8e8',
    borderRadius: '6px',
    background: '#ffffff',
    font: '12px/1.5 ui-monospace, monospace',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word'
  });
  copilotLog.textContent = '';

  copilotBox.append(copilotLinkRow, copilotLog);

  panel.append(row1, row2, loginBox, row3, copilotBox);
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

  // --- Mistral CLI login logic ---
  mistralButton.addEventListener('click', function () {
    loginBox.style.display = loginBox.style.display === 'none' ? 'flex' : 'none';
  });

  const storage = (function () {
    try {
      return chrome.storage && chrome.storage.local;
    } catch (err) {
      return null;
    }
  })();

  function setStatus(label, ok) {
    mistralStatus.textContent = label;
    mistralStatus.style.color = ok === true ? '#1a7f37' : ok === false ? '#a12622' : '#666666';
  }

  function setSignedIn(signedIn) {
    logoutButton.style.display = signedIn ? '' : 'none';
  }

  function verifyKey(apiKey, cb) {
    try {
      chrome.runtime.sendMessage({ type: 'mistral-verify-key', apiKey: apiKey }, function (res) {
        if (chrome.runtime.lastError) return cb(null);
        cb(res || null);
      });
    } catch (err) {
      cb(null);
    }
  }

  if (!storage || contextInvalidated()) {
    mistralButton.disabled = true;
    setStatus(contextInvalidated() ? 'page needs refresh' : 'storage unavailable', false);
  } else {
    signInButton.addEventListener('click', function () {
      const key = keyInput.value.trim();
      if (!key) {
        setStatus('enter an API key first', false);
        return;
      }
      signInButton.disabled = true;
      setStatus('checking key…', undefined);
      storage.set({ [MISTRAL_KEY_STORAGE]: key }, function () {
        verifyKey(key, function (res) {
          signInButton.disabled = false;
          if (res && res.ok) {
            keyInput.value = '';
            loginBox.style.display = 'none';
            setSignedIn(true);
            setStatus('signed in (API key valid)', true);
          } else if (res) {
            setStatus('invalid key (' + res.status + ')', false);
          } else {
            setStatus('could not reach the Mistral API', false);
          }
        });
      });
    });

    logoutButton.addEventListener('click', function () {
      storage.remove(MISTRAL_KEY_STORAGE, function () {
        setSignedIn(false);
        setStatus('not signed in', undefined);
      });
    });

    // Restore the previous session, if any.
    storage.get(MISTRAL_KEY_STORAGE, function (data) {
      const key = data && data[MISTRAL_KEY_STORAGE];
      if (!key) return;
      setSignedIn(true);
      setStatus('checking key…', undefined);
      verifyKey(key, function (res) {
        if (res && res.ok) {
          setStatus('signed in (API key valid)', true);
        } else if (res) {
          setStatus('stored key invalid', false);
        } else {
          setStatus('stored key, unreachable API', undefined);
        }
      });
    });
  }

  // --- GitHub Copilot CLI login logic (native messaging) ---
  function copilotLogLine(line) {
    copilotBox.style.display = 'flex';
    if (copilotLog.textContent) copilotLog.textContent += '\n';
    copilotLog.textContent += line;
    copilotLog.scrollTop = copilotLog.scrollHeight;
  }

  function setCopilotStatus(label, ok) {
    copilotStatus.textContent = label;
    copilotStatus.style.color = ok === true ? '#1a7f37' : ok === false ? '#a12622' : '#666666';
  }

  copilotButton.addEventListener('click', function () {
    copilotLog.textContent = '';
    copilotBox.style.display = 'flex';
    copilotLogLine('$ copilot login --device-code');

    // Log our own ID and the ones the host manifest accepts: they are the
    // first things to compare when Edge refuses the native host connection.
    const myId = chrome.runtime && chrome.runtime.id ? chrome.runtime.id : 'unknown';
    copilotLogLine('extension id: ' + myId);
    copilotLogLine('allowed by the host manifest: ' + HOST_ALLOWED_IDS.join(', '));

    if (contextInvalidated()) {
      setCopilotStatus('page needs refresh', false);
      copilotLogLine(invalidatedNotice());
      return;
    }

    copilotButton.disabled = true;
    setCopilotStatus('launching copilot login…', undefined);
    try {
      chrome.runtime.sendMessage({ type: 'copilot-login' }, function () {
        void chrome.runtime.lastError; // handled via copilot-msg stream
      });
    } catch (err) {
      copilotButton.disabled = false;
      if (invalidatedError(err)) {
        setCopilotStatus('page needs refresh', false);
        copilotLogLine(invalidatedNotice());
      } else {
        setCopilotStatus('extension error', false);
        copilotLogLine('extension error: ' + err);
      }
    }
  });

  chrome.runtime.onMessage.addListener(function (msg, _sender, _sendResponse) {
    if (!msg || msg.type !== 'copilot-msg') return;
    const d = msg.data || {};
    if (typeof d.output === 'string') {
      copilotLogLine(d.output);
      setCopilotStatus('running: ' + d.output.slice(0, 60), undefined);
    }
    if (typeof d.error === 'string') {
      if (/forbidden/i.test(d.error)) {
        copilotLogLine('error: ' + d.error);
        copilotLogLine('Edge found the host manifest, but this extension instance\'s ID is not in its allowed_origins.');
        copilotLogLine('fix: add the ID shown above to allowed_origins in the host manifest (or reinstall the host from native-host/), then try again.');
      } else if (/host disconnected/i.test(d.error) && !contextInvalidated()) {
        copilotLogLine('error: ' + d.error);
        copilotLogLine('the native host is not registered yet. run native-host/install-windows.ps1 (or install-macos-linux.sh) once, then try again.');
      } else {
        copilotLogLine('error: ' + d.error);
      }
      setCopilotStatus('failed', false);
      copilotButton.disabled = false;
    }
    if (d.done) {
      copilotLogLine('(process exited with code ' + d.code + ')');
      if (d.code === 0) {
        setCopilotStatus('copilot login finished', true);
      } else {
        setCopilotStatus('copilot login failed (exit ' + d.code + ')', false);
      }
      copilotButton.disabled = false;
    }
  });
})();
