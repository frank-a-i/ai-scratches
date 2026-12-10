// Web Worker (Modul-Worker): führt den Benutzer-Code in Pyodide (WASM-Python) aus.
// Wichtig: Pyodide 314 unterstützt KEINE klassischen Web Worker mehr
// ("Classic web workers are not supported"), deshalb wird dieser Worker als
// { type: "module" } gestartet und Pyodide per ESM-Import (pyodide.mjs) geladen.
// Modul-Worker laden Abhängigkeiten per CORS-Import statt importScripts und
// umgehen damit zusätzlich Erweiterungen, die importScripts blockieren.
// Alle Ereignisse werden an den Haupt-Thread gemeldet (für das Debug-Fenster).

// CDN-Spiegel, die die volle Pyodide-Distribution ausliefern.
// Hinweis: unpkg und die npm-Route führen die Full-Distribution nicht.
const CDN_URLS = [
  "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/",
  "https://fastly.jsdelivr.net/pyodide/v314.0.8/full/",
  "https://gcore.jsdelivr.net/pyodide/v314.0.8/full/",
  "https://pyodide-cdn2.trafficmanager.net/pyodide/v314.0.8/full/"
];

let pyodidePromise = null;
let loadedIndexURL = null;
let currentToken = null;

function post(obj) { postMessage(obj); }

function hostOf(url) {
  return url.replace(/^https?:\/\//, "").split("/")[0];
}

async function tryLoad() {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = (async () => {
    const errors = [];
    for (let i = 0; i < CDN_URLS.length; i++) {
      const url = CDN_URLS[i];
      post({ type: "status", text: "Lade Python (CDN " + (i + 1) + "/" + CDN_URLS.length + "): " + hostOf(url) });
      try {
        const mod = await import(url + "pyodide.mjs");
        if (typeof mod.loadPyodide !== "function") {
          throw new Error("pyodide.mjs exportiert kein loadPyodide");
        }
        const t0 = Date.now();
        const py = await mod.loadPyodide({ indexURL: url });
        loadedIndexURL = url;
        post({ type: "ready", loadMs: Date.now() - t0, version: (py && py.version) || "unbekannt", indexURL: url });
        return py;
      } catch (err) {
        errors.push(hostOf(url) + ": " + ((err && err.message) || err));
      }
    }
    pyodidePromise = null;
    throw new Error("Kein CDN erreichbar. Versucht:\n" + errors.join("\n"));
  })();
  return pyodidePromise;
}

// Baut den vollständigen Python-Quelltext: Benutzer-Code + Test-Harness.
// Vor jedem Testfall wird eine Marker-Zeile gedruckt, damit das Debug-Fenster
// sichtbar macht, welcher Test gerade läuft (und welcher bei Timeout hängt).
function buildSource(code, fnName, testsJson) {
  return code + "\n\n" +
    "import json\n" +
    "def _r(x):\n" +
    "    try:\n" +
    "        return json.dumps(x, sort_keys=True, default=str)\n" +
    "    except Exception:\n" +
    "        return repr(x)\n" +
    "_tests = json.loads(r'''" + testsJson + "''')\n" +
    "_results = []\n" +
    "for _idx, _t in enumerate(_tests):\n" +
    "    print('__CHALLENGE_TEST__' + json.dumps({'i': _idx, 'args': _t['input']}))\n" +
    "    try:\n" +
    "        _got = " + fnName + "(*_t['input'])\n" +
    "        _ok = _r(_got) == _r(_t['expected'])\n" +
    "        _results.append({'ok': _ok, 'input': _t['input'], 'expected': _t['expected'], 'got': _got})\n" +
    "    except Exception as _e:\n" +
    "        _results.append({'ok': False, 'input': _t['input'], 'expected': _t['expected'], 'error': type(_e).__name__ + ': ' + str(_e)})\n" +
    "print('__CHALLENGE_RESULT__' + json.dumps({'results': _results}, default=str))\n";
}

onmessage = function (e) {
  const msg = e.data;
  if (msg.type === "init") {
    tryLoad().catch(function (err) {
      post({ type: "loadError", error: String((err && err.message) || err) });
    });
    return;
  }
  if (msg.type !== "run") return;

  currentToken = msg.token;
  tryLoad().then(function (py) {
    const collected = [];
    py.setStdout({ batched: function (s) {
      collected.push(s);
      post({ type: "stdout", text: s, token: currentToken });
    } });
    py.setStderr({ batched: function (s) {
      collected.push(s);
      post({ type: "stdout", text: s, token: currentToken });
    } });
    try {
      const src = buildSource(msg.code, msg.fnName, msg.testsJson);
      return py.runPythonAsync(src).then(function () {
        post({ type: "result", stdout: collected.join("\n"), token: msg.token });
      });
    } catch (err) {
      post({ type: "error", error: String((err && err.message) || err), stdout: collected.join("\n"), token: msg.token });
      return null;
    }
  }).catch(function (err) {
    post({ type: "error", error: String((err && err.message) || err), token: msg.token });
  });
};
