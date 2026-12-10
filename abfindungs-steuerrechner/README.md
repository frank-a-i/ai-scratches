# Abfindungs-Steuerrechner

Interaktiver Szenario-Rechner für die Steuerlast aus einer Abfindung (Deutschland, Tarif ab 2025).

## Funktionen

- Einmalzahlung (Abfindung) einstellbar
- Bezahlte Freistellung (Monate + Monatsgehalt), besteuert als laufender Arbeitslohn
- Weiterbeschäftigung bei neuem Arbeitgeber (Monatsgehalt + Monate im selben Steuerjahr)
- Vergleich mit und ohne Fünftelregelung (§ 34 EStG), inkl. Ersparnis
- Einkommensteuer nach § 32a EStG (Tarif ab 2025, Grundtarif), Solidaritätszuschlag (Freigrenze 19.900 €, Milderungszone 11,9 %), optionale Kirchensteuer (8/9 %)
- Presets aus der Berichterstattung zu Mercedes-Benz-Abfindungen (422.000 € Ingenieur, 253.000 € Sachbearbeiter, 300.000 € Mittelwert)
- Charts (Recharts) und Detailtabelle aller Zwischenwerte

## Technik

React (TypeScript) + Tailwind + Recharts + shadcn/ui-Komponenten (`@/components/ui/*`:
card, input, label, slider, switch, button, tabs, badge). Ursprünglich als Vibe-React-Canvas
erstellt; in ein beliebiges Vite/Next.js-Projekt mit shadcn/ui übernehmbar.

## Einschränkungen

- Grundtarif, kein Splittingverfahren
- Keine Sonderausgaben, Vorsorgeaufwendungen oder sonstigen Einkünfte
- Werbungskosten nur als Pauschbetrag (Standard 1.230 €)
- Fünftelregelung seit 2025 nur noch über die Einkommensteuererklärung, nicht im Lohnsteuerabzug
- Keine Rechts- oder Steuerberatung
