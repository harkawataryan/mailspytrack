// The Emails list (dashboard), one email's page, the compose form and the weekly report.

import { esc, ago, now } from "../util.js";
import { classifyAgent, placeOf } from "../tracking.js";
import { STATUSES, RANGES, SORTS, PAGE_SIZE, filterQuery } from "../email-list.js";
import { SEARCH_ICON, when, shortAgo, liveScript, shell, status, metrics, recipient, personHref, lastActivity } from "./shared.js";

export function dashboard({ user, cfg, prefs, emails, matched = emails.length, filters = { q: "", status: "", days: "", sort: "", page: 1 },
                           totals, followups = [], reminders, maxAlert, week }) {
  const f = filters;
  const filtered = !!(f.q || f.status || f.days);
  const rows = emails.length ? emails.map(e => `<tr class="row" data-href="/email/${e.id}">
      <td><div class="t1">${esc(e.subject)}</div><div class="t2">${recipient(e)}</div></td>
      <td>${status(e)}</td>
      <td class="r num">${e.opens || "<span class='faint'>0</span>"}</td>
      <td class="r num">${e.clicks || "<span class='faint'>0</span>"}</td>
      <td class="r time">${(a => a.what ? (a.ts ? `<div>${esc(ago(a.ts))}</div><div class="t2">${a.what}</div>` : `<div class="t2">${a.what}</div>`) : "—")(lastActivity(e))}</td></tr>`).join("")
    : `<tr><td colspan="5"><div class="empty">${totals.total
        ? `<b>No emails match.</b> <a class="link" href="/">Clear filters</a>`
        : `<b>No tracked emails yet.</b> Send one from Gmail with the extension on and it appears here.`}</div></td></tr>`;

  const pct = totals.total ? Math.round((100 * (totals.opened || 0)) / totals.total) : 0;
  const side = `
    ${reminders.length ? `<div class="panel"><div class="ph"><h2>Needs attention</h2></div>
      <ul class="ev">${reminders.map(a => `<li><span class="dot warn"></span>
        <div><div class="l1">${esc(a.message)}</div><div class="l2"><a href="/email/${a.email_id}">View email</a></div></div>
        <span class="tm">${shortAgo(a.ts)}</span></li>`).join("")}</ul></div>` : ""}
    <div class="panel"><div class="ph"><h2>Worth a follow-up</h2></div>
      ${followups.length ? `<ul class="ev">${followups.map(e => `<li><span class="dot"></span>
        <div><div class="l1"><b>${esc(e.to_name || e.to_addr)}</b> opened ${e.opens} time${e.opens === 1 ? "" : "s"}</div>
        <div class="l2"><a href="/email/${e.id}">${esc(e.subject)}</a> · sent ${esc(ago(e.sent_at))}, no reply</div></div>
        <span class="tm">${shortAgo(e.last_open)}</span></li>`).join("")}</ul>`
        : `<div class="empty">Emails that were opened but haven't had a reply after 2 days show up here.</div>`}</div>`;

  // Search and filters live in the address (?q= &status= &days= &page=), so views can be bookmarked.
  const seg = [{ key: "", label: "All" }, ...STATUSES]
    .map(s => `<a href="/${esc(filterQuery(f, { status: s.key }))}" class="${f.status === s.key ? "on" : ""}">${esc(s.label)}</a>`).join("");
  const toolbar = totals.total ? `
      <form class="tb" method="get" action="/" role="search">
        <div class="search">${SEARCH_ICON}<input id="q" name="q" type="text" placeholder="Search subject, person, company" autocomplete="off" value="${esc(f.q)}" aria-label="Search emails"><kbd>/</kbd></div>
        ${f.status ? `<input type="hidden" name="status" value="${esc(f.status)}">` : ""}
        <div class="seg" id="seg">${seg}</div>
        <select name="sort" aria-label="Sort" onchange="this.form.requestSubmit()">${SORTS.map(s =>
          `<option value="${s.key}"${(f.sort || "") === s.key ? " selected" : ""}>${s.label}</option>`).join("")}</select>
        <select name="days" aria-label="Date range" onchange="this.form.requestSubmit()">${RANGES.map(([k, n]) =>
          `<option value="${k}"${f.days === k ? " selected" : ""}>${n}</option>`).join("")}</select>
        ${filtered ? `<a class="link clear" href="/">Clear</a>` : ""}
      </form>` : "";
  const first = (f.page - 1) * PAGE_SIZE;
  const pager = matched > PAGE_SIZE || f.page > 1 ? `<div class="pager">
      <span class="muted num">${emails.length ? `${first + 1}–${first + emails.length} of ${matched}` : `${matched} in all`}</span><span class="sp"></span>
      ${f.page > 1 ? `<a class="btn sm" href="/${esc(filterQuery(f, { page: f.page - 1 }))}">Newer</a>` : ""}
      ${first + emails.length < matched ? `<a class="btn sm" href="/${esc(filterQuery(f, { page: f.page + 1 }))}">Older</a>` : ""}</div>` : "";

  const body = `
  <div class="head"><h1>Emails</h1></div>
  <div id="dmetrics">${!totals.total ? "" : metrics([
    { k: "Tracked", v: totals.total || 0, n: week.sent ? `${week.sent} this week` : "" },
    { k: "Opened", v: totals.opened || 0, n: `${pct}% open rate` },
    { k: "Total opens", v: totals.opens || 0 },
    { k: "Link clicks", v: totals.clicks || 0 },
  ])}</div>
  <div class="cols">
    <div class="panel" id="sentPanel">
      <div class="ph"><h2>Sent<span class="count">${matched}</span></h2><span class="sp"></span>
        ${matched ? `<a class="btn sm" href="/emails.csv${esc(filterQuery(f))}" download>Download CSV</a>` : ""}
      </div>${toolbar}
      <div style="overflow-x:auto"><table id="sent">
        <thead><tr><th>Email</th><th>Status</th><th class="r">Opens</th><th class="r">Clicks</th><th class="r">Last activity</th></tr></thead>
        <tbody>${rows}</tbody></table></div>${pager}
    </div>
    <div id="dside">${side}</div>
  </div>
  <script>
  (function () {
    // Filters, sort, search and pages load in place: the same server-rendered page
    // is fetched and its list, numbers and side panel swapped in, so there's no
    // full reload. The address still changes, so Back and bookmarks work.
    var seq = 0;
    async function load(url, push) {
      var mine = ++seq, panel = document.getElementById("sentPanel");
      if (panel) panel.classList.add("loading");
      try {
        var r = await fetch(url, { credentials: "same-origin" });
        if (!r.ok || r.redirected) { location.href = url; return; }
        var doc = new DOMParser().parseFromString(await r.text(), "text/html");
        if (mine !== seq) return;                       // a newer request won
        var typing = document.activeElement && document.activeElement.id === "q";
        ["dmetrics", "sentPanel", "dside"].forEach(function (id) {
          var a = document.getElementById(id), b = doc.getElementById(id);
          if (a && b) a.replaceWith(document.adoptNode(b));
        });
        if (push && url !== location.pathname + location.search) history.pushState(null, "", url);
        var q = document.getElementById("q");
        if (typing && q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
      } catch (e) { location.href = url; }
      finally { var p = document.getElementById("sentPanel"); if (p) p.classList.remove("loading"); }
    }
    window.__mailspyRefresh = function () { return load(location.pathname + location.search, false); };
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("#sentPanel a[href]");
      if (!a || a.hasAttribute("download") || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname !== "/") return;
      e.preventDefault(); load(u.pathname + u.search, true);
    });
    document.addEventListener("submit", function (e) {
      var f = e.target;
      if (!f.closest || !f.closest("#sentPanel")) return;
      e.preventDefault();
      var p = new URLSearchParams();
      new FormData(f).forEach(function (v, k) { if (String(v).trim()) p.set(k, String(v).trim()); });
      var qs = p.toString();
      load("/" + (qs ? "?" + qs : ""), true);
    });
    window.addEventListener("popstate", function () { load(location.pathname + location.search, false); });
    document.addEventListener("keydown", function (e) {
      var q = document.getElementById("q"); if (!q) return;
      if (e.key === "/" && document.activeElement !== q && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
      if (e.key === "Escape" && document.activeElement === q) { var had = !!new URLSearchParams(location.search).get("q"); q.value = ""; if (had) q.form.requestSubmit(); else q.blur(); }
    });
  })();
  </script>
  ${liveScript(maxAlert, null, prefs)}`;
  return shell("Emails", body, "Emails", user);
}

export function emailPage({ user, prefs, email: e, links, events, maxAlert, base }) {
  const allEvents = events;
  if (prefs && !prefs.show_automated) events = events.filter(v => !v.is_bot || v.flagged === "apple");
  const opens = events.filter(v => !v.is_bot && v.kind === "open");
  const bots = allEvents.filter(v => v.is_bot && v.flagged !== "apple").length;
  const apple = allEvents.filter(v => v.flagged === "apple").length;
  const leftOut = [bots ? `${bots} automated ${bots > 1 ? "hits" : "hit"}` : "",
    apple ? `${apple} Apple Mail ${apple > 1 ? "fetches" : "fetch"} (Apple loads images whether or not the email is read)` : ""].filter(Boolean).join(" and ");
  const maxClicks = Math.max(1, ...links.map(l => l.clicks));
  const sentLabel = e.scheduled_at && e.scheduled_at > now() ? "Scheduled for" : e.scheduled_at === -1 ? "Scheduled" : "Sent";
  const sentWhen = e.scheduled_at === -1 ? "" : when(e.scheduled_at && e.scheduled_at > 0 ? e.scheduled_at : e.created_at);

  // The reply (from their Gmail thread) goes in the activity list among the opens and clicks.
  const rows = e.replied_at
    ? [...events, { kind: "reply", ts: e.replied_at }].sort((a, b) => b.ts - a.ts) : events;
  const evRows = rows.length ? rows.map(v => {
    if (v.kind === "reply") {
      return `<tr><td><div class="t1" style="max-width:none"><span class="st reply">Replied</span></div>
        <div class="t2">${esc(e.replied_by && e.replied_addr && e.replied_by !== e.replied_addr ? `${e.replied_by} <${e.replied_addr}>` : e.replied_addr || e.replied_by || "")}</div></td>
        <td>Gmail</td><td>—</td><td class="r time">${when(v.ts, "short")}</td></tr>`;
    }
    let what = v.kind === "open" ? "Opened" : "Clicked a link", why = "";
    if (v.flagged === "prefetch") why = "Image loaded right after sending";
    else if (v.flagged === "scanner") why = "Security scanner";
    else if (v.flagged === "self") why = "You viewed it";
    else if (v.flagged === "quoted") why = "Loaded with a later reply (quoted)";
    else if (v.flagged === "apple") why = "Apple Mail, may be automatic";
    const main = why ? `${why} <span class="tag">not counted</span>` : what;
    const link = v.url ? `<div class="t2"><a class="link" href="${esc(v.url)}" target="_blank" rel="noreferrer">${esc(v.url)}</a></div>` : "";
    return `<tr class="${why ? "dim" : ""}">
      <td><div class="t1" style="max-width:none">${main}</div>${link}</td>
      <td>${esc(v.flagged === "apple" ? "Apple Mail" : classifyAgent(v.user_agent))}</td>
      <td>${esc(placeOf(v) || "—")}</td>
      <td class="r time">${when(v.ts, "short")}</td></tr>`;
  }).join("") : `<tr><td colspan="4"><div class="empty">No opens or clicks yet. They appear here as they happen.</div></td></tr>`;

  const linkList = links.length ? `<ul class="links">${links.map(l => `<li>
      <div class="u"><a href="${esc(l.url)}" target="_blank" rel="noreferrer" title="${esc(l.url)}">${esc(l.url.replace(/^https?:\/\//, ""))}</a><b>${l.clicks}</b></div>
      <div class="bar"><i style="width:${Math.round((100 * l.clicks) / maxClicks)}%"></i></div></li>`).join("")}</ul>`
    : `<div class="empty">This email has no links.</div>`;

  const body = `
  <div class="crumb"><a href="/">Emails</a> &nbsp;/&nbsp; ${esc(e.to_name || e.to_addr)}</div>
  <div class="head"><div><h1>${esc(e.subject)}</h1>
    <div class="meta">To <a class="link" href="${personHref(e.to_addr)}">${esc(e.to_name ? `${e.to_name} <${e.to_addr}>` : e.to_addr)}</a> · ${sentLabel} ${sentWhen}${e.replied_at
      ? ` · <b style="color:var(--accent);font-weight:500">${esc(e.replied_by || "They")} replied</b> ${when(e.replied_at, "short")}` : ""}</div></div>
    <div>${status(e)}</div></div>
  ${metrics([
    { k: "Opens", v: e.opens },
    { k: "Clicks", v: e.clicks },
    { k: "First opened", v: when(opens.length ? opens[opens.length - 1].ts : null, "short"), small: true },
    { k: "Last opened", v: when(opens.length ? opens[0].ts : null, "short"), small: true },
  ])}
  <div class="cols">
    <div class="panel"><div class="ph"><h2>Activity<span class="count">${rows.length}</span></h2><span class="sp"></span>
      ${allEvents.length ? `<a class="btn sm" href="/email/${e.id}.csv" download>Download CSV</a>` : ""}</div>
      <div style="overflow-x:auto"><table><thead><tr><th>Event</th><th>Client</th><th>Location</th><th class="r">Time</th></tr></thead>
      <tbody>${evRows}</tbody></table></div>
      ${leftOut ? `<div class="pb hint" style="border-top:1px solid var(--line);margin:0">${esc(leftOut)} left out of the counts.</div>` : ""}</div>
    <div class="panel"><div class="ph"><h2>Links</h2></div>${linkList}</div>
  </div>
  ${liveScript(maxAlert, e.id, prefs)}`;
  return shell(e.subject, body, "Emails", user);
}

export function compose({ user, notice = "", form = {}, result = null }) {
  const res = result ? `<div class="panel" style="margin-bottom:24px"><div class="ph"><h2>Tracked HTML</h2><span class="sp"></span>
      <button class="btn sm" onclick="navigator.clipboard.writeText(document.getElementById('out').textContent);this.textContent='Copied'">Copy</button></div>
    <div class="pb"><p class="hint" style="margin:0 0 10px">Paste this into your mail app's HTML editor and send it to <b>${esc(form.to)}</b>.</p>
    <pre id="out">${esc(result)}</pre></div></div>` : "";
  const body = `
  <div class="head"><div><h1>Tracked HTML</h1>
    <div class="meta">For mail apps other than Gmail. In Gmail, the extension handles this automatically.</div></div></div>
  ${notice}${res}
  <form method="post" action="/compose" class="panel" style="max-width:720px"><div class="pb">
    <div class="row2">
      <div><label>To</label><input type="email" name="to" required value="${esc(form.to || "")}" placeholder="name@example.com"></div>
      <div><label>Recipient name</label><input type="text" name="to_name" value="${esc(form.to_name || "")}" placeholder="Optional"></div>
    </div>
    <label>Subject</label><input type="text" name="subject" required value="${esc(form.subject || "")}">
    <label>Format</label>
    <select name="fmt">
      <option value="text"${form.fmt !== "html" ? " selected" : ""}>Plain text, links detected automatically</option>
      <option value="html"${form.fmt === "html" ? " selected" : ""}>HTML</option>
    </select>
    <label>Body</label><textarea name="body">${esc(form.body || "")}</textarea>
    <div style="margin-top:16px"><button class="btn primary" type="submit">Generate</button></div>
  </div></form>`;
  return shell("Tracked HTML", body, "Tracked HTML", user);
}

export function report({ user, sent, opened, replied = 0, clicks, bots, top, replies = [], since, until }) {
  const rate = sent ? Math.round((100 * opened) / sent) : 0;
  const replyRate = sent ? Math.round((100 * replied) / sent) : 0;
  const replyRows = replies.map(r => `<tr class="row" data-href="/email/${r.id}">
      <td><div class="t1">${esc(r.replied_by || r.to_name || r.to_addr)}</div><div class="t2">${esc(r.subject)}</div></td>
      <td class="r time">${when(r.replied_at, "short")}</td></tr>`).join("");
  const maxOpens = Math.max(1, ...top.map(t => t.opens));
  const rows = top.length ? top.map(t => `<tr class="row" data-href="/email/${t.id}">
      <td><div class="t1">${esc(t.subject)}</div><div class="t2">${esc(t.to_addr)}</div></td>
      <td style="width:40%"><div class="bar" style="margin:0"><i style="width:${Math.round((100 * t.opens) / maxOpens)}%"></i></div></td>
      <td class="r num" style="width:70px">${t.opens}</td></tr>`).join("")
    : `<tr><td colspan="3"><div class="empty">No opens in the last 7 days.</div></td></tr>`;
  const body = `
  <div class="head"><div><h1>Report</h1><div class="meta">Last 7 days · ${when(since, "day")} – ${when(until, "day")}</div></div></div>
  ${metrics([
    { k: "Sent", v: sent },
    { k: "Opened", v: opened, n: `${rate}% open rate` },
    { k: "Replied", v: replied, n: `${replyRate}% reply rate` },
    { k: "Link clicks", v: clicks },
    { k: "Automated hits filtered", v: bots },
  ])}
  <div class="panel"><div class="ph"><h2>Most opened</h2></div>
    <table><thead><tr><th>Email</th><th></th><th class="r">Opens</th></tr></thead><tbody>${rows}</tbody></table></div>
  <div class="panel"><div class="ph"><h2>Replies<span class="count">${replies.length}</span></h2></div>
    ${replies.length ? `<table><thead><tr><th>From</th><th class="r">When</th></tr></thead><tbody>${replyRows}</tbody></table>`
      : `<div class="empty">No replies in the last 7 days. With Gmail connected (Settings), MailSpy spots replies to your tracked emails.</div>`}</div>`;
  return shell("Report", body, "Report", user);
}
