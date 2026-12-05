// Tracked PDFs and tracked links: their lists, detail pages and the PDF viewer.

import { esc, ago } from "../util.js";
import { classifyAgent } from "../tracking.js";
import { STYLE } from "./style.js";
import { when, fmtDur, fmtSize, copyField, shell, metrics } from "./shared.js";

export function docsPage({ user, base, docs, notice = "", created = null }) {
  const createdBox = created ? `<div class="note ok"><b>${esc(created.filename)} is ready.</b> Share this link anywhere.
      <div style="margin-top:10px">${copyField(created.url)}</div></div>` : "";
  const rows = docs.length ? docs.map(d => `<tr class="row" data-href="/docs/${d.id}">
      <td><div class="t1">${esc(d.filename)}</div><div class="t2">${fmtSize(d.size)}${d.pages ? ` · ${d.pages} page${d.pages > 1 ? "s" : ""}` : ""}</div></td>
      <td class="r num">${d.views || "<span class='faint'>0</span>"}</td>
      <td class="r num">${d.seconds ? fmtDur(d.seconds) : "—"}</td>
      <td class="r time">${d.last_view ? esc(ago(d.last_view)) : "—"}</td>
      <td><div class="actions"><button class="btn sm" type="button" onclick="navigator.clipboard.writeText('${esc(base)}/${esc(d.token)}');this.textContent='Copied'">Copy link</button></div></td></tr>`).join("")
    : `<tr><td colspan="5"><div class="empty"><b>No documents yet.</b> Attach a PDF in Gmail as usual and it is tracked when you send, or upload one here to share a link.</div></td></tr>`;
  const body = `
  <div class="head"><div><h1>Documents</h1><div class="meta">Share a PDF and see who opens it, for how long, and which pages they read.</div></div></div>
  ${notice}${createdBox}
  <div class="panel"><div class="ph"><h2>Upload a PDF</h2></div>
    <form class="pb upload" method="post" action="/docs/upload" enctype="multipart/form-data">
      <input type="file" name="file" accept="application/pdf,.pdf" required>
      <button class="btn primary" type="submit">Upload</button>
      <span class="hint" style="margin:0">Up to 15 MB.</span>
    </form></div>
  <div class="panel"><div class="ph"><h2>Your documents<span class="count">${docs.length}</span></h2><span class="sp"></span>
    ${docs.length ? `<a class="btn sm" href="/docs.csv" download>Download CSV</a>` : ""}</div>
    <div style="overflow-x:auto"><table><thead><tr><th>Document</th><th class="r">Views</th><th class="r">Time viewed</th><th class="r">Last viewed</th><th></th></tr></thead>
    <tbody>${rows}</tbody></table></div></div>`;
  return shell("Documents", body, "Documents", user);
}

export function docPage({ user, base, doc, views }) {
  const real = views.filter(v => !v.is_self);
  const total = real.reduce((a, v) => a + v.seconds, 0);
  const perPage = {};
  for (const v of real) for (const [pg, sec] of Object.entries(JSON.parse(v.pages_json || "{}"))) perPage[pg] = (perPage[pg] || 0) + sec;
  const nPages = doc.pages || Math.max(0, ...Object.keys(perPage).map(Number));
  const maxSec = Math.max(1, ...Object.values(perPage));
  const chart = nPages ? `<ul class="pages-chart">${Array.from({ length: nPages }, (_, i) => i + 1).map(pg =>
      `<li><span class="muted">Page ${pg}</span><div class="bar"><i style="width:${Math.round((100 * (perPage[pg] || 0)) / maxSec)}%"></i></div><span class="s">${perPage[pg] ? fmtDur(perPage[pg]) : "—"}</span></li>`).join("")}</ul>`
    : `<div class="empty">Page times appear after the first view.</div>`;
  const rows = views.length ? views.map(v => {
    const seen = Object.keys(JSON.parse(v.pages_json || "{}")).length;
    const who = v.is_self ? "You" : esc(v.to_name || v.to_addr || "Someone");
    return `<tr class="${v.is_self ? "dim" : ""}">
      <td><div class="t1">${who}${v.is_self ? ' &nbsp;<span class="tag">not counted</span>' : ""}</div>${v.to_addr && !v.is_self ? `<div class="t2">${esc(v.to_addr)}</div>` : ""}</td>
      <td class="num">${fmtDur(v.seconds)}</td>
      <td class="num">${seen}${nPages ? ` of ${nPages}` : ""}</td>
      <td>${esc(v.geo || "—")}</td>
      <td class="r time">${when(v.ts, "short")}</td></tr>`;
  }).join("") : `<tr><td colspan="5"><div class="empty">Nobody has opened this document yet.</div></td></tr>`;
  const body = `
  <div class="crumb"><a href="/docs">Documents</a> &nbsp;/&nbsp; ${esc(doc.filename)}</div>
  <div class="head"><div><h1>${esc(doc.filename)}</h1>
    <div class="meta">${fmtSize(doc.size)}${doc.pages ? ` · ${doc.pages} pages` : ""} · uploaded ${when(doc.created_at, "short")}</div></div>
    <div class="actions"><a class="btn sm" href="/d/${esc(doc.token)}" target="_blank" rel="noreferrer">Open</a>
      <form class="inline" method="post" action="/docs/${doc.id}/delete"><button class="btn sm danger" type="submit"
        onclick="return confirm('Delete this document? Anyone with the link will see that it is no longer available.')">Delete</button></form></div></div>
  <div style="margin-bottom:24px">${copyField(`${base}/${doc.token}`)}</div>
  ${metrics([
    { k: "Views", v: real.length },
    { k: "Total time", v: fmtDur(total) },
    { k: "Average per view", v: real.length ? fmtDur(total / real.length) : "—" },
    { k: "Last viewed", v: when(real.length ? real[0].ts : null, "short"), small: true },
  ])}
  <div class="cols even">
    <div class="panel"><div class="ph"><h2>Views<span class="count">${views.length}</span></h2></div>
      <div style="overflow-x:auto"><table><thead><tr><th>Viewer</th><th>Time</th><th>Pages</th><th>Location</th><th class="r">When</th></tr></thead><tbody>${rows}</tbody></table></div></div>
    <div class="panel"><div class="ph"><h2>Time per page</h2></div>${chart}</div>
  </div>`;
  return shell(doc.filename, body, "Documents", user);
}

export function docViewer({ doc, token, r, allowDownload }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(doc.filename)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<meta name="color-scheme" content="dark"><style>
  /* Modelled on Gmail's attachment preview: dark backdrop, slim top bar, pages floating in the middle. */
  * { box-sizing:border-box; }
  html, body { margin:0; background:#3c3c3c; color:#e8eaed; font:14px/1.4 Roboto, "Segoe UI", Arial, sans-serif; }
  .vbar { position:fixed; top:0; left:0; right:0; z-index:5; display:flex; align-items:center; gap:12px; height:56px; padding:0 16px 0 20px;
          background:linear-gradient(rgba(0,0,0,.72), rgba(0,0,0,.55)); }
  .vbar .ic { flex:none; display:inline-block; background:#d93025; color:#fff; font:bold 9px/14px Arial, sans-serif; padding:1px 4px; border-radius:2px; }
  .vbar .f { font-size:15px; color:#fff; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .vbar .sp { flex:1; }
  .vbar a.ib { display:grid; place-items:center; width:40px; height:40px; border-radius:50%; color:#e8eaed; }
  .vbar a.ib:hover { background:rgba(255,255,255,.12); }
  .vbar svg { width:22px; height:22px; }
  #pages { padding:76px 16px 72px; display:flex; flex-direction:column; align-items:center; gap:14px; }
  canvas.pg { display:block; background:#fff; box-shadow:0 2px 10px rgba(0,0,0,.55); max-width:100%; }
  .count { position:fixed; left:50%; bottom:18px; transform:translateX(-50%); z-index:5; padding:7px 14px; border-radius:18px;
           background:rgba(0,0,0,.72); color:#e8eaed; font-size:13px; white-space:nowrap; }
  .count:empty { display:none; }
  .state { text-align:center; color:#bdc1c6; padding:80px 20px; }
</style></head><body>
<div class="vbar"><span class="ic">PDF</span><span class="f">${esc(doc.filename)}</span><span class="sp"></span>
  ${allowDownload ? `<a class="ib" href="/d/${esc(token)}/file?dl=1" title="Download" aria-label="Download"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z"/></svg></a>` : ""}</div>
<div class="count" id="count"></div>
<div id="pages"><div class="state" id="state">Loading…</div></div>
<script type="module">
import * as pdfjs from "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs";
pdfjs.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";
const TOKEN = ${JSON.stringify(token)}, R = ${JSON.stringify(r || null)};
const wrap = document.getElementById("pages");
let view = null, pending = {}, pages = 0, current = 1;
const ratios = new Map();
const io = new IntersectionObserver(es => {
  es.forEach(e => ratios.set(+e.target.dataset.page, e.intersectionRatio));
  let best = current, bv = -1; ratios.forEach((v, k) => { if (v > bv) { bv = v; best = k; } }); current = best;
  if (pages > 1) document.getElementById("count").textContent = "Page " + current + " of " + pages;
}, { threshold: [0, .25, .5, .75, 1] });
async function send(beacon) {
  const body = JSON.stringify({ view, r: R, pages, secs: pending }); pending = {};
  if (beacon && view && navigator.sendBeacon) { navigator.sendBeacon("/d/" + TOKEN + "/beat", body); return; }
  try {
    const res = await fetch("/d/" + TOKEN + "/beat", { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } });
    const d = await res.json(); if (d.view) view = d.view;
  } catch (e) {}
}
try {
  const pdf = await pdfjs.getDocument("/d/" + TOKEN + "/file").promise;
  pages = pdf.numPages;
  if (pages > 1) document.getElementById("count").textContent = "Page 1 of " + pages;
  document.getElementById("state").remove();
  const dpr = window.devicePixelRatio || 1;
  for (let i = 1; i <= pages; i++) {
    const page = await pdf.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const width = Math.min(wrap.clientWidth - 32, 816);
    const vp = page.getViewport({ scale: (width / base.width) * dpr });
    const c = document.createElement("canvas");
    c.className = "pg"; c.dataset.page = i; c.width = vp.width; c.height = vp.height;
    c.style.width = vp.width / dpr + "px"; c.style.height = vp.height / dpr + "px";
    wrap.appendChild(c); io.observe(c);
    await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
    if (i === 1) {
      send();
      setInterval(() => { if (document.visibilityState === "visible" && document.hasFocus()) pending[current] = (pending[current] || 0) + 1; }, 1000);
      setInterval(() => { if (Object.keys(pending).length) send(); }, 10000);
      addEventListener("pagehide", () => send(true));
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") send(true); });
    }
  }
} catch (e) {
  const st = document.getElementById("state"); if (st) st.textContent = "This document couldn't be displayed.";
}
</script></body></html>`;
}

export function docMissing() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Document unavailable</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">${STYLE}</head><body>
<div class="auth"><div class="box" style="text-align:center"><h1>This document is no longer available</h1>
<p class="lead">The person who shared it may have removed it.</p></div></div></body></html>`;
}

// ---------- tracked links ----------
export function linksPage({ user, base, links, notice = "", created = null, form = {} }) {
  const createdBox = created ? `<div class="note ok"><b>Link created.</b> Share it anywhere: messages, LinkedIn, your résumé.
      <div style="margin-top:10px">${copyField(`${base}/${created.token}`)}</div></div>` : "";
  const rows = links.length ? links.map(l => `<tr class="row" data-href="/links/${l.id}">
      <td><div class="t1">${esc(l.label || l.url.replace(/^https?:\/\//, ""))}</div><div class="t2">${esc(base.replace(/^https?:\/\//, ""))}/${esc(l.token)} → ${esc(l.url.replace(/^https?:\/\//, ""))}</div></td>
      <td class="r num">${l.clicks || "<span class='faint'>0</span>"}</td>
      <td class="r time">${l.last_click ? esc(ago(l.last_click)) : "—"}</td>
      <td><div class="actions"><button class="btn sm" type="button" onclick="navigator.clipboard.writeText('${esc(base)}/${esc(l.token)}');this.textContent='Copied'">Copy link</button></div></td></tr>`).join("")
    : `<tr><td colspan="4"><div class="empty"><b>No tracked links yet.</b> Make one above and share it anywhere.</div></td></tr>`;
  const body = `
  <div class="head"><div><h1>Links</h1><div class="meta">Short links you can share anywhere, with every click recorded. Links inside your emails are tracked when you switch on Track clicks.</div></div></div>
  ${notice}${createdBox}
  <div class="panel"><div class="ph"><h2>New tracked link</h2></div>
    <form class="pb" method="post" action="/links" style="display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) auto;gap:10px;align-items:center">
      <input type="text" name="url" required placeholder="https://example.com/your-page" value="${esc(form.url || "")}">
      <input type="text" name="label" placeholder="Label (optional)" value="${esc(form.label || "")}">
      <button class="btn primary" type="submit">Create link</button>
    </form></div>
  <div class="panel"><div class="ph"><h2>Your links<span class="count">${links.length}</span></h2><span class="sp"></span>
    ${links.length ? `<a class="btn sm" href="/links.csv" download>Download CSV</a>` : ""}</div>
    <div style="overflow-x:auto"><table><thead><tr><th>Link</th><th class="r">Clicks</th><th class="r">Last click</th><th></th></tr></thead>
    <tbody>${rows}</tbody></table></div></div>`;
  return shell("Links", body, "Links", user);
}

export function linkPage({ user, base, link, clicks, prefs }) {
  const real = clicks.filter(c => !c.is_bot);
  if (prefs && !prefs.show_automated) clicks = real;
  const unique = new Set(real.map(c => c.ip)).size;
  const rows = clicks.length ? clicks.map(c => `<tr class="${c.is_bot ? "dim" : ""}">
      <td>${c.is_bot ? 'Security scanner &nbsp;<span class="tag">not counted</span>' : "Clicked"}</td>
      <td>${esc(classifyAgent(c.user_agent))}</td><td>${esc(c.geo || "—")}</td>
      <td class="r time">${when(c.ts, "short")}</td></tr>`).join("")
    : `<tr><td colspan="4"><div class="empty">No clicks yet.</div></td></tr>`;
  const body = `
  <div class="crumb"><a href="/links">Links</a> &nbsp;/&nbsp; ${esc(link.label || link.token)}</div>
  <div class="head"><div><h1>${esc(link.label || link.url.replace(/^https?:\/\//, ""))}</h1>
    <div class="meta">Goes to <a class="link" href="${esc(link.url)}" target="_blank" rel="noreferrer">${esc(link.url)}</a> · created ${when(link.created_at, "short")}</div></div>
    <form class="inline" method="post" action="/links/${link.id}/delete"><button class="btn sm danger" type="submit"
      onclick="return confirm('Delete this link? It will stop working for anyone who has it.')">Delete</button></form></div>
  <div style="margin-bottom:24px">${copyField(`${base}/${link.token}`)}</div>
  ${metrics([
    { k: "Clicks", v: real.length },
    { k: "Unique visitors", v: unique },
    { k: "First click", v: when(real.length ? real[real.length - 1].ts : null, "short"), small: true },
    { k: "Last click", v: when(real.length ? real[0].ts : null, "short"), small: true },
  ])}
  <div class="panel"><div class="ph"><h2>Clicks<span class="count">${clicks.length}</span></h2></div>
    <div style="overflow-x:auto"><table><thead><tr><th>Event</th><th>Client</th><th>Location</th><th class="r">When</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
  return shell(link.label || "Link", body, "Links", user);
}
