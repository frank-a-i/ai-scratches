# Brain-Dump

WebApp zum Sammeln von Gedanken in rekursiv teilbaren Feldern. Läuft komplett im Browser, keine Abhängigkeiten, kein Build-Schritt.

## Funktionen

- Start mit einer großen Fläche. Klick auf ein leeres Feld: Es wird beschreibbar **und** geteilt – es entsteht ein neues leeres Feld. Das wiederholt sich beliebig oft.
- Die Teilungsrichtung wechselt automatisch pro Ebene (abwechselnd nebeneinander / untereinander).
- Zoom (Mausrad, `+`/`-`, `0` = Fit) und Verschieben (Leertaste + Ziehen, Mittelklick oder ✋-Modus), damit auch viele kleine Felder nutzbar bleiben.
- Weiche Animation beim Teilen und Löschen: Kacheln morphen in ihre neue Größe/Position, neue Kacheln blenden ein (View Transitions API; bei „Bewegung reduzieren" oder ohne Browser-Support entfällt die Animation).
- Abstand zwischen den Kacheln skaliert proportional mit der Kachelgröße (Container Query Units).
- Pro Feld (Hover-Toolbar): ⧉ teilen, 🎨 Hintergrundfarbe (Palette oder freie Farbe) und Schriftgröße, ✕ löschen (Nachbarfeld rückt nach).
- Schriftgröße, Hint-Texte und Werkzeug-Buttons skalieren automatisch mit der Kachelgröße (CSS Container Queries) – kleine Kacheln bleiben lesbar, bei Winz-Kacheln zoomen. 🎨 setzt einen relativen Schriftfaktor (75–225 % der automatischen Größe).
- PDF-Export über die Druckansicht des Browsers (`📄 PDF Export` → „Als PDF speichern"): Zeilenumbruch-optimiert, Querformat, ohne Bedien-Elemente.
- Automatische Speicherung im Browser (localStorage), `🗑 Neu` setzt alles zurück.

## Lokal testen

`index.html` einfach im Browser öffnen.

## Bedienung

| Aktion | Effekt |
|---|---|
| Klick auf leeres Feld | Feld wird editierbar + wird geteilt (neues leeres Feld entsteht) |
| Klick in beschriftetes Feld | Text bearbeiten (ohne Teilen) |
| Mausrad | Zoom an der Mausposition |
| `+` / `-` / `0` | Zoom rein / raus / alles einpassen |
| Leertaste + Ziehen, Mittelklick, ✋-Modus | Ansicht verschieben |
| ⧉ / 🎨 / ✕ (Hover über Feld) | Teile / gestalten / löschen |
