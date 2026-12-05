# Adventskalender-Tracker 2026

Täglicher Tracker für Gewinnspiel-Adventskalender. Zeigt das Türchen des Tages, Abhak-Status pro Kalender, Tagesfortschritt und Notizen (z.B. verwendete E-Mail-Adresse). Fortschritt und Notizen werden im Browser (localStorage) gespeichert.

## Funktionen

- 36 vordefinierte Kalender (Heise, Chip, Netzwelt, Stiftung Warentest, dab+, Basic Tutorials und 30 weitere), filterbar nach Kategorie (Technik, Geld, Beauty, Reise, Sonstiges)
- Automatische Tageserkennung (1.-24. Dezember, manche Kalender bis Tür 26)
- Abhak-Status pro Kalender und Tag, dauerhaft gespeichert
- Notizfeld pro Kalender
- Button "Alle Türchen von heute öffnen"
- Links zu den Gesamtlisten (kostenlos.de, einfach-sparsam, adventskalenderliste) für die Prüfung neuer Kalender

## Nutzung

```bash
npm install
npm run dev
```

Danach im Browser öffnen (Standard: http://localhost:5173).

Für einen Produktionsbuild: `npm run build`, Ergebnis liegt in `dist/` und kann statisch gehostet werden.

## Hinweise

- Vollautomatische Teilnahme an Gewinnspielen ist meist nicht möglich (Captchas, individuelle Formulare, AGB-Ausschluss von Bot-Teilnahme). Die App reduziert den Tagesaufwand auf einen Klick pro Kalender.
- Die App läuft rein clientseitig, ohne Hintergrundprozess. Beim Öffnen zeigt sie automatisch den Tagesstand.
- Neue Kalender können in `src/App.jsx` im Array `CALENDARS` ergänzt werden.
