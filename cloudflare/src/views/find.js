// The email finder page.

import { esc, ago, now } from "../util.js";
import { shell } from "./shared.js";

// ---------------------------------------------------------------- email finder
export const agoText = ts => {
  const s = Math.max(0, Date.now() / 1000 - (ts || 0));
  return s < 120 ? "just now" : s < 7200 ? `${Math.round(s / 60)} min ago` : s < 172800 ? `${Math.round(s / 3600)} hours ago` : `${Math.round(s / 86400)} days ago`;
};

// Where the LinkedIn people came from (MailSpy's shared index, or a new search), and whether to offer searching again
export function liSummary(li) {
  if (!li || (!li.count && li.from === "index")) return null;
  const n = `${li.count} ${li.count === 1 ? "person" : "people"}`;
  if (li.from === "index") return {
    text: li.good ? `LinkedIn: ${n} from MailSpy's shared index, updated ${agoText(li.updated)}. No search credits used.`
      : `LinkedIn: ${n} from MailSpy's shared index so far.${li.canSearch ? "" : " Add a search key in Settings to look for more."}`,
    again: li.canSearch };
  if (li.from === "index+search") return { text: `LinkedIn: searched again and added to MailSpy's shared index, ${n} in all.`, again: false };
  if (li.from === "search") return { text: `LinkedIn: ${n} from a new search${li.count ? ", saved in MailSpy's shared index" + (li.good ? " so nobody needs to search for this company again for a while" : "") : ""}.`, again: false };
  return null;
}

export function findPage({ user, hasKey, hasSearchKey, form = {}, result = null }) {
  const mode = form.mode === "person" ? "person" : "recruiters";
  const tab = (m, label) => `<a class="btn sm${mode === m ? " primary" : ""}" href="/find?mode=${m}">${label}</a>`;
  const compose = email => `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
  const actions = email => `<div class="actions">
      <button class="btn sm" type="button" onclick="navigator.clipboard.writeText('${esc(email)}');this.textContent='Copied'">Copy</button>
      <a class="btn sm" href="${esc(compose(email))}" target="_blank" rel="noreferrer">Write</a></div>`;
  const conf = p => p.confidence == null ? `<span class="t2">${esc(p.source || "")}</span>` :
    `<span class="st${p.confidence >= 80 ? " open" : ""}">${Number(p.confidence)}%${p.status === "valid" ? ' <span class="d">verified</span>' : p.status === "accept_all" ? ' <span class="d">catch-all</span>' : ""}</span>`;
  const badge = b => `<span class="tag"${/^confirmed/.test(b) ? ' style="color:var(--accent);border-color:var(--accent)"' : ""}>${esc(b)}</span>`;

  let out = "";
  if (result && result.error) out = `<div class="note">${esc(result.error)}</div>`;
  else if (result) {
    const title = esc(result.organization || result.domain || "Results");
    const pattern = result.pattern ? `<div class="hint" style="margin:0 0 12px">Addresses here usually look like <b class="mono">${esc(result.pattern.example)}</b>
      (${result.pattern.votes} of ${result.pattern.named} real addresses found).</div>` : "";
    const people = result.people.length ? `
      <div class="panel"><div class="ph"><h2>${result.mode === "person" ? "Found" : "Recruiting and HR contacts"}<span class="count">${result.people.length}</span></h2>
        ${result.cached ? '<span class="hint" style="margin:0">Saved result, no Hunter credit used</span>' : ""}</div>
        <div style="overflow-x:auto"><table><thead><tr><th>Person</th><th>Email</th><th class="r">Source</th><th></th></tr></thead><tbody>
        ${result.people.map(p => `<tr><td><div class="t1">${esc(p.name || "—")}</div><div class="t2">${esc(p.position || "")}${p.linkedin ? ` · <a class="link" href="${esc(p.linkedin)}" target="_blank" rel="noreferrer">LinkedIn</a>` : ""}</div></td>
          <td class="mono">${esc(p.email)}</td><td class="r">${conf(p)}</td><td>${actions(p.email)}</td></tr>`).join("")}
        </tbody></table></div></div>` : "";
    // People at a company: names and roles by group; each links to a search for that person's address
    const groups = (result.groups || []).map(g => `
      <div class="panel"><div class="ph"><h2>${esc(g.label)}<span class="count">${g.people.length}</span></h2></div>
        <div style="overflow-x:auto"><table><thead><tr><th>Person</th><th>Email</th><th></th></tr></thead><tbody>
        ${g.people.map(p => `<tr><td><div class="t1">${esc(p.name)}</div><div class="t2">${esc([p.position, p.source === "their website" || p.source === "LinkedIn" ? "" : p.source].filter(Boolean).join(" · "))}${p.linkedin ? `${p.position ? " · " : ""}<a class="link" href="${esc(p.linkedin)}" target="_blank" rel="noreferrer">LinkedIn ↗</a>` : ""}</div></td>
          <td>${p.email ? `<span class="mono">${esc(p.email)}</span> <span class="tag" style="color:var(--accent);border-color:var(--accent)">known</span>` : '<span class="t2">not public</span>'}</td>
          <td><div class="actions">${p.email ? actions(p.email) : `<a class="btn sm" href="/find?${esc(new URLSearchParams({ mode: "person", name: p.name, company: result.domain }).toString())}">Find email</a>`}</div></td></tr>`).join("")}
        </tbody></table></div></div>`).join("");
    const published = (result.published || []).length ? `
      <div class="panel"><div class="ph"><h2>Published on their website</h2><span class="hint" style="margin:0">Real addresses</span></div>
        <div style="overflow-x:auto"><table><thead><tr><th>Email</th><th>Found on</th><th></th></tr></thead><tbody>
        ${result.published.map(p => `<tr><td class="mono">${esc(p.email)}${p.hiring ? ` ${badge("hiring")}` : ""}</td>
          <td class="t2">${esc(p.where || "")}</td><td>${actions(p.email)}</td></tr>`).join("")}
        </tbody></table></div></div>` : "";
    const guesses = result.guesses.length ? `
      <div class="panel" id="guesses" data-check="${result.mode === "person" && !result.people.length ? "1" : ""}"><div class="ph"><h2>${result.mode === "person" ? (result.people.length ? "Other possible addresses" : "Likely addresses") : "Usual hiring inboxes"}</h2>
        <span class="hint" style="margin:0">Best first</span></div>
        <div style="overflow-x:auto"><table><thead><tr><th>Email</th><th>Why</th><th></th></tr></thead><tbody>
        ${result.guesses.map(g => `<tr><td class="mono">${esc(g.email)}</td>
          <td>${(g.badges || []).length ? g.badges.map(badge).join(" ") : `<span class="t2">${g.format === "shared inbox" ? "common, unconfirmed" : "common format"}</span>`}</td><td>${actions(g.email)}</td></tr>`).join("")}
        </tbody></table></div></div>` : "";
    const links = (result.links || []).length ? `<p style="margin:0 0 16px;display:flex;gap:8px;flex-wrap:wrap">${result.links.map(l =>
      `<a class="btn sm" href="${esc(l.href)}" target="_blank" rel="noreferrer">${esc(l.label)} ↗</a>`).join("")}</p>` : "";
    const lis = result.mode === "recruiters" ? liSummary(result.li) : null;
    const liHref = li => `/find?${esc(new URLSearchParams({ mode: "recruiters", company: form.company || result.domain, li }).toString())}`;
    const liBar = lis ? `<div class="hint" style="margin:0 0 12px;display:flex;gap:12px;flex-wrap:wrap;align-items:baseline"><span>${esc(lis.text)}</span>${lis.again ? `
      <a class="link" href="${liHref("both")}">Search again, add to these</a><a class="link" href="${liHref("fresh")}">New search only</a>` : ""}</div>` : "";
    out = `<h2 style="margin:24px 0 8px;font-size:15px">${title}${result.domain && result.organization ? ` <span class="faint" style="font-weight:400">${esc(result.domain)}</span>` : ""}</h2>
      ${pattern}${result.notes.map(n => `<div class="note info">${esc(n)}</div>`).join("")}${liBar}${people}${groups}${links}${result.mode === "recruiters" ? `<details style="margin-top:8px"><summary class="hint" style="cursor:pointer">Shared inboxes (careers@, jobs@…)</summary>${published}${guesses}</details>` : `${published}${guesses}`}`;
  }

  const fields = mode === "person"
    ? `<input type="text" name="name" required placeholder="Full name or LinkedIn link" value="${esc(form.name || "")}">
       <input type="text" name="company" required placeholder="Company or website, like Stripe or stripe.com" value="${esc(form.company || "")}">`
    : `<input type="text" name="company" required placeholder="Company or website, like Stripe or stripe.com" value="${esc(form.company || "")}" style="grid-column:span 2">`;
  const body = `
  <div class="head"><div><h1>Find</h1><div class="meta">Find someone's work email, or the recruiters at a company. Press Write to start a tracked email in Gmail. Also in Gmail: <b>Find email</b> next to Cc and Bcc.</div></div></div>
  <div class="panel"><div class="ph"><div style="display:flex;gap:8px">${tab("recruiters", "People at a company")}${tab("person", "Find a person")}</div></div>
    <form class="pb" method="get" action="/find" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:10px;align-items:center">
      <input type="hidden" name="mode" value="${mode}">${fields}
      <button class="btn primary" type="submit">Search</button>
    </form>
    <div class="pb hint" style="margin:0;padding-top:0">Searches the company's website, public GitHub commits and public keys to learn its address format, and checks Gravatar to confirm addresses.${hasSearchKey ? " Recruiters come from public LinkedIn profiles, shared across MailSpy so a company is only searched once." : ` For named recruiters with job titles, add a free search key in <a class="link" href="/settings#search_key">Settings</a>.`}${hasKey ? " Hunter.io results are added on top." : ""}</div></div>
  ${out}
  <script>
  // Check the best guesses against public GitHub commits, from this browser:
  // an address that authored commits definitely exists.
  (async function () {
    var box = document.getElementById("guesses");
    if (!box || !box.dataset.check) return;
    var rows = [].slice.call(box.querySelectorAll("tbody tr")).filter(function (r) { return !/confirmed/.test(r.textContent); }).slice(0, 4);
    for (var i = 0; i < rows.length; i++) {
      var email = rows[i].querySelector("td.mono").textContent.trim();
      try {
        var r = await fetch("https://api.github.com/search/commits?per_page=1&q=" + encodeURIComponent("author-email:" + email), { headers: { Accept: "application/vnd.github+json" } });
        if (!r.ok) return;
        var n = (await r.json()).total_count || 0;
        if (!n) continue;
        rows[i].children[1].innerHTML = '<span class="tag" style="color:var(--accent);border-color:var(--accent)">confirmed: used in ' + n + ' public GitHub commit' + (n === 1 ? "" : "s") + "</span>";
        rows[i].parentElement.insertBefore(rows[i], rows[i].parentElement.firstChild);
        return;
      } catch (e) { return; }
    }
  })();
  </script>`;
  return shell("Find", body, "Find", user);
}
