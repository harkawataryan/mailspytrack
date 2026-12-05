// Email templates: the list and the editor.

import { esc, ago } from "../util.js";
import { shell } from "./shared.js";

// ---------------------------------------------------------------- templates
export function scopeLabel(t) {
  if (t.scope_type === "company") return `<span class="tag">${esc(t.scope_value)}</span>`;
  if (t.scope_type === "person") return `<span class="tag">${esc(t.scope_value)}</span>`;
  return `<span class="t2">Anyone</span>`;
}

export function plainPreview(html, n = 90) {
  const t = String(html || "").replace(/<br\s*\/?>|<\/(p|div|li)>/gi, " ").replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;|&quot;/g, "'")
    .replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
}

export function templatesPage({ user, templates, notice = "" }) {
  const rows = templates.length ? templates.map(t => `<tr class="row" data-href="/templates/${t.id}">
      <td><div class="t1">${esc(t.name)}</div><div class="t2">${esc(t.subject || plainPreview(t.body))}</div></td>
      <td>${scopeLabel(t)}</td>
      <td class="r num">${t.uses || "<span class='faint'>0</span>"}</td>
      <td class="r time">${t.last_used ? esc(ago(t.last_used)) : "—"}</td>
      <td><div class="actions"><a class="btn sm" href="/templates/${t.id}">Edit</a>
        <form method="post" action="/templates/${t.id}/delete" onsubmit="return confirm('Delete this template?')"><button class="btn sm" type="submit">Delete</button></form></div></td></tr>`).join("")
    : `<tr><td colspan="5"><div class="empty"><b>No templates yet.</b> Make one here, or write an email in Gmail and use <b>Templates → Save this email</b>.</div></td></tr>`;
  const body = `
  <div class="head"><div><h1>Templates</h1><div class="meta">Reusable emails. In Gmail, the <b>Templates</b> button next to Send inserts one, with ${VARS_TEXT} filled in for whoever you're writing to.</div></div>
    <div><a class="btn primary" href="/templates/new">New template</a></div></div>
  ${notice}
  <div class="panel"><div class="ph"><h2>Your templates<span class="count">${templates.length}</span></h2></div>
    <div style="overflow-x:auto"><table><thead><tr><th>Template</th><th>For</th><th class="r">Used</th><th class="r">Last used</th><th></th></tr></thead>
    <tbody>${rows}</tbody></table></div></div>`;
  return shell("Templates", body, "Templates", user);
}
export const VARS_TEXT = "<code>{first_name}</code> and <code>{company}</code>";

export function templateEdit({ user, t, notice = "", isNew }) {
  const st = t.scope_type || "any";
  const radio = (v, label) => `<label class="chk" style="margin:0"><input type="radio" name="scope_type" value="${v}"${st === v ? " checked" : ""}>${label}</label>`;
  const vars = [["{first_name}", "First name"], ["{last_name}", "Last name"], ["{full_name}", "Full name"], ["{company}", "Company"], ["{my_name}", "Your name"]];
  const body = `
  <div class="head"><div><div class="meta"><a class="link" href="/templates">Templates</a></div><h1>${isNew ? "New template" : esc(t.name)}</h1></div></div>
  ${notice}
  <form method="post" action="${isNew ? "/templates/new" : `/templates/${t.id}`}" id="tf">
  <div class="panel"><div class="pb">
    <label for="tname">Name</label><input id="tname" type="text" name="name" required maxlength="120" placeholder="Like: Coffee chat ask, Referral follow-up" value="${esc(t.name || "")}">
    <label>Use for</label>
    <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">${radio("any", "Anyone")}${radio("company", "A company")}${radio("person", "One person")}</div>
    <input type="text" name="scope_value" id="sv" placeholder="" value="${esc(t.scope_value || "")}" style="margin-top:8px${st === "any" ? ";display:none" : ""}">
    <div class="hint" id="svh"></div>
    <label for="tsub">Subject</label><input id="tsub" type="text" name="subject" maxlength="300" placeholder="Optional. Only used if the email has no subject yet." value="${esc(t.subject || "")}">
    <label>Message</label>
    <div class="ed-bar">
      <button type="button" class="btn sm" data-cmd="bold"><b>B</b></button>
      <button type="button" class="btn sm" data-cmd="italic"><i>I</i></button>
      <button type="button" class="btn sm" data-cmd="link">Link</button>
      <span class="ed-sep"></span>
      ${vars.map(([v, l]) => `<button type="button" class="btn sm" data-var="${v}" title="Insert ${v}">${l}</button>`).join("")}
    </div>
    <div class="ed" id="ed" contenteditable="true">${t.body || ""}</div>
    <input type="hidden" name="body" id="tbody">
    <div class="hint">Placeholders like <code>{first_name}</code> are filled in from the recipient when you insert the template in Gmail. Any that can't be worked out stay highlighted for you to fill in.</div>
  </div>
  <div class="savebar"><a class="btn" href="/templates">Cancel</a><button class="btn primary" type="submit">Save template</button></div></div>
  </form>
  <style>
    .ed-bar { display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-bottom:8px; }
    .ed-sep { width:1px; height:18px; background:var(--line-2); margin:0 4px; }
    .ed { min-height:220px; border:1px solid var(--line-2); border-radius:8px; padding:12px 14px; background:var(--bg-2, transparent);
          font:14px/1.6 Arial, Helvetica, sans-serif; outline:none; overflow-wrap:anywhere; }
    .ed:focus { border-color:var(--accent); }
  </style>
  <script>
  (function () {
    var ed = document.getElementById("ed"), sv = document.getElementById("sv"), svh = document.getElementById("svh");
    function scope() {
      var v = document.querySelector('input[name=scope_type]:checked').value;
      sv.style.display = v === "any" ? "none" : "";
      sv.placeholder = v === "company" ? "Company email domain, like stripe.com" : "Their email address";
      svh.textContent = v === "company" ? "Suggested first when you write to anyone at this company." : v === "person" ? "Suggested first when you write to this person." : "";
    }
    document.querySelectorAll('input[name=scope_type]').forEach(function (r) { r.addEventListener("change", scope); });
    scope();
    document.querySelectorAll(".ed-bar [data-cmd]").forEach(function (b) {
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });
      b.addEventListener("click", function () {
        ed.focus();
        var c = b.getAttribute("data-cmd");
        if (c === "link") { var u = prompt("Link address"); if (u) document.execCommand("createLink", false, /^https?:/i.test(u) ? u : "https://" + u); }
        else document.execCommand(c);
      });
    });
    document.querySelectorAll(".ed-bar [data-var]").forEach(function (b) {
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });
      b.addEventListener("click", function () { ed.focus(); document.execCommand("insertText", false, b.getAttribute("data-var")); });
    });
    document.getElementById("tf").addEventListener("submit", function () { document.getElementById("tbody").value = ed.innerHTML; });
  })();
  </script>`;
  return shell(isNew ? "New template" : t.name, body, "Templates", user);
}
