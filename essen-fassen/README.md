# Essen fassen

WebApp, die vorschlägt, was es zu essen geben kann. Läuft komplett im Browser, keine Abhängigkeiten, kein Build-Schritt.

## Funktionen

- Zufallsvorschlag aus 78 Gerichten mit Würfel-Animation
- Filter: vegetarisch, vegan, Fleisch, Fisch, Küche, Schnell (unter 30 Min), nur ohne Ofen
- Gerichte merken oder dauerhaft ausschließen (wird pro Browser über localStorage gespeichert)

## Lokal testen

`index.html` einfach im Browser öffnen.

## Gericht hinzufügen

In `index.html` im Array `MEALS` eine Zeile ergänzen:

```js
{n:"Name", e:"Emoji", d:"Kurze Zutatenbeschreibung", f:"vegi", c:"deutsch", t:25, oven:false}
```

Felder: `f` = vegi/vegan/meat/fish, `c` = deutsch/italienisch/asiatisch/orientalisch/mexikanisch/amerikanisch/sonstige, `t` = Dauer in Minuten, `oven` = true, wenn der Ofen nötig ist.

## Herkunft

Ursprünglich im eigenen Repo [frank-a-i/essen-fassen](https://github.com/frank-a-i/essen-fassen) mit eigener GitHub-Pages-Seite (`https://frank-a-i.github.io/essen-fassen/`), hierher umgezogen.
