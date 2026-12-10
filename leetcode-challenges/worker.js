// Web Worker: führt den Benutzer-Code in Pyodide (WASM-Python) aus.
// Getrennt vom Haupt-Thread, damit Endlosschleifen per terminate() abgebrochen werden können.
// Alle Ereignisse werden an den Haupt-Thread gemeldet (für das Debug-Fenster).

var INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";

var LOAD_FAILED = null;
try {
  importScripts(INDEX_URL + "pyodide.js");
} catch (err) {
  LOAD_FAILED = "importScripts fehlgeschlagen (" + INDEX_URL + "pyodide.js): " + err;
}

var pyodidePromise = null;
var currentToken = null;

function ensurePyodide() {
  if (LOAD_FAILED) return Promise.reject(new Error(LOAD_FAILED));
  if (typeof loadPyodide === "undefined") {
    return Promise.reject(new Error("loadPyodide ist nach dem Laden von pyodide.js nicht definiert (Version/CDN prüfen)."));
  }
  if (!pyodidePromise) {
    var t0 = Date.now();
    pyodidePromise = loadPyodide({ indexURL: INDEX_URL }).then(function (py) {
      postMessage({ type: "ready", loadMs: Date.now() - t0, version: (py && py.version) || "unbekannt" });
      return py;
    });
  }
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
  var msg = e.data;
  if (msg.type === "init") {
    ensurePyodide().catch(function (err) {
      postMessage({ type: "loadError", error: String(err && err.message || err) });
    });
    return;
  }
  if (msg.type !== "run") return;

  currentToken = msg.token;
  ensurePyodide().then(function (py) {
    var collected = [];
    py.setStdout({ batched: function (s) {
      collected.push(s);
      postMessage({ type: "stdout", text: s, token: currentToken });
    } });
    py.setStderr({ batched: function (s) {
      collected.push(s);
      postMessage({ type: "stdout", text: s, token: currentToken });
    } });
    try {
      var src = buildSource(msg.code, msg.fnName, msg.testsJson);
      return py.runPythonAsync(src).then(function () {
        postMessage({ type: "result", stdout: collected.join("\n"), token: msg.token });
      });
    } catch (err) {
      postMessage({ type: "error", error: String((err && err.message) || err), stdout: collected.join("\n"), token: msg.token });
      return null;
    }
  }).catch(function (err) {
    postMessage({ type: "error", error: String((err && err.message) || err), token: msg.token });
  });
};
