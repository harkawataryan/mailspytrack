// People and Companies pages.

import { esc, ago } from "../util.js";
import { OPEN_PATTERN_JS } from "../people.js";
import { SEARCH_ICON, when, shell, status, metrics, personHref, companyHref } from "./shared.js";

// ---- people and companies ----
export const zero = n => n || "<span class='faint'>0</span>";
export const agoCell = ts => `<td class="r time" data-sort="${Math.round(ts || 0)}">${ts ? esc(ago(ts)) : "—"}</td>`;
export const pctOf = (n, of) => (of ? `${Math.round((100 * n) / of)}%` : "0%");
export const opensAttr = p => p.opens.map(t => Math.round(t)).join(",");

// Sortable columns, search, and "usually opens" worked out in the viewer's time zone.
export const PEOPLE_SCRIPT = `<script>
(function () {
  ${OPEN_PATTERN_JS}
  function hoursOf(el) {
    return (el.dataset.opens ? el.dataset.opens.split(",") : []).map(function (t) { return new Date(t * 1000).getHours(); });
  }
  document.querySelectorAll("td[data-opens]").forEach(function (el) {
    var h = hoursOf(el), w = usualWindow(h);
    if (w) { el.textContent = hourRange(w.start); el.dataset.sort = w.start; el.title = w.n + " of " + w.total + " opens"; }
    else el.title = h.length < 3 ? "Not enough opens yet" : "No clear pattern yet";
  });
  var chart = document.getElementById("hours");
  if (chart) {
    var h = hoursOf(chart), w = usualWindow(h), c = [], max = 1, i;
    for (i = 0; i < 24; i++) c.push(0);
    h.forEach(function (x) { c[x]++; });
    c.forEach(function (n) { if (n > max) max = n; });
    chart.innerHTML = c.map(function (n, i) {
      return '<i class="' + (n ? "" : "z") + '" style="height:' + (n ? Math.max(8, Math.round(100 * n / max)) : 3) + '%" title="' +
        ((i % 12) || 12) + (i < 12 ? " AM" : " PM") + ": " + n + (n === 1 ? " open" : " opens") + '"></i>';
    }).join("");
    var u = document.getElementById("usual");
    if (u) u.textContent = w ? "Usually opens " + hourRange(w.start) : h.length < 3 ? "Not enough opens yet to see a pattern" : "No clear pattern yet";
    var n = document.getElementById("usual-n");
    if (n && w) n.textContent = w.n + " of " + w.total + " opens, your local time";
  }
  var t = document.querySelector("table.sortable"); if (!t) return;
  var tb = t.tBodies[0], rows = [].slice.call(tb.querySelectorAll("tr.row")), q = document.getElementById("q");
  function apply() {
    var s = q ? q.value.trim().toLowerCase() : "", shown = 0;
    rows.forEach(function (r) { var ok = !s || r.dataset.q.indexOf(s) >= 0; r.hidden = !ok; if (ok) shown++; });
    var none = document.getElementById("none"); if (none) none.hidden = shown > 0;
  }
  if (q) {
    q.addEventListener("input", apply);
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement !== q && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
      if (e.key === "Escape" && document.activeElement === q) { q.value = ""; apply(); q.blur(); }
    });
  }
  [].forEach.call(t.tHead.rows[0].cells, function (th, i) {
    if (!th.classList.contains("sort")) return;
    th.addEventListener("click", function () {
      var asc = th.classList.contains("on") ? !th.classList.contains("asc") : th.dataset.type === "text";
      [].forEach.call(t.tHead.rows[0].cells, function (o) { o.classList.remove("on", "asc"); });
      th.classList.add("on"); if (asc) th.classList.add("asc");
      rows.sort(function (a, b) {
        var x = a.cells[i].dataset.sort, y = b.cells[i].dataset.sort;
        var d = th.dataset.type === "text" ? String(x).localeCompare(String(y)) : Number(x) - Number(y);
        return asc ? d : -d;
      });
      rows.forEach(function (r) { tb.appendChild(r); });
    });
  });
})();
</script>`;

export function peopleTabs(on) {
  return `<div class="seg tabs">${[["/people", "People"], ["/companies", "Companies"]]
    .map(([h, n]) => `<a href="${h}" class="${on === n ? "on" : ""}">${n}</a>`).join("")}</div>`;
}

export function searchBox(placeholder) {
  return `<div class="search">${SEARCH_ICON}<input id="q" type="text" placeholder="${esc(placeholder)}" autocomplete="off"><kbd>/</kbd></div>`;
}

export const sortTh = (label, type = "num", cls = "r") => `<th class="sort ${cls}" data-type="${type}">${label}</th>`;

// One row per person. companyName(p) labels where they work (left out on a company's own page).
export function peopleTable(people, companyName = null) {
  const rows = people.map(p => {
    const sub = [p.name ? p.addr : "", companyName ? companyName(p) : ""].filter(Boolean).join(" · ");
    return `<tr class="row" data-href="${personHref(p.addr)}" data-q="${esc(`${p.name} ${p.addr} ${companyName ? companyName(p) : ""}`.toLowerCase())}">
      <td data-sort="${esc((p.name || p.addr).toLowerCase())}"><div class="t1">${esc(p.name || p.addr)}</div>${sub ? `<div class="t2">${esc(sub)}</div>` : ""}</td>
      <td class="r num" data-sort="${p.sent}">${p.sent}</td>
      <td class="r num" data-sort="${p.open_count}"${p.open_count ? ` title="${p.open_count} open${p.open_count === 1 ? "" : "s"} across ${p.opened} of ${p.sent} email${p.sent === 1 ? "" : "s"}"` : ""}>${zero(p.open_count)}</td>
      <td class="r num" data-sort="${p.click_count}"${p.click_count ? ` title="${p.click_count} click${p.click_count === 1 ? "" : "s"} across ${p.clicked} of ${p.sent} email${p.sent === 1 ? "" : "s"}"` : ""}>${zero(p.click_count)}</td>
      <td class="r num" data-sort="${p.replied}">${p.replied ? `<span class="st reply">${p.replied}</span>` : zero(0)}</td>
      ${agoCell(p.last_contact)}${agoCell(p.last_activity)}
      <td class="r time" data-sort="-1" data-opens="${opensAttr(p)}">—</td></tr>`;
  }).join("");
  return `<div style="overflow-x:auto"><table class="sortable"><thead><tr>${sortTh("Person", "text", "")}${sortTh("Emails")}${sortTh("Opens")}
      ${sortTh("Clicks")}${sortTh("Replied")}${sortTh("Last contact")}${sortTh("Last activity")}${sortTh("Usually opens")}</tr></thead>
    <tbody>${rows}</tbody></table><div class="empty" id="none" hidden>Nobody matches.</div></div>`;
}

export const noPeople = `<div class="empty"><b>Nobody yet.</b> Everyone you send a tracked email to shows up here.</div>`;

export function peoplePage({ user, people, companies, names }) {
  const reached = people.filter(p => p.opened || p.clicked || p.replied).length;
  const replied = people.filter(p => p.replied).length;
  const companyName = p => (p.personal ? "" : names.get(p.org) || "");
  const body = `
  <div class="head"><div><h1>People</h1><div class="meta">Everyone you've emailed, and how they responded. Newest activity first; click a column to sort.</div></div>
    ${peopleTabs("People")}</div>
  ${people.length ? metrics([
    { k: "People", v: people.length },
    { k: "Companies", v: companies.filter(c => !c.personal).length },
    { k: "Opened or clicked", v: reached, n: `${pctOf(reached, people.length)} of people` },
    { k: "Replied", v: replied, n: `${pctOf(replied, people.length)} of people` },
  ]) : ""}
  <div class="panel"><div class="ph"><h2>People<span class="count">${people.length}</span></h2><span class="sp"></span>
      ${people.length ? searchBox("Search people") : ""}</div>
    ${people.length ? peopleTable(people, companyName) : noPeople}</div>
  ${PEOPLE_SCRIPT}`;
  return shell("People", body, "People", user);
}

export function companiesPage({ user, companies }) {
  const real = companies.filter(c => !c.personal);
  const rows = companies.map(c => `<tr class="row" data-href="${companyHref(c.key)}" data-q="${esc(`${c.name} ${c.domain} ${c.people.map(p => `${p.name} ${p.addr}`).join(" ")}`.toLowerCase())}">
      <td data-sort="${esc(c.personal ? "~" : c.name.toLowerCase())}"><div class="t1">${esc(c.name)}</div><div class="t2">${esc(c.personal ? "Gmail, Outlook, iCloud and other personal email" : c.domain)}</div></td>
      <td class="r num" data-sort="${c.people.length}">${c.people.length}</td>
      <td class="r num" data-sort="${c.sent}">${c.sent}</td>
      <td class="r num" data-sort="${c.opened}">${zero(c.opened)}</td>
      <td class="r num" data-sort="${c.clicked}">${zero(c.clicked)}</td>
      <td class="r num" data-sort="${c.replied}">${c.replied ? `<span class="st reply">${c.replied}</span>` : zero(0)}</td>
      ${agoCell(c.last_contact)}${agoCell(c.last_activity)}</tr>`).join("");
  const repliedCos = real.filter(c => c.replied).length;
  const body = `
  <div class="head"><div><h1>Companies</h1><div class="meta">The people you've emailed, grouped by where they work (their email domain).</div></div>
    ${peopleTabs("Companies")}</div>
  ${companies.length ? metrics([
    { k: "Companies", v: real.length },
    { k: "People", v: companies.reduce((n, c) => n + c.people.length, 0) },
    { k: "Emails", v: companies.reduce((n, c) => n + c.sent, 0) },
    { k: "Replied", v: repliedCos, n: `${pctOf(repliedCos, real.length)} of companies` },
  ]) : ""}
  <div class="panel"><div class="ph"><h2>Companies<span class="count">${real.length}</span></h2><span class="sp"></span>
      ${companies.length ? searchBox("Search companies") : ""}</div>
    ${companies.length ? `<div style="overflow-x:auto"><table class="sortable"><thead><tr>${sortTh("Company", "text", "")}${sortTh("People")}${sortTh("Emails")}
        ${sortTh("Opened")}${sortTh("Clicked")}${sortTh("Replied")}${sortTh("Last contact")}${sortTh("Last activity")}</tr></thead>
      <tbody>${rows}</tbody></table><div class="empty" id="none" hidden>No companies match.</div></div>` : noPeople}</div>
  ${PEOPLE_SCRIPT}`;
  return shell("Companies", body, "People", user);
}

export const composeUrl = addr => `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(addr)}`;

export function personPage({ user, person: p, company, emails }) {
  const rows = emails.map(e => `<tr class="row" data-href="/email/${e.id}">
      <td><div class="t1">${esc(e.subject)}</div><div class="t2">${e.scheduled_at === -1 ? "Scheduled" : when(e.scheduled_at > 0 ? e.scheduled_at : e.created_at, "short")}</div></td>
      <td>${status(e)}</td>
      <td class="r num">${zero(e.opens)}</td>
      <td class="r num">${zero(e.clicks)}</td>
      <td class="r time">${e.last_open ? esc(ago(e.last_open)) : "—"}</td></tr>`).join("");
  const companyLink = `<a class="link" href="${companyHref(company.key)}">${esc(company.name)}</a>`;
  const body = `
  <div class="crumb"><a href="/people">People</a> &nbsp;/&nbsp; ${esc(p.name || p.addr)}</div>
  <div class="head"><div><h1>${esc(p.name || p.addr)}</h1>
    <div class="meta">${p.name ? `${esc(p.addr)} · ` : ""}${companyLink}${p.last_contact ? ` · last emailed ${when(p.last_contact, "short")}` : ""}</div></div>
    <a class="btn primary" href="${esc(composeUrl(p.addr))}" target="_blank" rel="noreferrer" title="New email to ${esc(p.addr)} in Gmail">Write</a></div>
  ${metrics([
    { k: "Emails", v: p.sent },
    { k: "Opened", v: p.opened, n: `${pctOf(p.opened, p.sent)} of emails` },
    { k: "Replied", v: p.replied, n: `${pctOf(p.replied, p.sent)} of emails` },
    { k: "Last activity", v: p.last_activity ? when(p.last_activity, "short") : "—", small: true },
  ])}
  <div class="cols">
    <div class="panel"><div class="ph"><h2>Emails<span class="count">${emails.length}</span></h2></div>
      <div style="overflow-x:auto"><table><thead><tr><th>Email</th><th>Status</th><th class="r">Opens</th><th class="r">Clicks</th><th class="r">Last opened</th></tr></thead>
      <tbody>${rows}</tbody></table></div></div>
    <div class="panel"><div class="ph"><h2>When they open</h2></div>
      <div class="pb">
        <div class="usual" id="usual">${p.opens.length < 3 ? "Not enough opens yet to see a pattern" : "&nbsp;"}</div>
        <div class="hours" id="hours" data-opens="${opensAttr(p)}"></div>
        <div class="hours-ax"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span></div>
        <p class="hint" id="usual-n">Genuine opens only: no scanners, automatic loads or your own views. Your local time.</p>
      </div></div>
  </div>
  ${PEOPLE_SCRIPT}`;
  return shell(p.name || p.addr, body, "People", user);
}

export function companyPage({ user, company: c }) {
  const body = `
  <div class="crumb"><a href="/people">People</a> &nbsp;/&nbsp; <a href="/companies">Companies</a> &nbsp;/&nbsp; ${esc(c.name)}</div>
  <div class="head"><div><h1>${esc(c.name)}</h1>
    <div class="meta">${c.personal ? "Gmail, Outlook, iCloud and other personal addresses (not a company)" : esc(c.domain)}${c.last_contact ? ` · last emailed ${when(c.last_contact, "short")}` : ""}</div></div></div>
  ${metrics([
    { k: "People", v: c.people.length },
    { k: "Emails", v: c.sent },
    { k: "Opened", v: c.opened, n: `${pctOf(c.opened, c.sent)} of emails` },
    { k: "Replied", v: c.replied, n: `${pctOf(c.replied, c.sent)} of emails` },
  ])}
  <div class="panel"><div class="ph"><h2>People<span class="count">${c.people.length}</span></h2><span class="sp"></span>
      ${c.people.length > 8 ? searchBox("Search people") : ""}</div>
    ${peopleTable(c.people)}</div>
  ${PEOPLE_SCRIPT}`;
  return shell(c.name, body, "People", user);
}
