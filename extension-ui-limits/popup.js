"use strict";
/* ShieldMate UI Capability Demo - CSP-compliant, no external libraries.
   All charts are hand-rolled inline SVG. */

const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const SVGNS = "http://www.w3.org/2000/svg";
const rand = (a, b) => Math.random() * (b - a) + a;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const el = (tag, attrs, parent) => {
  const n = document.createElementNS(SVGNS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
};
const css = (name) => getComputedStyle(document.body).getPropertyValue(name).trim();

/* ---------- state ---------- */
const state = {
  paused: false, tick: 0, filter: "all",
  live: Array.from({ length: 30 }, () => rand(60, 300)),
  requests: 8213, blocked: 2417,
};

/* ---------- data ---------- */
const trafficData = (() => {
  let v = 320; const out = [];
  for (let i = 0; i < 48; i++) {
    v += 4 + rand(-60, 60);
    const req = Math.max(20, Math.round(v));
    out.push({ t: `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`, requests: req, blocked: Math.round(req * rand(0.12, 0.3)) });
  }
  return out;
})();

const latencyData = (() => {
  let v = 42; const out = [];
  for (let h = 0; h < 24; h++) { v += 0.2 + rand(-14, 14); out.push({ hour: h, avg: Math.round(v), p95: Math.round(v * rand(1.6, 2.2)) }); }
  return out;
})();

const categories = [
  { name: "Trackers", value: 412, color: "#f87171" },
  { name: "Ads", value: 298, color: "#fbbf24" },
  { name: "Fingerprinting", value: 156, color: "#a78bfa" },
  { name: "Crypto miners", value: 44, color: "#34d399" },
  { name: "Other", value: 87, color: "#60a5fa" },
];

const radial = [
  { name: "CPU", value: 34, color: "#60a5fa" },
  { name: "RAM", value: 58, color: "#a78bfa" },
  { name: "Net", value: 22, color: "#34d399" },
];

const radarData = [
  { metric: "Privacy", a: 92, b: 61 }, { metric: "Speed", a: 78, b: 70 },
  { metric: "Memory", a: 66, b: 88 }, { metric: "Blocking", a: 95, b: 54 },
  { metric: "Compat", a: 84, b: 90 },
];

const scatter = Array.from({ length: 60 }, () => ({
  x: rand(10, 500), y: rand(80, 900), blocked: Math.random() > 0.5,
}));

const logSeed = [
  ["blocked", "doubleclick.net", "Tracker"], ["allowed", "cdn.example.com", "Static asset"],
  ["blocked", "ads.tracker.io", "Ad network"], ["warn", "fingerprint.js", "Fingerprinting"],
  ["allowed", "api.example.com", "XHR"], ["blocked", "miner-pool.xyz", "Crypto miner"],
  ["allowed", "fonts.gstatic.com", "Font"], ["warn", "canvas-read.xyz", "Canvas probe"],
];

const rules = [
  { key: "ads", label: "Block ad networks", on: true },
  { key: "trackers", label: "Block trackers", on: true },
  { key: "fps", label: "Anti-fingerprinting", on: true },
  { key: "miners", label: "Block miners (strict)", on: false },
];

/* ---------- charts ---------- */

function areaPath(svgId, values, w, h, pad, color, fill) {
  const svg = $(svgId); svg.innerHTML = "";
  const max = Math.max(...values) * 1.1;
  const pts = values.map((v, i) => [
    pad + (i / (values.length - 1)) * (w - 2 * pad),
    h - pad - (v / max) * (h - 2 * pad),
  ]);
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  if (fill) {
    const g = el("linearGradient", { id: svgId.slice(1) + "g", x1: 0, y1: 0, x2: 0, y2: 1 }, svg);
    el("stop", { offset: "0%", "stop-color": color, "stop-opacity": 0.5 }, g);
    el("stop", { offset: "100%", "stop-color": color, "stop-opacity": 0 }, g);
    el("path", { d: d + ` L${pts[pts.length - 1][0]} ${h - pad} L${pts[0][0]} ${h - pad} Z`, fill: `url(#${svgId.slice(1)}g)` }, svg);
  }
  el("path", { d, fill: "none", stroke: color, "stroke-width": 2 }, svg);
  el("line", { x1: pad, y1: h - pad, x2: w - pad, y2: h - pad, stroke: css("--grid"), "stroke-width": 1 }, svg);
}

function trafficChart() {
  const svg = $("#trafficChart"); svg.innerHTML = "";
  const w = 340, h = 140, pad = 4, max = Math.max(...trafficData.map(d => d.requests)) * 1.1;
  const bw = (w - 2 * pad) / trafficData.length;
  trafficData.forEach((d, i) => {
    const bh = (d.blocked / max) * (h - 2 * pad);
    el("rect", { x: pad + i * bw + 1, y: h - pad - bh, width: Math.max(1.5, bw - 2), height: bh, rx: 2, fill: "#f87171" }, svg);
    if (i % 2 === 0) {
      const lx = pad + i * bw + bw / 2, ly = h - pad - (d.requests / max) * (h - 2 * pad);
      if (i === 0) svg._pts = []; svg._pts.push([lx, ly]);
    }
  });
  const pts = svg._pts;
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  el("path", { d, fill: "none", stroke: "#60a5fa", "stroke-width": 2 }, svg);
}

function latencyChart() {
  const svg = $("#latencyChart"); svg.innerHTML = "";
  const w = 340, h = 120, pad = 6, max = Math.max(...latencyData.map(d => d.p95)) * 1.15;
  const step = (w - 2 * pad) / (latencyData.length - 1);
  const g = el("linearGradient", { id: "latg", x1: 0, y1: 0, x2: 0, y2: 1 }, svg);
  el("stop", { offset: "0%", "stop-color": "#a78bfa", "stop-opacity": 0.5 }, g);
  el("stop", { offset: "100%", "stop-color": "#a78bfa", "stop-opacity": 0 }, g);
  const p95 = latencyData.map((d, i) => `${i ? "L" : "M"}${(pad + i * step).toFixed(1)} ${(h - pad - (d.p95 / max) * (h - 2 * pad)).toFixed(1)}`).join(" ");
  el("path", { d: p95 + ` L${w - pad} ${h - pad} L${pad} ${h - pad} Z`, fill: "url(#latg)" }, svg);
  const avg = latencyData.map((d, i) => `${i ? "L" : "M"}${(pad + i * step).toFixed(1)} ${(h - pad - (d.avg / max) * (h - 2 * pad)).toFixed(1)}`).join(" ");
  el("path", { d: avg, fill: "none", stroke: "#fbbf24", "stroke-width": 2 }, svg);
  el("line", { x1: pad, y1: h - pad, x2: w - pad, y2: h - pad, stroke: css("--grid") }, svg);
}

function pieChart() {
  const svg = $("#pieChart"); svg.innerHTML = "";
  const total = categories.reduce((s, c) => s + c.value, 0);
  let ang = -Math.PI / 2;
  const cx = 80, cy = 80, rO = 62, rI = 34;
  categories.forEach((c) => {
    const a = (c.value / total) * Math.PI * 2;
    const x1 = cx + rO * Math.cos(ang), y1 = cy + rO * Math.sin(ang);
    const x2 = cx + rO * Math.cos(ang + a), y2 = cy + rO * Math.sin(ang + a);
    const xi2 = cx + rI * Math.cos(ang + a), yi2 = cy + rI * Math.sin(ang + a);
    const xi1 = cx + rI * Math.cos(ang), yi1 = cy + rI * Math.sin(ang);
    const large = a > Math.PI ? 1 : 0;
    el("path", {
      d: `M${x1} ${y1} A${rO} ${rO} 0 ${large} 1 ${x2} ${y2} L${xi2} ${yi2} A${rI} ${rI} 0 ${large} 0 ${xi1} ${yi1} Z`,
      fill: c.color, stroke: "none",
    }, svg);
    ang += a;
  });
  $("#pieLegend").innerHTML = categories.map((c) =>
    `<span><i style="background:${c.color}"></i>${c.name}</span>`).join("");
}

function radialChart() {
  const svg = $("#radialChart"); svg.innerHTML = "";
  const cx = 80, cy = 90, rO = 78, maxV = 100;
  radial.forEach((r, i) => {
    const rI = rO - (i + 1) * 24;
    el("path", { d: arc(cx, cy, rI, rO, 180, 180 * (100 / maxV)), fill: r.color }, svg);
    el("path", { d: arc(cx, cy, rI, rI + 6, 180, 180), fill: css("--grid") }, svg);
  });
  $("#radialLegend").innerHTML = radial.map((r) =>
    `<span><i style="background:${r.color}"></i>${r.name} ${r.value}%</span>`).join("");
}
function arc(cx, cy, rI, rO, startDeg, sweepDeg) {
  const a0 = (startDeg - 180) * Math.PI / 180, a1 = (startDeg + sweepDeg - 180) * Math.PI / 180;
  const x0 = cx + rO * Math.cos(a0), y0 = cy + rO * Math.sin(a0);
  const x1 = cx + rO * Math.cos(a1), y1 = cy + rO * Math.sin(a1);
  const xi1 = cx + rI * Math.cos(a1), yi1 = cy + rI * Math.sin(a1);
  const xi0 = cx + rI * Math.cos(a0), yi0 = cy + rI * Math.sin(a0);
  const large = sweepDeg > 180 ? 1 : 0;
  return `M${x0} ${y0} A${rO} ${rO} 0 ${large} 1 ${x1} ${y1} L${xi1} ${yi1} A${rI} ${rI} 0 ${large} 0 ${xi0} ${yi0} Z`;
}

function radarChart() {
  const svg = $("#radarChart"); svg.innerHTML = "";
  const cx = 85, cy = 75, R = 58;
  const pt = (i, frac) => {
    const a = -Math.PI / 2 + (i / radarData.length) * Math.PI * 2;
    return [cx + R * frac * Math.cos(a), cy + R * frac * Math.sin(a)];
  };
  [0.33, 0.66, 1].forEach((f) => {
    el("polygon", {
      points: radarData.map((_, i) => pt(i, f).map(n => n.toFixed(1)).join(",")).join(" "),
      fill: "none", stroke: css("--grid"), "stroke-width": 1,
    }, svg);
  });
  radarData.forEach((_, i) => {
    const [x, y] = pt(i, 1);
    el("line", { x1: cx, y1: cy, x2: x, y2: y, stroke: css("--grid") }, svg);
    const [tx, ty] = pt(i, 1.22);
    const t = el("text", { x: tx, y: ty + 3, fill: css("--dim"), "font-size": 8, "text-anchor": "middle" }, svg);
    t.textContent = radarData[i].metric;
  });
  [["a", "#60a5fa", 0.35], ["b", "#f87171", 0.15]].forEach(([key, color, opacity]) => {
    el("polygon", {
      points: radarData.map((d, i) => pt(i, d[key] / 100).map(n => n.toFixed(1)).join(",")).join(" "),
      fill: color, "fill-opacity": opacity, stroke: color, "stroke-width": 1.5,
    }, svg);
  });
}

function scatterChart() {
  const svg = $("#scatterChart"); svg.innerHTML = "";
  const w = 170, h = 150, pad = 8;
  el("line", { x1: pad, y1: h - pad, x2: w - pad, y2: h - pad, stroke: css("--grid") }, svg);
  el("line", { x1: pad, y1: pad, x2: pad, y2: h - pad, stroke: css("--grid") }, svg);
  scatter.forEach((d) => {
    el("circle", {
      cx: pad + (d.x / 500) * (w - 2 * pad), cy: h - pad - (d.y / 900) * (h - 2 * pad),
      r: 2.5, fill: d.blocked ? "#f87171" : "#34d399", "fill-opacity": 0.7,
    }, svg);
  });
}

function netChart() {
  const values = Array.from({ length: 30 }, () => Math.max(5, rand(30, 160)));
  areaPath("#netChart", values, 340, 80, 4, "#34d399", true);
}

/* ---------- lists ---------- */

function renderRequests() {
  const hosts = ["api.example.com", "cdn.provider.net", "ads.tracker.io", "fonts.gstatic.com", "img.cdn.io"];
  const types = ["XHR", "Script", "Img", "Font", "Doc"];
  const reqs = Array.from({ length: 10 }, (_, i) => ({
    host: hosts[(i + state.tick) % 5], type: types[i % 5],
    ms: Math.round(rand(12, 340)), size: Math.round(rand(1, 240)),
    status: Math.random() > 0.2 ? 200 : 403,
  }));
  $("#reqCount").textContent = reqs.length;
  $("#reqList").innerHTML = reqs.map((r) => `
    <div class="reqrow">
      <span class="code ${r.status === 200 ? "ok" : "block"}">${r.status}</span>
      <span class="host">${r.host}</span>
      <span style="color:var(--dim)">${r.type}</span>
      <span style="width:34px;text-align:right">${r.size}kB</span>
      <span class="bar"><i style="width:${Math.min(100, r.ms / 3.5)}%;background:${r.ms > 250 ? "#f87171" : "#60a5fa"}"></i></span>
      <span style="width:38px;text-align:right;color:var(--dim)">${r.ms}ms</span>
    </div>`).join("");
}

function renderRules() {
  $("#ruleList").innerHTML = rules.map((r) => `
    <div class="rulerow">
      <span>${r.label}</span>
      <button class="switch ${r.on ? "on" : ""}" data-rule="${r.key}" role="switch" aria-checked="${r.on}"></button>
    </div>`).join("");
  $$(".switch").forEach((b) => b.addEventListener("click", () => {
    const r = rules.find((x) => x.key === b.dataset.rule);
    r.on = !r.on; renderRules();
  }));
}

const logs = [];
function pushLog() {
  const l = pick(logSeed);
  logs.unshift({ id: state.tick * 10 + Math.floor(rand(0, 9)), kind: l[0], host: l[1], info: l[2] });
  if (logs.length > 30) logs.pop();
  renderLogs();
}
function renderLogs() {
  const items = logs.filter((l) => state.filter === "all" || l.kind === state.filter);
  $("#logList").innerHTML = items.map((l) => `
    <div class="logrow">
      <span class="logkind ${l.kind}">${l.kind}</span>
      <span class="host">${l.host}</span>
      <span class="info">${l.info}</span>
    </div>`).join("");
}

function updateStats() {
  state.requests += Math.round(rand(3, 12));
  state.blocked += Math.round(rand(0, 5));
  $("#statRequests").textContent = state.requests.toLocaleString();
  $("#statBlocked").textContent = state.blocked.toLocaleString();
  $("#statRatio").textContent = Math.round((state.blocked / state.requests) * 100) + "%";
  $("#tickCounter").textContent = state.tick + " ticks";
}

/* ---------- wiring ---------- */

document.body.dataset.theme = "dark";
if (window.innerWidth > 500) document.body.style.width = "auto"; // full-page mode

$$(".tab").forEach((t) => t.addEventListener("click", () => {
  $$(".tab").forEach((x) => x.classList.remove("active"));
  $$(".panel").forEach((x) => x.classList.remove("active"));
  t.classList.add("active");
  $("#tab-" + t.dataset.tab).classList.add("active");
}));

$("#themeBtn").addEventListener("click", () => {
  const dark = document.body.dataset.theme === "dark";
  document.body.dataset.theme = dark ? "light" : "dark";
  trafficChart(); latencyChart(); pieChart(); radialChart(); radarChart(); scatterChart();
});

$("#pauseBtn").addEventListener("click", (e) => {
  state.paused = !state.paused;
  e.currentTarget.classList.toggle("live", !state.paused);
  e.currentTarget.textContent = state.paused ? "paused" : "\u25CF live";
});

$("#settingsBtn").addEventListener("click", () => $("#dialogOverlay").classList.remove("hidden"));
$("#cancelSettings").addEventListener("click", () => $("#dialogOverlay").classList.add("hidden"));
$("#saveSettings").addEventListener("click", () => $("#dialogOverlay").classList.add("hidden"));

$$("#logFilters .chip").forEach((c) => c.addEventListener("click", () => {
  $$("#logFilters .chip").forEach((x) => x.classList.remove("active"));
  c.classList.add("active");
  state.filter = c.dataset.filter;
  renderLogs();
}));

$("#addRuleBtn").addEventListener("click", () => {
  const v = $("#domainInput").value.trim();
  if (!v) { $("#domainInput").focus(); return; }
  rules.push({ key: "d" + Date.now(), label: `${$("#actionSelect").value} ${v}`, on: true });
  $("#domainInput").value = "";
  renderRules();
});

const aggrNames = ["Off", "Balanced", "Strict", "Paranoid"];
$("#aggr").addEventListener("input", (e) => { $("#aggrLbl").textContent = aggrNames[e.target.value]; });

/* initial render */
updateStats(); trafficChart(); latencyChart(); pieChart(); radialChart();
radarChart(); scatterChart(); netChart(); renderRequests(); renderRules();
for (let i = 0; i < 6; i++) pushLog();

setInterval(() => {
  if (state.paused) return;
  state.tick++;
  state.live.push(rand(60, 300)); state.live.shift();
  areaPath("#liveChart", state.live, 340, 80, 4, "#60a5fa", true);
  updateStats(); renderRequests();
  if (Math.random() > 0.4) pushLog();
}, 1200);

setInterval(() => { if (!state.paused) netChart(); }, 3000);

areaPath("#liveChart", state.live, 340, 80, 4, "#60a5fa", true);
