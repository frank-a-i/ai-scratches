# LeetCode Challenges

WebApp mit von AI generierten LeetCode-Style-Challenges. Löse jede Challenge im eingebauten Editor, ein echter Python-Interpreter (Pyodide/WASM) prüft die Lösung direkt im Browser. Kein Server, kein Build-Schritt.

## Funktionen

- 6 Challenges in drei Schwierigkeitsgraden (Leicht, Mittel, Schwer)
- Editor akzeptiert nur den Funktionsrumpf oder die komplette Funktion, beides wird erkannt
- "Prüfen": Tests laufen per Pyodide in einem Web Worker, mit Zeitlimit gegen Endlosschleifen
- Live-Ausgabe: jeder Teststart und jede `print`-Ausgabe erscheint sofort, auch bei hängenden Läufen sieht man den letzten Test
- "Lösung": zeigt die optimale Umsetzung mit Erklärung, Komplexität und Code
- Debug-Fenster (aufklappbar unter dem Editor): Zeitstempel-Log aller Ereignisse (Worker-Start, Pyodide-Ladedauer, Läufe mit Modus und Dauer, Fehler, Timeouts), Umgebungsinfos, kopierbar; öffnet sich automatisch bei Fehlern und Timeouts
- Gelöste Challenges und Codeentwürfe werden pro Browser über localStorage gespeichert

## Version

Aktuelle Version: **1.4.0**

- 1.4.0 – Verlauf-Reiter: Challenges bekommen ein `date`-Feld (YYYY-MM-DD), der Reiter "Verlauf" gruppiert sie nach Datum (neueste zuerst) mit Lösungsstatus und öffnet die Challenge per Klick; Detail-Ansicht zeigt das Datum als Chip
- 1.3.0 – Challenges liegen in `challenges.json` und werden von der App per fetch (cache-gebustet) geladen; die tägliche Scheduled-Task "Leetcode challenge selection" ergänzt dort neue Challenges direkt im Repo, ohne den App-Code anzufassen
- 1.2.0 – Modul-Worker statt klassischem Worker: Pyodide 314 unterstützt keine klassischen Web Worker mehr ("Classic web workers are not supported"); der Worker wird per `{ type: "module" }` gestartet und lädt pyodide.mjs per ESM-Import. Damit entfällt importScripts vollständig, was auch die beobachtete importScripts-Blockade umgeht
- 1.1.3 – fetch+eval-Fallback im Worker (umgeht Erweiterungen, die nur importScripts von Drittanbieter-Domains blockieren); CDN-Diagnose im Seitenkontext: bei Totalausfall testet die App per fetch jedes CDN und unterscheidet "nur Skripte blockiert" von "Domain komplett blockiert"
- 1.1.2 – Cache-Busting für den Worker: worker.js wird als `worker.js?v=<WORKER_REV>` geladen, damit Browser nach Updates nicht den alten Worker aus dem Cache benutzen (Strg+F5 erneuert Worker-Skripte nicht zuverlässig)
- 1.1.1 – CDN-Fallback-Kette: worker.js probiert nacheinander cdn.jsdelivr.net, fastly.jsdelivr.net, gcore.jsdelivr.net und pyodide-cdn2.trafficmanager.net; jeder Versuch wird live im Debug-Fenster protokolliert, bei Totalausfall erscheint eine klare Fehlermeldung mit Ursachenhinweis (Adblocker/DNS-Filter blockieren die CDN-Domain)
- 1.1.0 – Debug-Fenster mit Ereignis-Log; Live-Ausgabe pro Teststart; Timeout-Meldung nennt den hängenden Test und das tatsächliche Zeitlimit; Race-Behandlung: laufende Timer werden verworfen statt den Worker zu killen, veraltete Ergebnisse werden ignoriert; Fehler beim Worker-Start und CDN-Ausfall werden sichtbar
- 1.0.0 – Initiale Version: 6 Challenges, Pyodide-Testlauf im Worker, Lösungsaufdeckung

Die Version steht in `index.html` in der Konstante `APP_VERSION` und wird im Header und Footer angezeigt.

## Lokal testen

`index.html` im Browser öffnen. Wichtig: über einen HTTP-Server laufen lassen (`python -m http.server`), nicht per file://, weil Web Worker und fetch von file:// von Browsern blockiert werden. Pyodide wird per CDN geladen, also ist Internet nötig. Alternativ über GitHub Pages: <https://frank-a-i.github.io/ai-scratches/leetcode-challenges/>

## Challenge hinzufügen

Die Challenges liegen in `challenges.json` (reines JSON, ein Array). Einen Eintrag ergänzen:

```json
{
  "id": "slug",
  "title": "Titel",
  "icon": "🎯",
  "date": "2026-12-10",
  "diff": "Leicht",
  "tags": ["Array"],
  "fn": "funktionsname",
  "params": "nums, target",
  "sig": "def f(nums: list[int]) -> int",
  "desc": "Aufgabenstellung (HTML erlaubt)",
  "examples": ["f([1, 2]) -> 3"],
  "starter": "def f(nums):\n    pass\n",
  "tests": [
    { "input": [[1, 2]], "expected": 3 }
  ],
  "sol": {
    "approach": "Beschreibung der optimalen Umsetzung",
    "complexity": "Zeit O(n) · Platz O(1)",
    "code": "def f(nums):\n    return sum(nums)\n"
  }
}
```

Regeln:

- `input` = Liste der Funktionsargumente, `expected` = erwarteter Rückgabewert. Beides muss JSON-kompatibel sein (Listen, Zahlen, Strings, true/false, null), damit der Worker es an Python übergeben kann.
- `id` muss eindeutig sein (wird für localStorage verwendet); `fn` ist der Name der Funktion, die geprüft wird; `params` die Parameterliste für den Rumpf-Modus.
- `date` im Format YYYY-MM-DD (Tag der Veröffentlichung); die App gruppiert danach den Verlauf. Das Format wird beim Laden validiert.
- Mindestens 4 Tests pro Challenge, inklusive Grenzfälle.
- Ungültiges JSON blockiert das Laden aller Challenges; die App zeigt dann eine Fehlermeldung mit Ursache.

Die tägliche Scheduled-Task "Leetcode challenge selection" (jeden Tag 19:00) ergänzt ihre Aufgaben zusätzlich hier: Sie liest `challenges.json`, hängt die neuen Challenges an, prüft die JSON-Gültigkeit und pusht auf `main`. GitHub Pages deployt danach automatisch neu; die App lädt die Datei bei jedem Seitenaufruf frisch (cache-gebustet).


## Technik

- `worker.js` lädt Pyodide über eine Fallback-Kette von CDN-Spiegeln und führt den Benutzer-Code plus Test-Harness aus; ein einzelner blockierter CDN (z. B. durch Adblocker) reicht nicht mehr aus, um die App lahmzulegen
- Der Testlauf passiert im Worker; bei Timeout wird der Worker terminiert und neu gestartet, statt den Tab einzufrieren
- Vor jedem Testfall druckt der Harness eine `__CHALLENGE_TEST__`-Marker-Zeile; das Frontend zeigt sie als Live-Fortschritt und weiß bei einem Timeout, welcher Test gehangen hat
- Ergebnisse kommen als JSON über `postMessage` zurück, Pyodide-Stdout wird live durchgereicht
- Das Debug-Fenster loggt alle Ereignisse mit Zeitstempel; per "Alles kopieren" landen Umgebungsinfos und Log im Clipboard (z. B. für ein Bug-Report)
