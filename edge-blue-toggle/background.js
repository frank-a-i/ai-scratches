// Service worker: validates a stored Mistral API key against the Mistral API.
// Kept out of content.js because cross-origin fetches from content scripts
// are subject to the page's CORS rules; the background worker is not.

chrome.runtime.onMessage.addListener(function (msg, _sender, sendResponse) {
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
