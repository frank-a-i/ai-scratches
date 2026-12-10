# LeetCode Challenges

WebApp mit von AI generierten LeetCode-Style-Challenges. Löse jede Challenge im eingebauten Editor, ein echter Python-Interpreter (Pyodide/WASM) prüft die Lösung direkt im Browser. Kein Server, kein Build-Schritt.

## Funktionen

- 6 Challenges in drei Schwierigkeitsgraden (Leicht, Mittel, Schwer)
- Editor akzeptiert nur den Funktionsrumpf oder die komplette Funktion, beides wird erkannt
- "Prüfen": Tests laufen per Pyodide in einem Web Worker, mit Zeitlimit gegen Endlosschleifen
- "Lösung": zeigt die optimale Umsetzung mit Erklärung, Komplexität und Code
- Gelöste Challenges und Codeentwürfe werden pro Browser über localStorage gespeichert

## Version

Aktuelle Version: **1.0.0**

- 1.0.0 – Initiale Version: 6 Challenges, Pyodide-Testlauf im Worker, Lösungsaufdeckung

Die Version steht in `index.html` in der Konstante `APP_VERSION` und wird im Header und Footer angezeigt.

## Lokal testen

`index.html` im Browser öffnen. Pyodide wird per CDN geladen, also ist Internet nötig. Alternativ über GitHub Pages: <https://frank-a-i.github.io/ai-scratches/leetcode-challenges/>

## Challenge hinzufügen

In `index.html` im Array `CHALLENGES` einen Eintrag ergänzen:

```js
{
  id: "slug",              // eindeutiger Bezeichner (für localStorage)
  title: "Titel",
  icon: "🎯",
  diff: "Leicht",          // Leicht | Mittel | Schwer
  tags: ["Array"],
  fn: "funktionsname",     // Name der Funktion, die geprüft wird
  params: "nums, target",  // Parameterliste für den Rumpf-Modus
  sig: "def f(nums: list[int]) -> int",
  desc: "Aufgabenstellung (HTML erlaubt)",
  examples: ["f([1, 2]) -> 3"],
  starter: "def f(nums):\n    pass\n",
  tests: [                 // input = Argumente als Liste, expected = Rückgabewert
    { input: [[1, 2]], expected: 3 }
  ],
  sol: {
    approach: "Beschreibung der optimalen Umsetzung",
    complexity: "Zeit O(n) · Platz O(1)",
    code: "def f(nums):\n    return sum(nums)\n"
  }
}
```

Tests müssen JSON-kompatibel sein (Listen, Zahlen, Strings, true/false, null), damit der Worker sie an Python übergeben kann.

## Technik

- `worker.js` lädt Pyodide und führt den Benutzer-Code plus Test-Harness aus
- Der Testlauf passiert im Worker; bei Timeout wird der Worker neu gestartet statt den Tab einzufrieren
- Ergebnisse kommen als JSON über `postMessage` zurück, Pyodide-Stdout wird für `print`-Ausgaben durchgereicht
