// Sign-in and sign-up pages.

import { esc, now } from "../util.js";
import { STYLE } from "./style.js";
import { MARK } from "./shared.js";

export function login(cfg, { mode = "login", error = "", form = {} } = {}) {
  const err = error ? `<div class="note bad">${esc(error)}</div>` : "";
  let title = "Sign in to MailSpy", lead = "", inner;
  if (mode === "disabled") {
    inner = `<div class="note info" style="margin:0">Sign-in is off because MailSpy isn't set up yet. In the <code>cloudflare</code> folder, run <code>npm run setup</code>.</div>`;
  } else if (mode === "claim") {
    title = "Claim the owner account";
    lead = "MailSpy now has accounts. Claim the owner account to keep everything you've tracked so far.";
    inner = `${err}<form method="post" action="${esc(cfg.loginPath)}">
      <label>Email</label><input type="email" name="email" required autofocus value="${esc(form.email || "")}" autocomplete="email">
      <label>Name</label><input type="text" name="name" value="${esc(form.name || "")}" autocomplete="name" placeholder="Optional">
      <label>Current dashboard password</label><input type="password" name="password" required autocomplete="current-password">
      <div style="margin-top:18px"><button class="btn primary block" type="submit">Claim account</button></div></form>
      <p class="fine">After this you sign in with this email and the same password.</p>`;
  } else {
    const google = cfg.googleClientId ? `${googleButton("/auth/google?mode=signin", "Continue with Google")}<div class="or"><span>or use your password</span></div>` : "";
    inner = `${err}${google}<form method="post" action="${esc(cfg.loginPath)}">
      <label>Email</label><input type="email" name="email" required ${google ? "" : "autofocus "}value="${esc(form.email || "")}" autocomplete="email">
      <label>Password</label><input type="password" name="password" required autocomplete="current-password">
      <div style="margin-top:18px"><button class="btn ${google ? "" : "primary "}block" type="submit">Sign in</button></div></form>`;
  }
  return authPage("Sign in", title, lead, inner);
}

// Google's sign-in button (their "G" mark and wording).
export const G_MARK = `<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
export function googleButton(href, label) {
  return `<a class="gbtn" href="${esc(href)}">${G_MARK}<span>${esc(label)}</span></a>`;
}

export function signup({ code, error = "", form = {}, google = false }) {
  const err = error ? `<div class="note bad">${esc(error)}</div>` : "";
  const g = google ? `${googleButton(`/auth/google?mode=signup&code=${encodeURIComponent(code)}`, "Sign up with Google")}<div class="or"><span>or make a password</span></div>` : "";
  const inner = `${err}${g}<form method="post" action="/signup?code=${encodeURIComponent(code)}">
    <label>Email</label><input type="email" name="email" required autofocus value="${esc(form.email || "")}" autocomplete="email">
    <label>Name</label><input type="text" name="name" value="${esc(form.name || "")}" autocomplete="name">
    <div class="row2">
      <div><label>Password</label><input type="password" name="password" required minlength="10" autocomplete="new-password"></div>
      <div><label>Repeat</label><input type="password" name="password2" required minlength="10" autocomplete="new-password"></div>
    </div>
    <div class="hint">At least 10 characters.</div>
    <div style="margin-top:18px"><button class="btn ${g ? "" : "primary "}block" type="submit">Create account</button></div></form>
    <p class="fine">By creating an account you agree to the <a class="link" href="/privacy">privacy policy</a>.</p>`;
  return authPage("Join MailSpy", "Create your account", "You've been invited to MailSpy, email tracking for Gmail.", inner);
}

export function authPage(title, heading, lead, inner) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)} · MailSpy</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">${STYLE}</head><body>
<div class="auth"><div class="box">
  <div class="logo">${MARK}<span>MailSpy</span></div>
  <h1>${esc(heading)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : `<div style="height:22px"></div>`}
  <div class="panel">${inner}</div>
</div></div></body></html>`;
}

// ---------------------------------------------------------------- short-link address
// What someone sees if they visit the short-link address itself: a plain,
// unbranded link-shortener page. Nothing here mentions tracking or MailSpy.
