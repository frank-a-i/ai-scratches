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
  Object.assign(button.style, {
    padding: '6px 12px',
    border: 'none',
    borderRadius: '6px',
    background: BLUE,
    color: '#ffffff',
    font: 'inherit',
    cursor: 'pointer',
    whiteSpace: 'nowrap'
  });
  button.textContent = BUTTON_LABEL_ON;

  row1.append(text, button);

  // Row 2: Mistral CLI login.
  const row2 = document.createElement('div');
  Object.assign(row2.style, {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  });

  const mistralButton = document.createElement('button');
  Object.assign(mistralButton.style, {
    padding: '6px 12px',
    border: 'none',
    borderRadius: '6px',
    background: MISTRAL_ORANGE,
    color: '#ffffff',
    font: 'inherit',
    cursor: 'pointer',
    whiteSpace: 'nowrap'
  });
  mistralButton.textContent = 'Mistral CLI login';

  const mistralStatus = document.createElement('span');
  Object.assign(mistralStatus.style, {
    color: '#666666'
  });
  mistralStatus.textContent = 'not signed in';

  row2.append(mistralButton, mistralStatus);

  // Collapsible login box.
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
  Object.assign(signInButton.style, {
    padding: '6px 12px',
    border: 'none',
    borderRadius: '6px',
    background: MISTRAL_ORANGE,
    color: '#ffffff',
    font: 'inherit',
    cursor: 'pointer',
    whiteSpace: 'nowrap'
  });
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

  panel.append(row1, row2, loginBox);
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

  const storage = chrome.storage && chrome.storage.local;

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

  if (!storage) {
    mistralButton.disabled = true;
    setStatus('storage unavailable', false);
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
})();
