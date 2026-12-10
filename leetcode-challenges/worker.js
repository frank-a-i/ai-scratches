// Web Worker: führt den Benutzer-Code in Pyodide (WASM-Python) aus.
// Getrennt vom Haupt-Thread, damit Endlosschleifen per terminate() abgebrochen werden können.

importScripts("https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.js");

var INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";

var pyodidePromise = null;

function ensurePyodide() {
  if (!pyodidePromise) {
    pyodidePromise = loadPyodide({ indexURL: INDEX_URL }).then(function (py) {
      postMessage({ type: "ready" });
      return py;
    });
  }
  return pyodidePromise;
}

// Baut den vollständigen Python-Quelltext: Benutzer-Code + Test-Harness.
// Der Harness ruft die Zielfunktion für jeden Testfall auf und druckt das
// Ergebnis als JSON hinter einem Marker in stdout.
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
    "for _t in _tests:\n" +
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
      postMessage({ type: "loadError", error: String(err) });
    });
    return;
  }
  if (msg.type !== "run") return;

  ensurePyodide().then(function (py) {
    var chunks = [];
    py.setStdout({ batched: function (s) { chunks.push(s); } });
    py.setStderr({ batched: function (s) { chunks.push(s); } });
    try {
      var src = buildSource(msg.code, msg.fnName, msg.testsJson);
      return py.runPythonAsync(src).then(function () {
        postMessage({ type: "result", stdout: chunks.join("\n"), token: msg.token });
      });
    } catch (err) {
      postMessage({ type: "error", error: String((err && err.message) || err), stdout: chunks.join("\n"), token: msg.token });
      return null;
    }
  }).catch(function (err) {
    postMessage({ type: "error", error: String((err && err.message) || err), token: msg.token });
  });
};
