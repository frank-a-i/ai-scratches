// Service worker.
// 1. Validates a stored Mistral API key against the Mistral API (kept out of
//    content.js because cross-origin fetches from content scripts are subject
//    to the page's CORS rules).
// 2. Bridges the panel to the native messaging host that launches the real
//    GitHub Copilot CLI login ("copilot login --device-code").

var NATIVE_HOST_NAME = 'com.frankaibluetoggle.bluehost';
var nativePort = null;

function forwardToTab(tabId, payload) {
  if (tabId == null) return;
  chrome.tabs.sendMessage(tabId, payload, function () {
    void chrome.runtime.lastError; // tab may be gone; ignore
  });
}

function stopNativePort(tabId, reason) {
  if (nativePort) {
    try { nativePort.disconnect(); } catch (e) { /* already gone */ }
    nativePort = null;
  }
  if (reason) forwardToTab(tabId, { type: 'copilot-msg', data: { error: reason } });
}

chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  // --- Copilot CLI login via native messaging host ---
  if (msg && msg.type === 'copilot-login') {
    var tabId = sender && sender.tab && sender.tab.id;

    // Only one login process at a time.
    stopNativePort(null, null);

    var port;
    try {
      port = chrome.runtime.connectNative(NATIVE_HOST_NAME);
    } catch (e) {
      forwardToTab(tabId, {
        type: 'copilot-msg',
        data: { error: 'native host not available: ' + e }
      });
      return;
    }
    nativePort = port;

    port.onMessage.addListener(function (m) {
      forwardToTab(tabId, { type: 'copilot-msg', data: m });
    });

    port.onDisconnect.addListener(function () {
      if (nativePort !== port) return; // a stale port; a newer login took over
      var err = chrome.runtime.lastError ? chrome.runtime.lastError.message : '';
      nativePort = null;
      if (err) {
        forwardToTab(tabId, { type: 'copilot-msg', data: { error: 'host disconnected: ' + err } });
      } else {
        forwardToTab(tabId, { type: 'copilot-msg', data: { error: 'host disconnected (is com.frankaibluetoggle.bluehost installed?)' } });
      }
    });

    port.postMessage({ command: 'copilot-login' });
    return; // no sendResponse needed; updates stream back via tabs.sendMessage
  }

  // --- Mistral API key check ---
  if (!msg || msg.type !== 'mistral-verify-key') return;

  fetch('https://api.mistral.ai/v1/models', {
    headers: { Authorization: 'Bearer ' + msg.apiKey }
  })
    .then(function (res) {
      sendResponse({ ok: res.ok, status: res.status });
    })
    .catch(function (err) {
      sendResponse({ ok: false, status: 0, error: String(err) });
    });

  return true; // keep the message channel open for the async sendResponse
});
