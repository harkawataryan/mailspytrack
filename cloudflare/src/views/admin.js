// The admin page: people and invites.

import { esc, ago } from "../util.js";
import { when, shell } from "./shared.js";

export function adminPage({ user, base, users, invites, notice = "", created = null }) {
  const link = code => `${base}/signup?code=${code}`;
  const copyBtn = (text, label = "Copy link") =>
    `<button class="btn sm" type="button" onclick="navigator.clipboard.writeText('${esc(text)}');this.textContent='Copied'">${label}</button>`;
  const createdBox = created ? `<div class="note ok"><b>Invite created.</b> Send this link to your friend. It works once.
      <pre>${esc(link(created))}</pre><div style="margin-top:8px">${copyBtn(link(created))}</div></div>` : "";
  const userRows = users.map(u => `<tr>
      <td><div class="t1">${esc(u.name || u.email)}${u.is_admin ? ' &nbsp;<span class="tag">Owner</span>' : ""}</div><div class="t2">${esc(u.email)}</div></td>
      <td class="r num">${u.emails}</td>
      <td class="time">${u.last_sent ? esc(ago(u.last_sent)) : "—"}</td>
      <td class="time">${when(u.created_at, "day")}</td>
      <td><div class="actions">${u.is_admin ? "" : `
        <form class="inline" method="post" action="/admin/user/reset"><input type="hidden" name="id" value="${u.id}">
          <button class="btn sm" type="submit" onclick="return confirm('Give ${esc(u.email)} a new temporary password?')">Reset password</button></form>
        <form class="inline" method="post" action="/admin/user/delete"><input type="hidden" name="id" value="${u.id}">
          <button class="btn sm danger" type="submit" onclick="return confirm('Remove ${esc(u.email)} and permanently delete all of their tracking data?')">Remove</button></form>`}</div></td></tr>`).join("");
  const inviteRows = invites.length ? invites.map(i => `<tr>
      <td><div class="t1">${esc(i.note || "Untitled invite")}</div><div class="t2">Created ${when(i.created_at, "day")}</div></td>
      <td>${i.used_by ? `<span class="st open">Joined as ${esc(i.used_email || "a removed account")}</span>` : '<span class="st sched">Waiting</span>'}</td>
      <td><div class="actions">${i.used_by ? "" : `${copyBtn(link(i.code))}
        <form class="inline" method="post" action="/admin/invite/revoke"><input type="hidden" name="code" value="${esc(i.code)}">
          <button class="btn sm danger" type="submit">Revoke</button></form>`}</div></td></tr>`).join("")
    : `<tr><td colspan="3"><div class="empty">No invites yet.</div></td></tr>`;
  const body = `
  <div class="head"><div><h1>Friends</h1><div class="meta">Each person sees only their own emails.</div></div></div>
  ${notice}${createdBox}
  <div class="panel"><div class="ph"><h2>Invite someone</h2></div>
    <form method="post" action="/admin/invite" class="pb" style="display:flex;gap:10px;align-items:center;max-width:560px">
      <input type="text" name="note" placeholder="Who is it for? (a note for you)" style="flex:1">
      <button class="btn primary" type="submit">Create invite link</button>
    </form></div>
  <div class="panel"><div class="ph"><h2>People<span class="count">${users.length}</span></h2></div>
    <div style="overflow-x:auto"><table><thead><tr><th>Person</th><th class="r">Emails</th><th>Last sent</th><th>Joined</th><th></th></tr></thead>
    <tbody>${userRows}</tbody></table></div></div>
  <div class="panel"><div class="ph"><h2>Invites</h2></div>
    <div style="overflow-x:auto"><table><thead><tr><th>For</th><th>Status</th><th></th></tr></thead><tbody>${inviteRows}</tbody></table></div></div>`;
  return shell("Admin", body, "Admin", user);
}

// Emails MailSpy will send itself (send-later.js): Gmail drafts it sends at a set time.
