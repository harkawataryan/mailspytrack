// The Settings page.

import { esc, now } from "../util.js";
import { NOTIFY_KINDS } from "../prefs.js";
import { themeOf, shell } from "./shared.js";
import { G_MARK } from "./auth.js";

// Settings → "Your tracking domain" (domains.js). domain = { target, current, fallback } or null when off.
export function domainSection(domain) {
  if (!domain) return "";
  const d = domain.current;
  const field = (v = "") => `<input name="hostname" value="${esc(v)}" placeholder="go.yourdomain.com" autocomplete="off" spellcheck="false" required style="max-width:320px">`;
  let inner;
  if (!d) {
    inner = `<form method="post" action="/settings/domain"><input type="hidden" name="action" value="set">
      <label>Domain</label>${field()}
      <div style="margin-top:12px"><button class="btn primary" type="submit">Use this domain</button></div></form>`;
  } else {
    const badge = d.status === "active" ? '<span class="pill ok" style="color:var(--accent)">● Working</span>'
      : d.status === "error" ? '<span class="pill bad" style="color:var(--red)">● Problem</span>'
      : '<span class="pill" style="color:var(--muted)">● Waiting for the DNS record</span>';
    const steps = d.status === "active" ? `<p class="muted" style="margin:10px 0 0;font-size:13.5px">New emails, PDFs and short links use <b style="color:var(--text)">${esc(d.hostname)}</b>. Links in emails you already sent keep working.</p>`
      : `<p style="margin:12px 0 6px;font-size:13.5px">Add this record where you manage ${esc(d.hostname.split(".").slice(1).join("."))}'s DNS:</p>
      <table class="kv" style="font-family:ui-monospace,monospace;font-size:13px"><tr><td>Type</td><td>CNAME</td></tr>
        <tr><td>Name</td><td>${esc(d.hostname)} <span class="muted" style="font-family:inherit">(some DNS sites want just ${esc(d.hostname.split(".")[0])})</span></td></tr><tr><td>Target</td><td>${esc(domain.target)}</td></tr></table>
      <p class="muted" style="margin:8px 0 0;font-size:12.5px">If your DNS is on Cloudflare, set the record to <b>DNS only</b> (grey cloud). It usually works within a few minutes, and MailSpy checks every 10 minutes. Until then, your emails keep using ${esc(domain.fallback)}.</p>
      ${d.error ? `<p class="muted" style="margin:8px 0 0;font-size:12.5px">Cloudflare says: ${esc(d.error)}</p>` : ""}`;
    inner = `<p style="margin:0"><b>${esc(d.hostname)}</b> &nbsp;${badge}</p>${steps}
      <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">
        ${d.status !== "active" ? '<form method="post" action="/settings/domain"><input type="hidden" name="action" value="check"><button class="btn" type="submit">Check now</button></form>' : ""}
        <form method="post" action="/settings/domain" onsubmit="return confirm('Stop using ${esc(d.hostname)}? New emails go back to ${esc(domain.fallback)}. Links in emails already sent with ${esc(d.hostname)} stop working.')"><input type="hidden" name="action" value="remove"><button class="btn" type="submit">Remove</button></form>
      </div>`;
  }
  return `
  <div class="sect" id="domain"><div><h3>Your tracking domain</h3><p class="d">Recipients see this address in your links and tracking image. Leave it to use ${esc(domain.fallback)}, or use a subdomain of your own, like go.yourdomain.com.</p></div>
    <div class="body">${inner}</div></div>`;
}

export function settingsPage({ cfg, base, user, prefs, ip = "", notice = "", gmail = { enabled: false }, hasPassword = true, domain = null }) {
  const rules = [
    ["Ignore hits right after sending", `${cfg.prefetchWindow} seconds`],
    ["Open spike alert", `${cfg.spikeCount} opens in ${Math.round(cfg.spikeWindow / 60)} minutes`],
    ["Revival alert", `Reopened after ${cfg.revivalDays} quiet days`],
    ["Follow-up reminder", `Not opened within ${cfg.followupHours} hours`],
  ].map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("");
  const body = `
  <div class="head"><h1>Settings</h1></div>
  ${notice}
  <div class="sect"><div><h3>Account</h3><p class="d">You sign in to the dashboard and the extension with this email.</p></div>
    <div class="body"><table class="kv"><tr><td>Name</td><td>${esc(user.name || "—")}</td></tr>
      <tr><td>Email</td><td>${esc(user.email)}</td></tr></table></div></div>

  <div class="sect"><div><h3>Appearance</h3><p class="d">System follows your device's light or dark setting.</p></div>
    <form class="body" method="post" action="/settings" id="themeForm"><input type="hidden" name="action" value="theme">
      <div class="themes">${[["system", "System"], ["light", "Light"], ["dark", "Dark"]].map(([v, n]) =>
        `<label class="th"><input type="radio" name="theme" value="${v}"${(themeOf(user) || "system") === v ? " checked" : ""}>` +
        `<span class="sw sw-${v}"><i></i></span><span>${n}</span></label>`).join("")}</div>
      <noscript><button class="btn" type="submit" style="margin-top:14px">Save</button></noscript>
    </form></div>
  <script>
  (function () {
    var f = document.getElementById("themeForm");
    f.addEventListener("change", function (e) {
      var t = e.target.value, r = document.documentElement;
      if (t === "system") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", t);
      var m = document.querySelector('meta[name="color-scheme"]'); if (m) m.content = t === "system" ? "light dark" : t;
      fetch("/settings", { method: "POST", credentials: "same-origin", headers: { "X-Autosave": "1" }, body: new URLSearchParams(new FormData(f)) })
        .then(function (r) { var s = document.getElementById("autosave"); if (s && r.ok) { s.textContent = "Saved"; s.className = "autosave on ok"; setTimeout(function () { s.className = "autosave"; }, 1800); } });
    });
  })();
  </script>

  <div class="sect"><div><h3>Password</h3><p class="d">${hasPassword ? "At least 10 characters." : "You sign in with Google. Optionally add a password to also sign in with your email."}</p></div>
    <form class="body" method="post" action="/settings">
      ${hasPassword ? `<label>Current password</label><input type="password" name="current_password" required autocomplete="current-password">` : ""}
      <div class="row2">
        <div><label>New password</label><input type="password" name="new_password" required minlength="10" autocomplete="new-password"></div>
        <div><label>Repeat new password</label><input type="password" name="new_password2" required minlength="10" autocomplete="new-password"></div>
      </div>
      <div style="margin-top:16px"><button class="btn" type="submit">${hasPassword ? "Update password" : "Add password"}</button></div>
    </form></div>

  ${domainSection(domain)}

  <div class="sect"><div><h3>Chrome extension</h3><p class="d">Tracks the emails you send from Gmail.</p></div>
    <div class="body">
      ${cfg.extensionUrl ? `<p style="margin:0 0 12px"><a class="btn primary" href="${esc(cfg.extensionUrl)}" target="_blank" rel="noreferrer">Add to Chrome</a> <span class="muted" style="font-size:12.5px">from the Chrome Web Store; it updates itself</span></p>
      <p class="muted" style="margin:0 0 12px;font-size:13.5px">Using a copy you downloaded from here before? Add the Web Store version, then remove the old one in <b style="color:var(--text)">chrome://extensions</b> (the one marked "Unpacked"), so you don't have two.</p>` : `
      <p style="margin:0 0 12px"><a class="btn primary" href="/extension.zip" download>Download the extension</a> <span class="muted" style="font-size:12.5px">version ${esc(cfg.extensionVersion || "")}</span></p>
      <ol class="muted" style="margin:0 0 12px 18px;padding:0;font-size:13.5px;line-height:1.6">
        <li>Unzip it. You get a <b style="color:var(--text)">mailspy-extension</b> folder; keep it somewhere it won't be deleted.</li>
        <li>Open <b style="color:var(--text)">chrome://extensions</b>, turn on <b style="color:var(--text)">Developer mode</b> (top right), click <b style="color:var(--text)">Load unpacked</b> and pick that folder.</li>
        <li>When the MailSpy icon shows <b style="color:var(--text)">NEW</b>, download it again, replace the folder's files, and click the reload arrow on MailSpy in chrome://extensions.</li>
      </ol>`}
      <p class="muted" style="margin:0;font-size:13.5px">After installing, click the MailSpy icon in Chrome's toolbar and sign in as <b style="color:var(--text)">${esc(user.email)}</b>.</p>
    </div></div>

  ${gmail.enabled ? `
  <div class="sect"><div><h3>Gmail checkmarks</h3><p class="d">Your tracked sent emails get <b>✔</b> when sent and <b>✔✔</b> once opened, so you can see it in Gmail on any device. Same labels as Mailsuite.</p></div>
    <div class="body">
      ${gmail.error ? `<div class="note bad" style="margin:0 0 12px">${esc(gmail.error)}</div>` : ""}
      ${gmail.connected
        ? `<p style="margin:0 0 12px;font-size:13.5px"><span class="st open">Connected</span> <span class="muted">as ${esc(gmail.email)}</span></p>
           <label class="chk"><input type="checkbox" name="hide_sent_pixel" form="prefsForm"${prefs.hide_sent_pixel ? " checked" : ""}>Hide tracking from my own Sent copy</label>
           <div class="hint" style="margin:-4px 0 14px 26px">So opening your own sent email (on your phone, say) never counts as the recipient opening it. Shortly after sending, MailSpy swaps your Sent copy for an identical one without the tracking image; the original goes to Trash. Links in your copy stay tracked, so clicking them yourself still counts. Emails over 2 MB are left as they are.</div>
           <form method="post" action="/settings" onsubmit="return confirm('Stop adding checkmarks in Gmail? Existing ones stay.')">
             <input type="hidden" name="action" value="gmail_disconnect"><button class="btn sm" type="submit">Disconnect Gmail</button></form>`
        : `<p class="muted" style="margin:0 0 12px;font-size:13.5px">Connect the Gmail account you send from. Google will ask to let MailSpy manage labels; it only ever touches emails you tracked: it adds or removes these two checkmarks, spots replies to them (reading only who wrote each message in the conversation, and when) and, unless you turn it off, takes the tracking image out of your own Sent copy.</p>
           <a class="gbtn" href="/auth/google?mode=connect" style="max-width:260px">${G_MARK}<span>Connect Gmail</span></a>`}
    </div></div>` : ""}

  <form method="post" action="/settings" id="prefsForm"><input type="hidden" name="action" value="prefs">
  ${gmail.enabled && gmail.connected ? "" : `<input type="hidden" name="hide_sent_pixel" value="${prefs.hide_sent_pixel ? "on" : ""}">`}
  <div class="sect"><div><h3>Notifications</h3><p class="d">Desktop notifications from the extension, and pop-ups on the dashboard. Everything is still recorded either way.</p></div>
    <div class="body">${NOTIFY_KINDS.map(([k, n]) =>
      `<label class="chk"><input type="checkbox" name="notify_${k}"${prefs.notify[k] ? " checked" : ""}>${esc(n)}</label>`).join("")}</div></div>

  <div class="sect"><div><h3>Alerts and reminders</h3><p class="d">Set any number to 0 to turn that alert off.</p></div>
    <div class="body">
      <div class="frow">Remind me when an email isn't opened within <input type="number" name="followup_hours" min="0" max="1440" value="${prefs.followup_hours}"> <span class="u">hours</span></div>
      <div class="frow">Alert me when an email is reopened after <input type="number" name="revival_days" min="0" max="365" value="${prefs.revival_days}"> <span class="u">quiet days</span></div>
      <div class="frow">Open spike: <input type="number" name="spike_count" min="0" max="50" value="${prefs.spike_count}"> <span class="u">opens within</span>
        <input type="number" name="spike_minutes" min="1" max="1440" value="${prefs.spike_minutes}"> <span class="u">minutes</span></div>
    </div></div>

  <div class="sect"><div><h3>Tracking</h3><p class="d">How your emails are tracked and what counts as a real open.</p></div>
    <div class="body">
      <label class="chk"><input type="checkbox" name="track_all_links"${prefs.track_all_links ? " checked" : ""}>Track every link automatically</label>
      <p class="muted" style="margin:4px 0 0 26px;font-size:12.5px">When off, links are left alone unless you hover one in Gmail and switch on <b>Track clicks</b>.</p>
      <label class="chk"><input type="checkbox" name="show_automated"${prefs.show_automated ? " checked" : ""}>Show automated hits (scanners, my own views) in activity, marked "not counted"</label>
      <div class="frow" style="margin-top:14px">Ignore hits in the first <input type="number" name="prefetch_seconds" min="0" max="600" value="${prefs.prefetch_seconds}"> <span class="u">seconds after sending</span></div>
      <label>Also track emails sent from these Gmail accounts</label>
      <textarea class="list" name="track_accounts" placeholder="me@school.edu">${esc((prefs.track_accounts || []).join("\n"))}</textarea>
      <div class="hint">MailSpy tracks emails you send from ${gmail.email ? `<b>${esc(gmail.email)}</b> (connected) and ` : ""}<b>${esc(user.email)}</b>. If you use another Gmail account in the same Chrome, add it here to track it too. Emails from any other account (say, someone else signed in to Gmail on your computer) send normally, without tracking. Replies, ✔✔ and the other Gmail features only work for the connected account.</div>
      <label>Don't track emails to</label>
      <textarea class="list" name="ignore_recipients" placeholder="teammate@company.com&#10;@mycompany.com">${esc(prefs.ignore_recipients.join("\n"))}</textarea>
      <div class="hint">One per line. An address, or @domain.com for everyone at that domain. These emails send without tracking.</div>
      <label>Ignore activity from these IP addresses</label>
      <textarea class="list" name="ignore_ips" placeholder="203.0.113.7">${esc(prefs.ignore_ips.join("\n"))}</textarea>
      <div class="hint">${ip ? `Your current IP address is <code>${esc(ip)}</code>. ` : ""}Opens and clicks from these addresses aren't recorded.</div>
    </div></div>

  <div class="sect"><div><h3>Gmail compose buttons</h3><p class="d">What MailSpy adds to Gmail's compose window. Turn off any you don't use.</p></div>
    <div class="body">
      <label class="chk"><input type="checkbox" name="btn_find"${prefs.btn_find ? " checked" : ""}>"Find email" next to Cc and Bcc</label>
      <label class="chk"><input type="checkbox" name="btn_templates"${prefs.btn_templates ? " checked" : ""}>Templates button next to Send</label>
      <label class="chk"><input type="checkbox" name="btn_draft"${prefs.btn_draft ? " checked" : ""}>Draft button (AI drafter) next to Send</label>
      <div class="hint">Changes show up in Gmail within a few seconds; no reload needed. Tracking works the same either way.</div>
    </div></div>

  <div class="sect"><div><h3>Documents</h3><p class="d">Tracked PDFs you share. See your <a class="link" href="/docs">documents</a> and <a class="link" href="/links">short links</a>.</p></div>
    <div class="body">
      <label class="chk"><input type="checkbox" name="pdf_tiles"${prefs.pdf_tiles ? " checked" : ""}>Send PDFs I attach in Gmail as tracked links</label>
      <div class="hint" style="margin:-4px 0 12px 26px">Off (recommended): PDFs go out as normal Gmail attachments. Those can't report when they're opened, but your email itself is still tracked. On: each PDF is swapped for a link tile that reports opens, time spent and pages read.</div>
      <label class="chk"><input type="checkbox" name="allow_downloads"${prefs.allow_downloads ? " checked" : ""}>Show a download button on my tracked PDFs</label>
      <div class="hint">Hiding the button makes downloading less obvious, but anyone viewing a PDF can still save it.</div>
    </div></div>

  <div class="sect"><div><h3>Email finder</h3><p class="d">Optional. Without a key, Find gives educated guesses; with one, real addresses with names, titles and confidence.</p></div>
    <div class="body">
      <label for="hunter_key">Hunter.io API key</label>
      <input type="password" id="hunter_key" name="hunter_key" autocomplete="off" spellcheck="false" placeholder="Paste your key" value="${esc(prefs.hunter_key || "")}">
      <div class="hint">Free at <a class="link" href="https://hunter.io/users/sign_up" target="_blank" rel="noreferrer">hunter.io</a> (about 50 lookups a month), then copy it from <a class="link" href="https://hunter.io/api-keys" target="_blank" rel="noreferrer">API keys</a>. Results are saved for 30 days, so repeat searches are free.</div>
      <label for="search_key" style="margin-top:16px">Search key, for recruiters on LinkedIn</label>
      <input type="password" id="search_key" name="search_key" autocomplete="off" spellcheck="false" placeholder="Paste a Tavily or SerpApi key" value="${esc(prefs.search_key || "")}">
      <div class="hint">Finds recruiters (and other people) at a company from their public LinkedIn profiles, through a web search; MailSpy never opens LinkedIn itself.
        Free: <a class="link" href="https://app.tavily.com/" target="_blank" rel="noreferrer">Tavily</a> (about 1,000 searches a month, no card) or
        <a class="link" href="https://serpapi.com/users/sign_up" target="_blank" rel="noreferrer">SerpApi</a>. Good results go into an index shared by everyone on MailSpy, so a company that's already been searched well costs no credits for 90 days.</div>
    </div></div>

  <div class="sect"><div><h3>AI drafter</h3><p class="d">Writes or polishes emails right in Gmail compose (the ✦ Draft button next to Send), using Claude with your own API key.</p></div>
    <div class="body">
      <label for="claude_key">Claude API key</label>
      <input type="password" id="claude_key" name="claude_key" autocomplete="off" spellcheck="false"
        placeholder="${prefs.claude_key ? `Saved (ends in ${esc(prefs.claude_key_hint || "····")}). Paste a new key to replace it.` : "Paste a key that starts with sk-ant-"}" value="">
      <div class="hint">Create one in the <a class="link" href="https://platform.claude.com/settings/keys" target="_blank" rel="noreferrer">Claude Console</a>. It's stored encrypted and only used from MailSpy's server; the Chrome extension never sees it. Each draft is billed to your key (typically about a cent with Claude Opus 5.5).${prefs.claude_key ? ` <a class="link" href="#" onclick="if(confirm('Remove your saved Claude API key?')){var f=document.createElement('form');f.method='post';f.action='/settings';f.innerHTML='<input type=hidden name=action value=claude_key_remove>';document.body.appendChild(f);f.submit()}return false">Remove key</a>` : ""}</div>
      <label for="ai_about" style="margin-top:16px">About you, for the drafter</label>
      <textarea id="ai_about" name="ai_about" maxlength="2000" rows="5" placeholder="e.g. Final-year CS student. Interned on a backend team (Go, Postgres). Looking for new-grad backend roles. Portfolio: yoursite.com">${esc(prefs.ai_about || "")}</textarea>
      <div class="hint">The facts Claude can use about you: background, what you're looking for, links. It never makes up anything beyond this.</div>

      <label id="ai_learn" style="margin-top:20px">Learn from my Gmail</label>
      <div class="hint" style="margin-top:0">Reads your scheduled emails, the emails you tracked (and which got replies), recent sent emails that look like recruiting outreach, and the newest resume you've attached in Gmail, then saves a short profile: facts about you, how you write, and up to 3 of your emails to imitate. The emails and resume themselves aren't kept. Billed to your Claude key, usually a few cents.</div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px">
        <button class="btn sm${prefs.ai_learned ? "" : " primary"}" type="button" id="learnBtn"${prefs.claude_key ? "" : " disabled title=\"Add your Claude API key first\""}>${prefs.ai_learned ? "Learn again" : "Learn from my Gmail"}</button>
        <label class="hint" style="margin:0;display:inline-flex;gap:6px;align-items:center;cursor:pointer">Use this resume instead: <input type="file" id="learnResume" form="learnNoForm" accept="application/pdf,.pdf" style="font-size:12px;max-width:220px"></label>
      </div>
      <div class="hint" id="learnStatus" role="status" aria-live="polite">${prefs.ai_learned ? `Learned ${esc(new Date(prefs.ai_learned.at * 1000).toISOString().slice(0, 10))} from ${prefs.ai_learned.emails} of your emails${prefs.ai_learned.resume ? ` and ${esc(prefs.ai_learned.resume)}` : ""}. <a class="link" href="#" onclick="if(confirm('Forget what the drafter learned from your Gmail?')){var f=document.createElement('form');f.method='post';f.action='/settings';f.innerHTML='<input type=hidden name=action value=ai_forget>';document.body.appendChild(f);f.submit()}return false">Forget it</a>` : ""}</div>
      ${prefs.ai_learned ? `
      <label for="ai_resume" style="margin-top:14px">From your resume and emails</label>
      <textarea id="ai_resume" name="ai_resume" maxlength="2500" rows="7">${esc(prefs.ai_resume || "")}</textarea>
      <label for="ai_style" style="margin-top:12px">How you write</label>
      <textarea id="ai_style" name="ai_style" maxlength="2000" rows="6">${esc(prefs.ai_style || "")}</textarea>
      <div class="hint">Edit either box if something's wrong; your edits are what the drafter uses.</div>
      ${(prefs.ai_examples || []).length ? `<details style="margin-top:8px"><summary class="hint" style="cursor:pointer;margin:0">Your emails it imitates (${prefs.ai_examples.length})</summary>
        ${prefs.ai_examples.map(e => `<div class="hint" style="white-space:pre-wrap;border-left:2px solid var(--line);padding:4px 10px;margin:8px 0"><b>${esc(e.subject || "(no subject)")}</b>${e.status ? ` · ${esc(e.status)}` : ""}\n${esc(e.body)}</div>`).join("")}</details>` : ""}` : ""}
      <script>
      (function () {
        var b = document.getElementById("learnBtn"), st = document.getElementById("learnStatus"), file = document.getElementById("learnResume");
        if (!b) return;
        b.addEventListener("click", async function () {
          b.disabled = true; var label = b.textContent; b.textContent = "Reading your emails…";
          st.textContent = "This takes up to a minute.";
          var fd = new FormData();
          if (file.files[0]) fd.append("resume", file.files[0]);
          try {
            var r = await fetch("/settings/ai-learn", { method: "POST", credentials: "same-origin", body: fd });
            var d = await r.json().catch(function () { return { error: "Something went wrong. Try again." }; });
            if (d.error) { st.textContent = d.error; b.disabled = false; b.textContent = label; return; }
            location.hash = "ai_learn"; location.reload();
          } catch (e) { st.textContent = "Couldn't reach MailSpy. Check your connection."; b.disabled = false; b.textContent = label; }
        });
      })();
      </script>
    </div></div>

  <noscript><div class="savebar"><button class="btn primary" type="submit">Save settings</button></div></noscript>
  </form>
  <div class="autosave" id="autosave" role="status" aria-live="polite"></div>
  <script>
  // Settings save themselves: right away for switches and choices, a moment
  // after you stop typing in a text box.
  (function () {
    var f = document.getElementById("prefsForm"), st = document.getElementById("autosave");
    var timer = null, hideTimer = null, inflight = null, again = false;
    function show(text, cls) {
      clearTimeout(hideTimer);
      st.textContent = text; st.className = "autosave on " + (cls || "");
      if (cls === "ok") hideTimer = setTimeout(function () { st.className = "autosave"; }, 1800);
    }
    async function save() {
      if (inflight) { again = true; return; }
      show("Saving…");
      inflight = fetch("/settings", { method: "POST", credentials: "same-origin",
        headers: { "X-Autosave": "1" }, body: new URLSearchParams(new FormData(f)) });
      try {
        var r = await inflight;
        if (!r.ok) throw new Error(r.status);
        show("Saved", "ok");
      } catch (e) {
        show("Couldn't save. Check your connection.", "bad");
      }
      inflight = null;
      if (again) { again = false; save(); }
    }
    // Some fields sit outside the form (form="prefsForm"), so listen on the page.
    document.addEventListener("change", function (e) { if (e.target.form !== f) return; clearTimeout(timer); save(); });
    document.addEventListener("input", function (e) {
      var t = e.target;
      if (t.form !== f) return;
      if (t.type === "checkbox" || t.type === "radio") return;   // "change" covers these
      clearTimeout(timer); timer = setTimeout(save, 700);
    });
    f.addEventListener("submit", function (e) { e.preventDefault(); clearTimeout(timer); save(); });
    addEventListener("beforeunload", function () {
      if (timer) { clearTimeout(timer); navigator.sendBeacon && navigator.sendBeacon("/settings", new URLSearchParams(new FormData(f))); }
    });
  })();
  </script>

  <div class="sect"><div><h3>Server-wide</h3><p class="d">Set by the person who runs this MailSpy.</p></div>
    <div class="body"><p class="hint" style="margin:0"><a class="link" href="/privacy">Privacy policy</a></p></div></div>`;
  return shell("Settings", body, "Settings", user);
}
