// Web Worker: führt den Benutzer-Code in Pyodide (WASM-Python) aus.
// Getrennt vom Haupt-Thread, damit Endlosschleifen per terminate() abgebrochen werden können.
// Alle Ereignisse werden an den Haupt-Thread gemeldet (für das Debug-Fenster).

// CDN-Spiegel, die die volle Pyodide-Distribution ausliefern. Bei Netzwerk-,
// Adblocker- oder DNS-Blockaden wird der nächste Spiegel probiert.
// Hinweis: unpkg und die npm-Route führen die Full-Distribution nicht.
var CDN_URLS = [
  "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/",
  "https://fastly.jsdelivr.net/pyodide/v314.0.8/full/",
  "https://gcore.jsdelivr.net/pyodide/v314.0.8/full/",
  "https://pyodide-cdn2.trafficmanager.net/pyodide/v314.0.8/full/"
];

var pyodidePromise = null;
var loadedIndexURL = null;
var currentToken = null;

function post(obj) { postMessage(obj); }

function hostOf(url) {
  return url.replace(/^https?:\/\//, "").split("/")[0];
}

// Ladevariante 1: klassisch per importScripts (kann durch Erweiterungen
// blockiert werden, die Skripte von Drittanbieter-Domains unterbinden).
function loadViaImportScripts(url) {
  importScripts(url + "pyodide.js");
}

// Ladevariante 2: per fetch + eval im globalen Worker-Scope. Umgeht
// Blockaden, die nur das Nachladen von Skript-URLs verhindern.
async function loadViaFetchEval(url) {
  var resp = await fetch(url + "pyodide.js", { mode: "cors" });
  if (!resp.ok) throw new Error("HTTP " + resp.status);
  var text = await resp.text();
  if (text.indexOf("loadPyodide") === -1) throw new Error("Antwort enthaelt kein loadPyodide");
  (0, eval)(text);
  if (typeof loadPyodide === "undefined") throw new Error("loadPyodide nach eval nicht definiert");
}

function tryLoad() {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = (async function () {
    var errors = [];
    for (var i = 0; i < CDN_URLS.length; i++) {
      var url = CDN_URLS[i];
      post({ type: "status", text: "Lade Python (CDN " + (i + 1) + "/" + CDN_URLS.length + "): " + hostOf(url) });
      try {
        try {
          loadViaImportScripts(url);
        } catch (errImport) {
          errors.push(hostOf(url) + ": importScripts: " + ((errImport && errImport.message) || errImport));
          // Zweiter Versuch: fetch + eval (umgeht reine Skript-Lade-Blockaden)
          try {
            await loadViaFetchEval(url);
            post({ type: "status", text: hostOf(url) + " via fetch+eval geladen (importScripts blockiert)" });
          } catch (errFetch) {
            errors.push(hostOf(url) + ": fetch+eval: " + ((errFetch && errFetch.message) || errFetch));
            continue;
          }
        }
        if (typeof loadPyodide === "undefined") {
          errors.push(hostOf(url) + ": loadPyodide nach dem Laden nicht definiert");
          continue;
        }
        var t0 = Date.now();
        try {
          var py = await loadPyodide({ indexURL: url });
          loadedIndexURL = url;
          post({ type: "ready", loadMs: Date.now() - t0, version: (py && py.version) || "unbekannt", indexURL: url });
          return py;
        } catch (err) {
          errors.push(hostOf(url) + ": loadPyodide fehlgeschlagen: " + ((err && err.message) || err));
        }
      } catch (outer) {
        errors.push(hostOf(url) + ": " + ((outer && outer.message) || outer));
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
  var msg = e.data;
  if (msg.type === "init") {
    tryLoad().catch(function (err) {
      post({ type: "loadError", error: String((err && err.message) || err) });
    });
    return;
  }
  if (msg.type !== "run") return;

  currentToken = msg.token;
  tryLoad().then(function (py) {
    var collected = [];
    py.setStdout({ batched: function (s) {
      collected.push(s);
      post({ type: "stdout", text: s, token: currentToken });
    } });
    py.setStderr({ batched: function (s) {
      collected.push(s);
      post({ type: "stdout", text: s, token: currentToken });
    } });
    try {
      var src = buildSource(msg.code, msg.fnName, msg.testsJson);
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
