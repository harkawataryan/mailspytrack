// Pages shown on the short-link domain.

import { esc } from "../util.js";

export function shortShell(title, inner) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">
<style>
  :root { color-scheme: light dark; --bg:#fafafa; --fg:#18181b; --mute:#71717a; --line:#e4e4e7; }
  @media (prefers-color-scheme: dark) { :root { --bg:#0f0f11; --fg:#f4f4f5; --mute:#a1a1aa; --line:#27272a; } }
  * { box-sizing: border-box; }
  body { margin:0; min-height:100vh; display:grid; place-items:center; background:var(--bg); color:var(--fg);
         font: 15px/1.55 ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { width:min(420px, 88vw); text-align:center; }
  .mk { width:40px; height:40px; margin:0 auto 18px; border-radius:10px; border:1px solid var(--line);
        display:grid; place-items:center; }
  h1 { font-size:20px; font-weight:600; margin:0 0 6px; letter-spacing:-.01em; }
  p { margin:0; color:var(--mute); }
  a { color:inherit; }
</style></head><body><main>
<div class="mk"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg></div>
${inner}
</main></body></html>`;
}

export function shortHome(cfg) {
  const home = cfg.trackHome;
  return shortShell("Short links", `<h1>Short links</h1>
<p>This address hosts short links. Open a full link to be taken to its destination.</p>
${home ? `<p style="margin-top:14px"><a href="${esc(home)}">${esc(home.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</a></p>` : ""}`);
}

export function shortMissing() {
  return shortShell("Link not found", `<h1>Link not found</h1>
<p>This short link doesn't exist or has expired. Check that it was copied in full.</p>`);
}
