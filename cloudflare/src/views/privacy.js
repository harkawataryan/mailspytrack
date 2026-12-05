// The privacy policy.

import { esc } from "../util.js";
import { STYLE } from "./style.js";
import { MARK } from "./shared.js";

export function privacyPage(cfg, base) {
  const contact = cfg.contactEmail
    ? `email <a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a>`
    : "contact the person who invited you";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Privacy policy · MailSpy</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark">${STYLE}</head><body>
<main class="prose">
  <a class="logo" href="${esc(base)}" style="color:var(--text)">${MARK}<span>MailSpy</span></a>
  <h1>Privacy policy</h1>
  <p>MailSpy is a private, invite-only email tracker run by one person for themselves and a few friends. It is not a commercial service.</p>

  <h2>What MailSpy does</h2>
  <p>When a MailSpy user sends an email from Gmail with the MailSpy Chrome extension, the extension adds a tiny invisible image to the message and routes its links through ${esc(base)}. When the recipient's mail app loads that image or a link is clicked, MailSpy records it so the sender can see that the email was opened.</p>

  <h2>Signing in with Google and Gmail access</h2>
  <p>MailSpy users can sign in with Google. MailSpy then receives their name, email address and Google account ID, and, if they allow it, permission to manage labels in their Gmail (the <code>gmail.modify</code> permission). MailSpy uses that permission only to find the emails the user tracked in their own Sent mail, by recipient, date and subject, and to add or remove two labels on them: ✔ (sent) and ✔✔ (opened). If the user turns on <b>auto-try</b> for an email (sending to several possible addresses for one person, one at a time), MailSpy also looks for delivery-failure notices about that email, re-sends the user's own email to the next address the user chose when one bounces, and moves the failed copy and its failure notice to Trash. To show the user when someone replied, MailSpy looks at the Gmail conversation of each email the user tracked in the last 30 days and reads only the From and Date headers of its messages (and Gmail's marker for which of them the user sent), never their subject, body or attachments; it stores only when the reply arrived and the replier's name and address. Unless the user turns it off (Settings → Gmail checkmarks → <b>Hide tracking from my own Sent copy</b>), MailSpy also replaces the user's own Sent copy of each tracked email with an identical copy without the tracking image, so the user reading their own sent email (for example in the Gmail phone app) isn't counted as the recipient opening it. To do that it reads that one message in full (including attachments, in memory only, just long enough to make the copy), adds the copy to the same conversation with the same labels and date (nothing is sent to anyone), and moves the original to Trash, where Gmail deletes it after 30 days. If the user presses <b>Learn from my Gmail</b> (Settings → AI drafter), MailSpy reads, once, the user's own scheduled emails, the sent emails they tracked, up to about 20 recent sent emails that look like job or networking outreach, and the newest PDF resume they attached to a sent email; it sends those (with recipients reduced to name and company domain) to Anthropic's Claude API under the user's own API key, stores only the resulting short profile (facts about the user, notes on their writing style, and up to 3 of their own emails as examples, all visible and editable in Settings and removable with <b>Forget it</b>), and does not keep the emails or resume. It does not otherwise read, store or share the content of any email, and does not send, delete or change anything else. The access token is stored encrypted and can be removed any time under Settings → Gmail checkmarks → Disconnect, or in the Google account's security settings.</p>
  <p>MailSpy's use and transfer of information received from Google APIs adheres to the <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>, including the Limited Use requirements.</p>

  <h2>Data about MailSpy users</h2>
  <ul>
    <li>Your account: email address, optional name, and a hashed password (never the password itself).</li>
    <li>For each tracked email: the recipient's address and name as you entered them, the subject line, the links it contained, when it was sent or scheduled, and, with Gmail connected, when a reply arrived and who sent it.</li>
    <li>The extension reads the recipient, subject and body of an email only at the moment you click Send or Schedule send, to add tracking. It does not read your inbox, and it does not store email bodies.</li>
    <li>AI drafter (optional, only with your own Claude API key): when you press Draft, MailSpy sends what you typed about the email, the recipient's name, address, company and job title (if MailSpy knows it), what you wrote about yourself in Settings, your draft (if you ask to polish it) the message you're replying to, and your saved drafter profile (if you made one with Learn from my Gmail), to Anthropic's Claude API under your key, and passes the result back to you. MailSpy doesn't keep any of it. Your key is stored encrypted and never reaches the extension. Anthropic handles that data under its own terms for API customers.</li>
  </ul>

  <h2>Tracked documents and links</h2>
  <p>A MailSpy user can upload a PDF to share through a link, or create a short tracked link to any web page. PDFs are stored on Cloudflare until the user deletes them. When someone opens a shared PDF, MailSpy records when, for how long, which pages were on screen and for how long, and the same technical details as for emails below. When someone follows a tracked link, MailSpy records the click and then sends them on to the destination.</p>

  <h2>Data about email recipients</h2>
  <p>When a tracked email is opened or a link is clicked, MailSpy records the time, the IP address, the approximate location derived from it (city and country), and the browser or mail app's user agent. Many mail providers, including Gmail, fetch images through their own servers, in which case the IP address and location are the provider's, not the recipient's; MailSpy then shows "via Gmail" (or Yahoo, Outlook, Apple Mail) instead of a location. Apple Mail's Privacy Protection loads images whether or not the email is read, so those loads are shown as "may be automatic" and are not counted as opens.</p>

  <h2>How it's used and shared</h2>
  <ul>
    <li>Tracking data is shown only to the user who sent the email. Each user sees only their own emails.</li>
    <li>Data is never sold, used for advertising, or shared with anyone else.</li>
    <li>Data is stored on Cloudflare (Workers and D1) in the account of the person who runs this MailSpy, and is sent over HTTPS.</li>
  </ul>

  <h2>Keeping and deleting data</h2>
  <p>Data is kept until the account is removed. Removing an account deletes that user's emails and all tracking data attached to them. To ask for your data to be deleted, or for any question about this policy, ${contact}.</p>

  <h2>Recipients</h2>
  <p>If you received a tracked email and don't want opens recorded, turn off automatic image loading in your mail app. Link clicks pass through MailSpy before reaching their destination.</p>

  <p class="muted" style="margin-top:32px;font-size:13px">Last updated ${new Date().toISOString().slice(0, 10)}.</p>
</main></body></html>`;
}
