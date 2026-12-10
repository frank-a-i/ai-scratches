# Abfindungs-Steuerrechner

**Version 1.9.2 (Stand 10.12.2026)**

Interaktiver Szenario-Rechner für die Steuerlast aus einer Abfindung (Deutschland, Tarif 2026).
Läuft als statische Web-App direkt im Browser (`index.html`), keine Build-Schritte nötig.

## Funktionen

- Einmalzahlung (Abfindung) einstellbar
- Bezahlte Freistellung (Monate + Monatsgehalt), besteuert als laufender Arbeitslohn
- Weiterbeschäftigung bei neuem Arbeitgeber (Monatsgehalt + Monate im selben Steuerjahr)
- Fünftelregelung (§ 34 EStG) mit Vergleich mit/ohne

### Steuerlastlindernde Maßnahmen

- Anteil der Abfindung ins Folgejahr verschieben (Progressionsverteilung auf zwei Jahre, Soli/Kirchensteuer je Jahr)
- Altersvorsorge-Beiträge (Rentenversicherungsbeiträge bis 27.566 € voll abziehbar)
- Kranken-/Pflegeversicherung Basisschutz (voll abziehbar)
- Weitere Sonderausgaben, z. B. Spenden (Abzugsgrupe 20 % der Einkünfte)
- Beratungskosten (Anwalt/Steuerberater) als Werbungskosten

Weitere Features: Einkommensteuer nach § 32a EStG (Tarif ab 2025, Grundtarif), Solidaritätszuschlag
(Freigrenze 19.900 €, Milderungszone 11,9 %), optionale Kirchensteuer (8/9 %), Presets aus der
Berichterstattung zu Mercedes-Benz-Abfindungen, Balkendiagramm und Detailtabelle je Steuerjahr.

## Technik

Ursprünglich als Vibe-React-Canvas erstellt; `App.tsx` ist die React-Variante
(shadcn/ui-Abhängigkeiten), `index.html` die eigenständige Vanilla-JS-Version, die auf GitHub Pages deployt wird.

## Einschränkungen

- Grundtarif, kein Splittingverfahren
- Sonderausgaben/Vorsorgeaufwendungen sind Näherungen mit Höchstbeträgen 2025
- Keine sonstigen Einkünfte, keine Günstigerprüfung
- Die Zulässigkeit einer Abfindungszahlung im Folgejahr und die Fünftelregelung in beiden Jahren sind steuerlich im Einzelfall zu prüfen
- Keine Rechts- oder Steuerberatung

## Changelog

- **1.9.2** (2026-12-10): Bankzufluss-Kennzahl: Überwiesen auf Bankkonto (geschätzt) inkl. Sozialversicherungsschätzung auf laufende Gehälter (AN-Anteil 2026, Abfindung beitragsfrei); Frei verfügbar abzüglich SV

- **1.9.1** (2026-12-10): Liquide verfügbares Einkommen ausgewiesen: Netto gesamt um Kennzahlen "Gezahlte Sonderausgaben" und "Frei verfügbar (nach Steuern und Zahlungen)" ergänzt, in KPI-Karte und Details

- **1.9.0** (2026-12-10): Tarif auf §32a EStG ab Veranlagungszeitraum 2026 umgestellt (Grundfreibetrag 12.348 €, Zonengrenzen 17.799/69.878/277.825 €); Zonenformel-Fehler korrigiert (Konstante 1.400 statt 1.527); Soli-Freigrenze 2026 (20.350 €/40.700 €)

- **1.8.1** (2026-12-10): Versionssynchronisierung (Canvas und Web-App auf identischen Stand)

- **1.8.0** (2026-12-10): Optimum bei vollständiger Auszahlung (keine Verschiebung möglich): beste Kombination aus Vorsorgeaufwand und Veranlagungsart

- **1.7.1** (2026-12-10): Partner-zvE wird nur bei aktivem Splitting herangezogen (kein Mitlauf bei Grundtarif); NaN-Anzeige für Textwerte behoben

- **1.7.0** (2026-12-10): Berechnungsoptionen und aufgeschlüsselte zvE-Herleitung in den Details; Splitting als dritte Dimension der Top-3-Optimierung

- **1.6.0** (2026-12-10): Splittingverfahren (Zusammenveranlagung) mit Partner-Einkommen und verdoppelter Soli-Freigrenze; Versionsanzeige
- **1.5.0**: Altersvorsorge-Höchstbetrag auf 30.826 € (2026) aktualisiert, Hinweis zu Arbeitgeberanteilen
- **1.4.0**: Rechtsprechung zur Fünftelregelung bei Verteilung auf zwei Jahre (BFH IX R 46/14): schädlich ab 10 % Nebenanteil, sonst Gesamtbesteuerung im Hauptjahr
- **1.3.0**: Fünftelregelung als Option (Automatik/Anwenden/Ohne) in Kernrechnung und Optimierung
- **1.2.0**: Top-3-Optimierung aus Jahresverteilung und Vorsorgeaufwand
- **1.1.0**: Steuerlastlindernde Maßnahmen (Jahresverteilung, Vorsorge, Sonderausgaben, Beratungskosten); Gehalt im Folgejahr
- **1.0.0**: Grundversion: Abfindung, Freistellung, Weiterbeschäftigung, Fünftelregelung, Soli, Kirchensteuer
