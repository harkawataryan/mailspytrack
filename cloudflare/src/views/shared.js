// Pieces every page uses: the page shell, the live-update script, and small formatters.

import { esc, now } from "../util.js";
import { markSVG } from "../../../brand/logo-mark.js";
import { STYLE } from "./style.js";

export const MARK = markSVG("mk");


export const SEARCH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

// Rendered as UTC, converted to local time in the browser.
export function when(ts, style = "full") {
  if (!ts || ts < 0) return "—";
  const iso = new Date(ts * 1000).toISOString();
  return `<time data-ts="${ts}" data-style="${style}">${iso.slice(0, 16).replace("T", " ")} UTC</time>`;
}

export function shortAgo(ts) {
  if (!ts) return "";
  const d = Math.floor(now() - ts);
  if (d < 60) return "now";
  if (d < 3600) return `${Math.floor(d / 60)}m`;
  if (d < 86400) return `${Math.floor(d / 3600)}h`;
  if (d < 86400 * 7) return `${Math.floor(d / 86400)}d`;
  return when(ts, "day");
}

export const SCRIPT_COMMON = `<script>
document.querySelectorAll("time[data-ts]").forEach(function (el) {
  var d = new Date(parseFloat(el.dataset.ts) * 1000);
  var s = el.dataset.style;
  var o = s === "short" ? { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }
        : s === "day" ? { month: "short", day: "numeric" }
        : { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" };
  el.textContent = d.toLocaleString(undefined, o);
  el.title = d.toLocaleString();
});
document.addEventListener("click", function (e) {
  var tr = e.target.closest && e.target.closest("tr.row[data-href]");
  if (tr && !e.target.closest("a,button,form")) location.href = tr.dataset.href;
});
</script>`;

export function liveScript(maxAlert, onlyEmailId = null, prefs = null) {
  const kinds = prefs ? Object.keys(prefs.notify).filter(k => prefs.notify[k]) : null;
  return `<div id="toast"></div><script>
(function () {
  var last = ${Number(maxAlert) || 0};
  var only = ${onlyEmailId === null ? "null" : Number(onlyEmailId)};
  var kinds = ${JSON.stringify(kinds)};
  function toast(msg) {
    var el = document.createElement("div"); el.className = "toast"; el.textContent = msg;
    document.getElementById("toast").appendChild(el);
    setTimeout(function () { el.style.transition = "opacity .4s"; el.style.opacity = 0; }, 6000);
    setTimeout(function () { el.remove(); }, 6500);
  }
  async function poll() {
    if (document.hidden) return;
    try {
      var r = await fetch("/live?since=" + last, { credentials: "same-origin" });
      if (!r.ok) return;
      var d = await r.json();
      if (!d.alerts.length) return;
      last = d.max;
      var mine = d.alerts.filter(function (a) { return only === null || a.email_id === only; });
      mine.forEach(function (a) { if (!kinds || kinds.indexOf(a.kind) >= 0) toast(a.message); });
      if (mine.length) setTimeout(function () { if (window.__mailspyRefresh) window.__mailspyRefresh(); else location.reload(); }, 3500);
    } catch (e) {}
  }
  setInterval(poll, 10000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) poll(); });
})();
</script>`;
}

export function themeOf(user) {
  const t = user && user.theme;
  return t === "light" || t === "dark" ? t : "";
}

export function fmtDur(sec) {
  const s = Math.round(sec || 0);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60), r = s % 60;
  if (m < 60) return r ? `${m}m ${r}s` : `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

export function fmtSize(b) {
  return b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
}

export function copyField(text) {
  return `<div class="copy-in"><input type="text" readonly value="${esc(text)}" onclick="this.select()">
    <button class="btn sm" type="button" onclick="navigator.clipboard.writeText(this.previousElementSibling.value);this.textContent='Copied'">Copy</button></div>`;
}

export function shell(title, body, active = "", user = null) {
  const theme = themeOf(user);
  // Main sections only. Documents, Links and Tracked HTML still exist at their
  // addresses (and are linked from the pages that use them), just not up here.
  const items = [["/", "Emails"], ["/people", "People"], ["/find", "Find"], ["/templates", "Templates"], ["/report", "Report"]];
  const nav = items.map(([h, n]) => `<a href="${h}" class="${active === n ? "on" : ""}">${n}</a>`).join("");
  const initial = user ? esc(String(user.name || user.email || "?").trim().charAt(0).toUpperCase()) : "";
  const account = user ? `
    <details class="acct">
      <summary aria-label="Account menu" title="${esc(user.email)}"><span class="av">${initial}</span></summary>
      <div class="menu" role="menu">
        <div class="me">${user.name ? `<b>${esc(user.name)}</b>` : ""}<span>${esc(user.email)}</span></div>
        <a href="/logout" role="menuitem">Sign out</a>
      </div>
    </details>` : `<a href="/logout">Sign out</a>`;
  return `<!doctype html><html lang="en"${theme ? ` data-theme="${theme}"` : ""}><head><meta charset="utf-8"><title>${esc(title)} · MailSpy</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<meta name="color-scheme" content="${theme || "light dark"}">${STYLE}</head><body>
<header class="hd"><div class="hd-in">
  <a class="logo" href="/">${MARK}<span>MailSpy</span></a>
  <nav>${nav}</nav>
  <div class="hd-r">
    ${user && user.is_admin ? `<a href="/admin" class="${active === "Admin" ? "on" : ""}">Admin</a>` : ""}
    <a href="/settings" class="${active === "Settings" ? "on" : ""}">Settings</a>
    ${account}
  </div>
</div></header>
<script>
document.addEventListener("click", function (e) {
  document.querySelectorAll("details.acct[open]").forEach(function (d) { if (!d.contains(e.target)) d.removeAttribute("open"); });
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") document.querySelectorAll("details.acct[open]").forEach(function (d) { d.removeAttribute("open"); });
});
</script>
<main>${body}</main>${SCRIPT_COMMON}</body></html>`;
}

export function status(e) {
  const s = e.scheduled_at;
  if (s && s > now()) return `<span class="st sched">Scheduled <span class="d">${when(s, "short")}</span></span>`;
  if (s === -1) return `<span class="st sched">Scheduled</span>`;
  if (e.replied_at) return `<span class="st reply" title="${esc(`${e.replied_by || "They"} replied`)}">Replied <span class="d">${shortAgo(e.replied_at)}</span></span>`;
  if (e.opens > 0) return `<span class="st open">Opened</span>`;
  return `<span class="st">Not opened</span>`;
}

export function metrics(items) {
  return `<div class="metrics"${items.length !== 4 ? ` style="--n:${items.length}"` : ""}>${items.map(m => `<div class="metric"><div class="k">${esc(m.k)}</div>
    <div class="v${m.small ? " sm" : ""}">${m.v}</div>${m.n ? `<div class="n">${m.n}</div>` : ""}</div>`).join("")}</div>`;
}

export function recipient(e) {
  return esc(e.to_name ? `${e.to_name} · ${e.to_addr}` : e.to_addr);
}

export const personHref = addr => `/people/${encodeURIComponent(String(addr || "").trim().toLowerCase())}`;
export const companyHref = key => `/companies/${encodeURIComponent(key)}`;

// ---- activity list ----
// ---- pages ----
// What happened last to an email, for the list's "Last activity" column.
export function lastActivity(e, t = Date.now() / 1000) {
  const sent = e.sent_at || (e.scheduled_at > 0 ? e.scheduled_at : e.created_at);
  if (e.scheduled_at === -1 || (e.scheduled_at > 0 && e.scheduled_at > t)) return { what: "Scheduled", ts: null };
  const all = [["Replied", e.replied_at], ["Clicked", e.last_click], ["Opened", e.last_open], ["Sent", sent]]
    .filter(([, ts]) => ts > 0).sort((a, b) => b[1] - a[1]);
  return all.length ? { what: all[0][0], ts: all[0][1] } : { what: "", ts: null };
}
