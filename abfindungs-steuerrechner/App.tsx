import React, { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid, LabelList } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

// ---------- Deutsche Einkommensteuer (§32a EStG, Tarif ab 2025) ----------
function est(zve: number): number {
  const z = Math.max(0, Math.floor(zve));
  if (z <= 12096) return 0;
  if (z <= 17443) {
    const y = (z - 12096) / 10000;
    return Math.floor((932.3 * y + 1527) * y);
  }
  if (z <= 68480) {
    const z1 = (z - 17443) / 10000;
    return Math.floor((176.64 * z1 + 2397) * z1 + 1015.13);
  }
  if (z <= 277825) {
    return Math.floor(0.42 * z - 10911.92);
  }
  return Math.floor(0.45 * z - 19246.67);
}

// Solidaritätszuschlag: 5,5% der ESt, Freigrenze 19.900 € (Grundtarif, Näherung 2025/26), Milderungszone 11,9%
function soli(tax: number): number {
  const freigrenze = 19900;
  if (tax <= freigrenze) return 0;
  const raw = 0.055 * tax;
  const milderung = 0.119 * (tax - freigrenze);
  return Math.min(raw, Math.round(milderung));
}

const fmt = (n: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
const fmtPct = (n: number) => n.toFixed(1).replace(".", ",") + " %";

interface Inputs {
  abfindung: number;
  freistellungMonate: number;
  freistellungGehalt: number;
  neuesGehalt: number;
  neueStelleMonate: number;
  kirche: boolean;
  kircheSatz: number;
  werbungskosten: number;
}

const DEFAULT: Inputs = {
  abfindung: 422000,
  freistellungMonate: 6,
  freistellungGehalt: 7000,
  neuesGehalt: 6000,
  neueStelleMonate: 4,
  kirche: false,
  kircheSatz: 9,
  werbungskosten: 1230,
};

const PRESETS: { name: string; desc: string; inputs: Partial<Inputs> }[] = [
  {
    name: "Mercedes Ingenieur (Runde 2, mit Turbo)",
    desc: "422.000 € Abfindung, 52 Jahre, kein weiteres Gehalt im Jahr",
    inputs: { abfindung: 422000, freistellungMonate: 0, freistellungGehalt: 0, neuesGehalt: 0, neueStelleMonate: 0 },
  },
  {
    name: "Mercedes Sachbearbeiter",
    desc: "253.000 € Abfindung, 6 Monate bezahlte Freistellung, ab Juli neue Stelle",
    inputs: { abfindung: 253000, freistellungMonate: 6, freistellungGehalt: 4500, neuesGehalt: 4000, neueStelleMonate: 6 },
  },
  {
    name: "Mittelwert Runde 1",
    desc: "300.000 € Abfindung, 3 Monate Freistellung, direkt neue Stelle",
    inputs: { abfindung: 300000, freistellungMonate: 3, freistellungGehalt: 6500, neuesGehalt: 5500, neueStelleMonate: 7 },
  },
];

interface Result {
  laufendBrutto: number;
  zveOrd: number;
  estOhne: number;
  estFuenftel: number;
  kircheOhne: number;
  kircheFuenftel: number;
  soliOhne: number;
  soliFuenftel: number;
  steuerOhne: number;
  steuerFuenftel: number;
  nettoOhne: number;
  nettoFuenftel: number;
  ersparnis: number;
  effektSteuerOhne: number;
  effektSteuerFuenftel: number;
  estLaufendAllein: number;
  estNurAbfindung: number;
  zuschlag: number;
}

function compute(i: Inputs): Result {
  const laufendBrutto = i.freistellungMonate * i.freistellungGehalt + i.neueStelleMonate * i.neuesGehalt;
  const zveOrd = Math.max(0, laufendBrutto - i.werbungskosten);
  const estLaufendAllein = est(zveOrd);

  // ohne Fünftelregelung: alles als laufendes Einkommen
  const estOhne = est(zveOrd + i.abfindung);

  // mit Fünftelregelung (§34 EStG) auf die Abfindung
  const estMit = est(zveOrd + i.abfindung / 5);
  const estFuenftel = estLaufendAllein + 5 * (estMit - estLaufendAllein);

  const kircheOhne = i.kirche ? estOhne * (i.kircheSatz / 100) : 0;
  const kircheFuenftel = i.kirche ? estFuenftel * (i.kircheSatz / 100) : 0;
  const soliOhne = soli(estOhne);
  const soliFuenftel = soli(estFuenftel);

  const steuerOhne = estOhne + kircheOhne + soliOhne;
  const steuerFuenftel = estFuenftel + kircheFuenftel + soliFuenftel;
  const bruttoGesamt = laufendBrutto + i.abfindung;

  // reine Abfindungsbelastung (Differenzsteuer)
  const zuschlagOhne = est(zveOrd + i.abfindung) - estLaufendAllein;
  const zuschlagFuenftel = estFuenftel - estLaufendAllein;

  return {
    laufendBrutto,
    zveOrd,
    estOhne,
    estFuenftel,
    kircheOhne,
    kircheFuenftel,
    soliOhne,
    soliFuenftel,
    steuerOhne,
    steuerFuenftel,
    nettoOhne: bruttoGesamt - steuerOhne,
    nettoFuenftel: bruttoGesamt - steuerFuenftel,
    ersparnis: steuerOhne - steuerFuenftel,
    effektSteuerOhne: bruttoGesamt > 0 ? (steuerOhne / bruttoGesamt) * 100 : 0,
    effektSteuerFuenftel: bruttoGesamt > 0 ? (steuerFuenftel / bruttoGesamt) * 100 : 0,
    estLaufendAllein,
    estNurAbfindung: zuschlagOhne,
    zuschlag: zuschlagFuenftel,
  };
}

function NumberRow({ label, value, onChange, min = 0, max = 1000000, step = 1000, suffix }: {
  label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; suffix?: string;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-2 items-center">
      <Label className="text-sm text-muted-foreground">{label}</Label>
      <div className="relative">
        <Input
          type="number"
          className="w-40 text-right pr-8"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(Math.max(min, Math.min(max, Number(e.target.value) || 0)))}
        />
        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{suffix}</span>
      </div>
    </div>
  );
}

export default function App() {
  const [inp, setInp] = useState<Inputs>(DEFAULT);
  const r = compute(inp);
  const set = (k: keyof Inputs, v: number | boolean) => setInp((s) => ({ ...s, [k]: v }));

  const chartData = [
    { name: "Brutto gesamt", value: inp.abfindung + r.laufendBrutto, fill: "#94a3b8" },
    { name: "Einkommensteuer", value: r.estFuenftel, fill: "#ef4444" },
    { name: "Kirchensteuer", value: r.kircheFuenftel, fill: "#f97316" },
    { name: "Solidaritätszuschlag", value: r.soliFuenftel, fill: "#eab308" },
    { name: "Netto (Fünftelregelung)", value: r.nettoFuenftel, fill: "#22c55e" },
  ];

  const compareData = [
    {
      name: "Ohne Fünftelregelung",
      Steuer: Math.round(r.steuerOhne),
      Netto: Math.round(r.nettoOhne),
    },
    {
      name: "Mit Fünftelregelung",
      Steuer: Math.round(r.steuerFuenftel),
      Netto: Math.round(r.nettoFuenftel),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Abfindungs-Steuerrechner</h1>
          <p className="text-sm text-slate-500 mt-1">
            Szenariorechner für die Steuerlast aus Abfindung, bezahlter Freistellung und Weiterbeschäftigung.
            Tarif: §32a EStG ab 2025 (Grundtarif), Fünftelregelung nach §34 EStG.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p.name}
              variant="outline"
              size="sm"
              className="h-auto py-1.5 whitespace-normal text-left"
              onClick={() => setInp({ ...DEFAULT, ...p.inputs })}
            >
              <span className="flex flex-col items-start">
                <span>{p.name}</span>
                <span className="text-[10px] text-muted-foreground font-normal">{p.desc}</span>
              </span>
            </Button>
          ))}
          <Button variant="ghost" size="sm" onClick={() => setInp(DEFAULT)}>Zurücksetzen</Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
          {/* ---------- Eingaben ---------- */}
          <Card>
            <CardHeader><CardTitle className="text-lg">Szenario</CardTitle></CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-3 rounded-lg border p-3 bg-slate-50">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Einmalzahlung (Abfindung)</p>
                <NumberRow label="Abfindung brutto" value={inp.abfindung} onChange={(v) => set("abfindung", v)} step={1000} suffix="€" />
                <div className="pt-1">
                  <Slider
                    value={[inp.abfindung]}
                    onValueChange={([v]) => set("abfindung", Math.round(v / 1000) * 1000)}
                    min={0}
                    max={600000}
                    step={5000}
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground mt-1"><span>0 €</span><span>600.000 €</span></div>
                </div>
              </div>

              <div className="space-y-3 rounded-lg border p-3 bg-slate-50">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Bezahlte Freistellung</p>
                <NumberRow label="Monate" value={inp.freistellungMonate} onChange={(v) => set("freistellungMonate", v)} min={0} max={12} step={1} />
                <NumberRow label="Monatsgehalt brutto" value={inp.freistellungGehalt} onChange={(v) => set("freistellungGehalt", v)} step={100} suffix="€" />
                <Slider
                  value={[inp.freistellungMonate]}
                  onValueChange={([v]) => set("freistellungMonate", v)}
                  min={0}
                  max={12}
                  step={1}
                />
                <p className="text-xs text-muted-foreground">
                  Freistellungsgehalt wird als laufender Arbeitslohn besteuert (progressiv, keine Fünftelregelung).
                </p>
              </div>

              <div className="space-y-3 rounded-lg border p-3 bg-slate-50">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Weiterbeschäftigung (neuer Arbeitgeber)</p>
                <NumberRow label="Monatsgehalt brutto" value={inp.neuesGehalt} onChange={(v) => set("neuesGehalt", v)} step={100} suffix="€" />
                <NumberRow label="Monate im selben Steuerjahr" value={inp.neueStelleMonate} onChange={(v) => set("neueStelleMonate", v)} min={0} max={12} step={1} />
                <p className="text-xs text-muted-foreground">
                  Weiteres Gehalt erhöht das reguläre Einkommen und damit auch die Steuer auf die Abfindung.
                </p>
              </div>

              <div className="space-y-3 rounded-lg border p-3 bg-slate-50">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Weitere Parameter</p>
                <NumberRow label="Werbungskosten-Pauschbetrag" value={inp.werbungskosten} onChange={(v) => set("werbungskosten", v)} step={10} suffix="€" />
                <div className="flex items-center justify-between">
                  <Label className="text-sm text-muted-foreground">Kirchensteuer</Label>
                  <Switch checked={inp.kirche} onCheckedChange={(v) => set("kirche", v)} />
                </div>
                {inp.kirche && (
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant={inp.kircheSatz === 8 ? "default" : "outline"} size="sm" onClick={() => set("kircheSatz", 8)}>8 % (BY/BW)</Button>
                    <Button variant={inp.kircheSatz === 9 ? "default" : "outline"} size="sm" onClick={() => set("kircheSatz", 9)}>9 % (übrige)</Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* ---------- Ergebnisse ---------- */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="bg-emerald-50 border-emerald-200">
                <CardContent className="pt-5">
                  <p className="text-xs text-emerald-700 font-medium">Netto (mit Fünftelregelung)</p>
                  <p className="text-2xl font-bold text-emerald-800">{fmt(r.nettoFuenftel)}</p>
                  <p className="text-xs text-emerald-600 mt-1">Effektive Steuerlast: {fmtPct(r.effektSteuerFuenftel)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-5">
                  <p className="text-xs text-slate-500 font-medium">Steuer gesamt</p>
                  <p className="text-2xl font-bold text-red-600">{fmt(r.steuerFuenftel)}</p>
                  <p className="text-xs text-slate-500 mt-1">Ohne Fünftelregelung: {fmt(r.steuerOhne)}</p>
                </CardContent>
              </Card>
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="pt-5">
                  <p className="text-xs text-blue-700 font-medium">Ersparnis durch §34 EStG</p>
                  <p className="text-2xl font-bold text-blue-800">{fmt(r.ersparnis)}</p>
                  <p className="text-xs text-blue-600 mt-1">Fünftelregelung vs. volle Progression</p>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="vergleich">
              <TabsList>
                <TabsTrigger value="vergleich">Fünftelregelung</TabsTrigger>
                <TabsTrigger value="aufteilung">Aufteilung</TabsTrigger>
                <TabsTrigger value="details">Details</TabsTrigger>
              </TabsList>

              <TabsContent value="vergleich" className="space-y-4">
                <Card>
                  <CardContent className="pt-5">
                    <p className="text-sm font-medium mb-3">Steuer und Netto: mit vs. ohne Fünftelregelung</p>
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={compareData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => (v / 1000) + "k" } />
                        <Tooltip formatter={(v: number) => fmt(v)} />
                        <Legend />
                        <Bar dataKey="Steuer" fill="#ef4444" />
                        <Bar dataKey="Netto" fill="#22c55e" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                <p className="text-xs text-slate-500">
                  Die Fünftelregelung (§34 Abs. 1 EStG) wirkt wie eine Steuerrechnung, als wäre ein Fünftel der Abfindung
                  zum regulären Einkommen hinzugekommen; das Ergebnis wird mal fünf genommen. Sie senkt die Belastung,
                  hebt die Progression aber nicht vollständig auf.
                </p>
              </TabsContent>

              <TabsContent value="aufteilung" className="space-y-4">
                <Card>
                  <CardContent className="pt-5">
                    <p className="text-sm font-medium mb-3">Vom Brutto zum Netto (mit Fünftelregelung)</p>
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 90, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v: number) => (v / 1000) + "k" } />
                        <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(v: number) => fmt(v)} />
                        <Bar dataKey="value" name="Betrag" radius={[0, 4, 4, 0]}>
                          <LabelList dataKey="value" position="right" formatter={(v: number) => fmt(v)} style={{ fontSize: 11 }} />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="details" className="space-y-4">
                <Card>
                  <CardContent className="pt-5 space-y-2 text-sm">
                    {[
                      ["Abfindung (brutto)", inp.abfindung],
                      ["Laufendes Gehalt im Steuerjahr (brutto)", r.laufendBrutto],
                      ["Brutto gesamt", inp.abfindung + r.laufendBrutto],
                      ["Zu versteuerndes Einkommen (ohne Abfindung)", r.zveOrd],
                      ["ESt auf laufendes Einkommen", r.estLaufendAllein],
                      ["Zusätzliche ESt durch Abfindung (Fünftelregelung)", r.zuschlag],
                      ["ESt gesamt (mit Fünftelregelung)", r.estFuenftel],
                      ["ESt gesamt (ohne Fünftelregelung)", r.estOhne],
                      ["Kirchensteuer (mit Fünftelregelung)", r.kircheFuenftel],
                      ["Solidaritätszuschlag (mit Fünftelregelung)", r.soliFuenftel],
                      ["Gesamtsteuer (mit Fünftelregelung)", r.steuerFuenftel],
                      ["Netto (mit Fünftelregelung)", r.nettoFuenftel],
                      ["Effektive Steuerlast", NaN],
                    ].map(([label, value], idx) => (
                      <div key={idx} className="flex justify-between border-b border-slate-100 py-1.5">
                        <span className="text-slate-600">{label as string}</span>
                        {Number.isNaN(value as number)
                          ? <Badge variant="secondary">{fmtPct(r.effektSteuerFuenftel)}</Badge>
                          : <span className="font-medium tabular-nums">{fmt(value as number)}</span>}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-4 text-xs text-amber-800 space-y-1">
            <p><strong>Hinweise:</strong> Vereinfachte Berechnung mit dem Einkommensteuertarif ab 2025 (Grundtarif, §32a EStG).</p>
            <p>Nicht berücksichtigt: Splittingverfahren bei Zusammenveranlagung, Sonderausgaben, Vorsorgeaufwendungen (Renten-/Krankenversicherung), sonstige Einkünfte, Günstigerprüfung, Sozialversicherungsfreiheit der Abfindung (es fallen keine Sozialabgaben an).</p>
            <p>Die Fünftelregelung muss seit 2025 in der Einkommensteuererklärung beantragt werden, nicht mehr automatisch im Lohnsteuerabzug. Keine Rechts- oder Steuerberatung.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
