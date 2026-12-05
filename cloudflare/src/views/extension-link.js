// The page that hands the extension its key after Google sign-in.

import { esc } from "../util.js";
import { STYLE } from "./style.js";
import { MARK } from "./shared.js";

// ---------------------------------------------------------------- extension sign-in
// After "Sign in with Google" from the extension, this page hands the extension
// its key: the extension's content script reads the data-* attributes below,
// saves them, and marks the page done.
export function extensionLink(user) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Connecting MailSpy</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">${STYLE}</head><body>
<div class="auth"><div class="box" style="text-align:center">
  <div class="logo" style="justify-content:center">${MARK}<span>MailSpy</span></div>
  <div id="mailspy-ext-link" data-key="${esc(user.api_key)}" data-email="${esc(user.email)}" data-name="${esc(user.name || "")}"></div>
  <h1 id="t">Connecting the extension…</h1>
  <p class="lead" id="d">Keep this tab open for a moment.</p>
  <p id="x" style="display:none"><a class="btn" href="/">Go to your dashboard</a></p>
</div></div>
<script>
(function () {
  var box = document.getElementById("mailspy-ext-link");
  function done() {
    document.getElementById("t").textContent = "You're signed in";
    document.getElementById("d").textContent = "The MailSpy extension is connected to " + box.getAttribute("data-email") + ". You can close this tab.";
    document.getElementById("x").style.display = "";
  }
  if (box.getAttribute("data-connected")) return done();
  new MutationObserver(function () { if (box.getAttribute("data-connected")) done(); }).observe(box, { attributes: true });
  setTimeout(function () {
    if (box.getAttribute("data-connected")) return;
    document.getElementById("t").textContent = "The extension didn't respond";
    document.getElementById("d").textContent = "Make sure the MailSpy extension is installed and turned on, then try signing in from it again.";
    document.getElementById("x").style.display = "";
  }, 6000);
})();
</script></body></html>`;
}
