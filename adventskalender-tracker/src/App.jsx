
import React, { useEffect, useMemo, useState } from "react";

const LS_KEY = "adventskalender-tracker-done-v1";
const LS_NOTES = "adventskalender-tracker-notes-v1";

const CALENDARS = [
  { name: "Heise", cat: "Technik", end: 24, url: "https://www.heise.de/news/Der-heise-Adventskalender-2026-Taeglich-Deals-Gratis-Software-und-Gewinnspiele-11541980.html" },
  { name: "Chip", cat: "Technik", end: 24, url: "https://www.chip.de/deals/schnaeppchen/online-adventskalender-2026-diese-aktionen-lohnen-sich_9dc06dfe-7e6f-4d5c-9e86-a2038455f3ad.html" },
  { name: "Netzwelt", cat: "Technik", end: 24, url: "https://www.netzwelt.de/adventskalender-2026.html" },
  { name: "Stiftung Warentest", cat: "Technik", end: 24, url: "https://www.test.de/aktion/" },
  { name: "dab+", cat: "Technik", end: 24, url: "https://www.dabplus.de/advent/" },
  { name: "Basic Tutorials", cat: "Technik", end: 24, url: "https://basic-tutorials.de/gewinnspiele/adventskalender/" },
  { name: "Computer Bild", cat: "Technik", end: 24, url: "https://www.computerbild.de/adventskalender/" },
  { name: "Connect", cat: "Technik", end: 24, url: "https://spiele.connect.de/adventskalender/" },
  { name: "Gamestar", cat: "Technik", end: 24, url: "https://www.gamestar.de/kalender/xmas2026,18/" },
  { name: "Alternate", cat: "Technik", end: 24, url: "https://www.alternate.de/Adventskalender" },
  { name: "Mindfactory", cat: "Technik", end: 24, url: "https://www.mindfactory.de/Highlights/Adventskalender2026" },
  { name: "Hardwareluxx", cat: "Technik", end: 24, url: "https://www.hardwareluxx.de/index.php/news/allgemein/hardwareluxx/71054-jeden-tag-neue-preise-der-xxl-adventskalender-2026-bei-hardwareluxx.html" },
  { name: "t3n", cat: "Technik", end: 24, url: "https://t3n.de/adventskalender/" },
  { name: "inside digital", cat: "Technik", end: 24, url: "https://www.inside-digital.de/adventskalender" },
  { name: "snapfrog", cat: "Technik", end: 24, url: "https://www.snapfrog.de/blog/download-adventskalender-2026" },
  { name: "PlayStation", cat: "Technik", end: 24, url: "https://blog.de.playstation.com/2026/11/30/das-grosse-playstation-weihnachtsgewinnspiel-2026-taeglich-mitmachen-gewinnen/" },
  { name: "DealDoktor", cat: "Technik", end: 24, url: "https://www.dealdoktor.de/online-adventskalender-uebersicht/" },
  { name: "FOCUS online", cat: "Geld", end: 24, url: "https://games.focus.de/adventskalender/" },
  { name: "bild.de", cat: "Geld", end: 24, url: "https://www.einfach-sparsam.de/gewinnspiele/bild-adventskalender-2026-10000-in-bar-und-32500-an-preisen-gewinnen" },
  { name: "TARGOBANK", cat: "Geld", end: 24, url: "https://marke.targobank.de/adventskalender/" },
  { name: "WDR 4", cat: "Geld", end: 24, url: "https://www1.wdr.de/radio/wdr4/aktionen/weihnachtsbonus/wdr-vier-weihnachtsbonus-100.html" },
  { name: "LOTTO Bayern", cat: "Geld", end: 24, url: "https://www.lotto-bayern.de/online-adventskalender" },
  { name: "Kostenlos.de", cat: "Geld", end: 24, url: "https://www.kostenlos.de/adventskalender-gewinnspiele" },
  { name: "t-online", cat: "Geld", end: 24, url: "https://www.t-online.de/spiele/online-adventskalender/id_101395860/adventskalender-gewinnspiel-2026-jetzt-mitmachen-kostenlos-online.html" },
  { name: "dm", cat: "Beauty", end: 24, url: "https://www.dm.de/neu/gewinnspiele/online-adventskalender" },
  { name: "Rossmann", cat: "Beauty", end: 24, url: "https://www.rossmann.de/de/k/aktionen/app-adventskalender" },
  { name: "Douglas", cat: "Beauty", end: 24, url: "https://www.douglas.de/de/c/weihnachtswelt/digitaler-adventkalender/2424" },
  { name: "Brigitte", cat: "Beauty", end: 24, url: "https://www.brigitte.de/gewinnspiele/adventskalender-11205820.html" },
  { name: "Kaufland", cat: "Sonstiges", end: 24, url: "https://filiale.kaufland.de/highlights/adventskalender.html" },
  { name: "Edeka", cat: "Sonstiges", end: 24, url: "https://www.mydealz.de/magazin/edeka-adventskalender-2026-77715" },
  { name: "Netto", cat: "Sonstiges", end: 24, url: "https://www.netto-online.de/ueber-netto/adventskalender-2026.chtm" },
  { name: "Payback", cat: "Sonstiges", end: 24, url: "https://www.mydealz.de/magazin/payback-adventskalender-2026-77722" },
  { name: "AIDA", cat: "Reise", end: 24, url: "https://aida.de/buchung/aktionen/adventskalender" },
  { name: "Motel One", cat: "Reise", end: 24, url: "https://www.gewinnspiel.de/gewinnspiel/motel_one_-_adventskalender-gewinnspiel_2026_79794.html" },
  { name: "Holidaycheck", cat: "Reise", end: 24, url: "https://www.holidaycheck.de/adventskalender" },
  { name: "schauinsland-reisen", cat: "Reise", end: 26, url: "https://www.schauinsland-reisen.de/gewinnspiele/adventskalender" },
];

const CATS = ["Alle", "Technik", "Geld", "Beauty", "Reise", "Sonstiges"];

function doorOfToday() {
  const d = new Date();
  const m = d.getMonth();
  const day = d.getDate();
  if (m === 11) return Math.min(day, 31);
  return null;
}

function doorUrl(c) {
  return c.url || "#";
}

export default function App() {
  const [done, setDone] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch { return {}; } });
  const [notes, setNotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LS_NOTES) || "{}"); } catch { return {}; } });
  const [cat, setCat] = useState("Alle");

  useEffect(() => { localStorage.setItem(LS_KEY, JSON.stringify(done)); }, [done]);
  useEffect(() => { localStorage.setItem(LS_NOTES, JSON.stringify(notes)); }, [notes]);

  const door = doorOfToday();
  const dateKey = useMemo(() => {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }, []);

  const todayDone = useMemo(() => {
    const o = {};
    CALENDARS.forEach(c => { o[c.name] = !!(done[dateKey] && done[dateKey][c.name]); });
    return o;
  }, [done, dateKey]);

  const visible = CALENDARS.filter(c => cat === "Alle" || c.cat === cat);
  const openCount = visible.filter(c => door !== null && door <= c.end && todayDone[c.name]).length;
  const activeToday = door === null ? [] : visible.filter(c => door <= c.end);

  function toggle(name) {
    setDone(prev => {
      const day = { ...(prev[dateKey] || {}) };
      day[name] = !day[name];
      return { ...prev, [dateKey]: day };
    });
  }

  function setNote(name, val) {
    setNotes(prev => ({ ...prev, [name]: val }));
  }

  function openAll() {
    if (door === null) return;
    visible.forEach(c => {
      if (door <= c.end) window.open(doorUrl(c), "_blank", "noopener");
    });
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <h1 className="text-2xl font-bold">🎄 Adventskalender-Tracker 2026</h1>
          <div className="text-sm text-slate-400">
            {door === null ? "Außerhalb der Adventszeit" : "Türchen Nr. " + door + " · " + dateKey}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
            <div className="text-xs uppercase tracking-wide text-slate-500 mb-1">Heute erledigt</div>
            <div className="text-2xl font-bold">{openCount} / {activeToday.length}</div>
            <div className="mt-2 h-2 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all"
                style={{ width: activeToday.length ? (openCount / activeToday.length * 100) + "%" : "0%" }} />
            </div>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
            <div className="text-xs uppercase tracking-wide text-slate-500 mb-1">Kalender in Liste</div>
            <div className="text-2xl font-bold">{CALENDARS.length}</div>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex flex-col justify-between">
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500 mb-1">Update-Prüfung</div>
              <div className="text-xs text-slate-400">Neue Kalender findest du in den Gesamtlisten:</div>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              <a className="text-xs px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500"
                 href="https://www.kostenlos.de/adventskalender-gewinnspiele" target="_blank" rel="noopener noreferrer">kostenlos.de</a>
              <a className="text-xs px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500"
                 href="https://www.einfach-sparsam.de/gewinnspiele/adventskalender-gewinnspiele" target="_blank" rel="noopener noreferrer">einfach-sparsam</a>
              <a className="text-xs px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500"
                 href="https://adventskalenderliste.de/online-adventskalender-gewinnspiele-2026/" target="_blank" rel="noopener noreferrer">adventskalenderliste</a>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {CATS.map(c => (
            <button key={c}
              onClick={() => setCat(c)}
              className={"px-3 py-1.5 rounded-full text-sm border transition-colors " +
                (cat === c
                  ? "bg-emerald-600 border-emerald-500 text-white"
                  : "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800")}>
              {c}
            </button>
          ))}
          <button onClick={openAll}
            disabled={door === null}
            className="px-3 py-1.5 rounded-full text-sm border bg-amber-600 border-amber-500 text-white hover:bg-amber-500 disabled:opacity-40 ml-auto">
            Alle Türchen von heute öffnen
          </button>
        </div>

        <div className="space-y-2">
          {visible.map(c => {
            const active = door !== null && door <= c.end;
            const isDone = todayDone[c.name];
            return (
              <div key={c.name}
                className={"rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center gap-3 transition-colors " +
                  (isDone ? "bg-emerald-950/40 border-emerald-800" : "bg-slate-900 border-slate-800")}>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <button
                    onClick={() => toggle(c.name)}
                    disabled={!active}
                    aria-label={c.name + " abhaken"}
                    className={"w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 text-sm font-bold " +
                      (isDone
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : "border-slate-600 text-transparent hover:border-emerald-400 disabled:opacity-30")}>
                    ✓
                  </button>
                  <div className="min-w-0">
                    <div className="font-medium truncate">{c.name}</div>
                    <div className="text-xs text-slate-500">
                      {c.cat} · läuft bis Tür {c.end}
                      {!active && door !== null && " · beendet"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    value={notes[c.name] || ""}
                    onChange={e => setNote(c.name, e.target.value)}
                    placeholder="Notiz (z.B. Login, E-Mail)"
                    className="w-44 px-2 py-1 text-xs rounded-lg bg-slate-800 border border-slate-700 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                  <a href={doorUrl(c)}
                     target="_blank" rel="noopener noreferrer"
                     className="text-xs px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 whitespace-nowrap">
                    Tür öffnen ↗
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 mt-6">
          Abhakungen und Notizen werden lokal im Browser gespeichert und bleiben über Sitzungen hinweg erhalten.
          Die Buttons führen direkt zur jeweiligen Kalender-Seite. Einige Kalender (z.B. Edeka, Payback, McDonald's) laufen ausschließlich über die jeweilige App.
        </p>
      </div>
    </div>
  );
}
