// The dashboard's stylesheet, shared by every page.

export const STYLE = `<style>
  :root {
    --bg:#fbfbfa; --panel:#ffffff; --sunk:#f6f6f4; --hover:#f4f4f2;
    --line:#e7e7e4; --line-2:#dcdcd8;
    --text:#191919; --text-2:#4a4a48; --muted:#83837f; --faint:#a9a9a5;
    --accent:#0d8a5f; --accent-soft:#e8f5ef;
    --blue:#2f6fde; --blue-soft:#ebf1fd; --amber:#a35d00; --amber-soft:#fdf3e4;
    --red:#c93a2e; --red-soft:#fdeceb;
    --btn:#191919; --btn-text:#ffffff;
    --r:8px; --r-sm:6px;
  }
  /* Dark: forced by the Appearance setting, or following the device unless forced light. */
  :root[data-theme="dark"] {
      --bg:#0f0f10; --panel:#151516; --sunk:#121213; --hover:#1b1b1d;
      --line:#262628; --line-2:#323235;
      --text:#ececea; --text-2:#bdbdb9; --muted:#8a8a86; --faint:#5f5f5c;
      --accent:#3fbf8c; --accent-soft:#11261d;
      --blue:#7aa7f5; --blue-soft:#141e30; --amber:#e3a64b; --amber-soft:#261c0c;
      --red:#f07a6f; --red-soft:#2a1412;
      --btn:#ececea; --btn-text:#111;
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) {
      --bg:#0f0f10; --panel:#151516; --sunk:#121213; --hover:#1b1b1d;
      --line:#262628; --line-2:#323235;
      --text:#ececea; --text-2:#bdbdb9; --muted:#8a8a86; --faint:#5f5f5c;
      --accent:#3fbf8c; --accent-soft:#11261d;
      --blue:#7aa7f5; --blue-soft:#141e30; --amber:#e3a64b; --amber-soft:#261c0c;
      --red:#f07a6f; --red-soft:#2a1412;
      --btn:#ececea; --btn-text:#111;
    }
  }
  * { box-sizing:border-box; }
  html { -webkit-text-size-adjust:100%; }
  body { margin:0; background:var(--bg); color:var(--text);
         font:14px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
         -webkit-font-smoothing:antialiased; }
  a { color:inherit; text-decoration:none; }
  a.link, .prose a { color:var(--accent); }
  a.link:hover, .prose a:hover { text-decoration:underline; }
  code, .mono { font:12px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  pre { font:12px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; background:var(--sunk);
        border:1px solid var(--line); border-radius:var(--r-sm); padding:12px 14px; margin:0; overflow:auto;
        white-space:pre-wrap; word-break:break-all; }
  .num { font-variant-numeric:tabular-nums; }
  .muted { color:var(--muted); }
  .faint { color:var(--faint); }

  /* header */
  .hd { background:var(--panel); border-bottom:1px solid var(--line); position:sticky; top:0; z-index:10; }
  .hd-in { max-width:1160px; margin:0 auto; padding:0 28px; height:52px; display:flex; align-items:center; gap:28px; }
  .logo { display:flex; align-items:center; gap:9px; font-weight:600; font-size:14px; letter-spacing:-.1px; }
  .logo svg { width:22px; height:22px; display:block; }
  .hd nav { display:flex; gap:22px; height:100%; }
  .hd nav a, .hd-r a { color:var(--muted); font-size:13.5px; display:flex; align-items:center; height:100%; border-bottom:2px solid transparent; margin-bottom:-1px; }
  .hd nav a:hover, .hd-r a:hover { color:var(--text); }
  .hd nav a.on, .hd-r a.on { color:var(--text); border-bottom-color:var(--text); }
  .hd-r { margin-left:auto; display:flex; align-items:center; gap:20px; height:100%; }
  .hd-r .who { color:var(--faint); font-size:13px; padding-left:20px; border-left:1px solid var(--line); height:20px; display:flex; align-items:center; }
  .acct { position:relative; height:100%; display:flex; align-items:center; }
  .acct summary { list-style:none; cursor:pointer; display:flex; align-items:center; height:100%; }
  .acct summary::-webkit-details-marker { display:none; }
  .acct .av { width:28px; height:28px; border-radius:50%; display:grid; place-items:center; background:var(--accent-soft); color:var(--accent);
              font-size:13px; font-weight:600; transition:box-shadow .12s; }
  .acct summary:hover .av, .acct[open] .av { box-shadow:0 0 0 3px var(--line); }
  .acct .menu { position:absolute; right:0; top:calc(100% + 6px); min-width:230px; padding:6px; background:var(--panel);
                border:1px solid var(--line); border-radius:var(--r, 10px); box-shadow:0 8px 24px rgba(0,0,0,.12); z-index:20; }
  .acct .me { display:flex; flex-direction:column; gap:2px; padding:8px 10px 10px; margin-bottom:4px; border-bottom:1px solid var(--line); font-size:13px; }
  .acct .me b { font-weight:600; color:var(--text); }
  .acct .me span { color:var(--muted); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .hd-r .acct .menu a { display:block; height:auto; margin:0; border:0; padding:8px 10px; border-radius:6px; color:var(--text); font-size:13.5px; }
  .hd-r .acct .menu a:hover, .hd-r .acct .menu a.on { background:var(--sunk); }

  /* layout */
  main { max-width:1160px; margin:0 auto; padding:32px 28px 72px; }
  .head { display:flex; align-items:flex-end; justify-content:space-between; gap:16px; margin-bottom:22px; }
  h1 { font-size:20px; font-weight:600; letter-spacing:-.3px; margin:0; }
  .head .meta { color:var(--muted); font-size:13px; margin-top:3px; }
  .crumb { font-size:13px; color:var(--muted); margin-bottom:10px; }
  .crumb a:hover { color:var(--text); }
  .cols { display:grid; grid-template-columns:minmax(0,1fr) 340px; gap:24px; align-items:start; }
  .cols.even { grid-template-columns:minmax(0,1fr) minmax(0,1fr); }
  @media (max-width:980px) { .cols, .cols.even { grid-template-columns:1fr; } .hd-r .who { display:none; } }

  /* panels */
  .panel { background:var(--panel); border:1px solid var(--line); border-radius:var(--r); }
  .panel + .panel { margin-top:24px; }
  .cols > .panel + .panel { margin-top:0; }
  .ph { display:flex; align-items:center; gap:12px; padding:12px 16px; border-bottom:1px solid var(--line); min-height:49px; }
  .ph h2 { font-size:13.5px; font-weight:600; margin:0; }
  .ph .count { color:var(--faint); font-size:13px; font-weight:400; margin-left:6px; }
  .ph .sp { flex:1; }
  .pb { padding:16px; }
  .empty { padding:28px 16px; color:var(--muted); font-size:13.5px; }
  .empty b { color:var(--text); font-weight:500; }

  /* metrics strip */
  .metrics { display:grid; grid-template-columns:repeat(var(--n,4),1fr); background:var(--panel); border:1px solid var(--line);
             border-radius:var(--r); margin-bottom:24px; }
  .metric { padding:16px 18px; border-left:1px solid var(--line); }
  .metric:first-child { border-left:0; }
  .metric .k { color:var(--muted); font-size:12.5px; }
  .metric .v { font-size:24px; font-weight:600; letter-spacing:-.5px; margin-top:2px; font-variant-numeric:tabular-nums; }
  .metric .v.sm { font-size:15px; letter-spacing:0; margin-top:6px; font-weight:500; }
  .metric .n { color:var(--faint); font-size:12.5px; margin-top:1px; }
  @media (max-width:720px) { .metrics { grid-template-columns:repeat(2,1fr); } .metric:nth-child(odd) { border-left:0; }
                             .metric:nth-child(n+3) { border-top:1px solid var(--line); } }

  /* tables */
  table { width:100%; border-collapse:collapse; }
  th { text-align:left; font-weight:500; font-size:12px; color:var(--muted); padding:9px 16px; border-bottom:1px solid var(--line); white-space:nowrap; }
  td { padding:11px 16px; border-bottom:1px solid var(--line); vertical-align:middle; }
  tr:last-child td { border-bottom:0; }
  th.r, td.r { text-align:right; }
  tr.row { cursor:pointer; }
  tr.row:hover td { background:var(--hover); }
  .t1 { font-weight:500; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:380px; }
  .t2 { color:var(--muted); font-size:12.5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:380px; }
  td.time { color:var(--muted); font-size:13px; white-space:nowrap; }
  tr.dim td { color:var(--faint); }
  tr.dim .t1 { font-weight:400; }

  /* status */
  .st { display:inline-flex; align-items:center; gap:7px; font-size:13px; white-space:nowrap; color:var(--text-2); }
  .st::before { content:""; width:6px; height:6px; border-radius:50%; background:var(--faint); flex:none; }
  .st.open { color:var(--text); } .st.open::before { background:var(--accent); }
  .st.sched::before { background:var(--blue); }
  .st.reply { color:var(--accent); font-weight:500; } .st.reply::before { background:var(--accent); box-shadow:0 0 0 2px var(--accent-soft); }
  .st.reply .d { font-weight:400; }
  .st .d { color:var(--muted); }
  .tag { font-size:11.5px; color:var(--muted); border:1px solid var(--line-2); border-radius:4px; padding:0 5px; line-height:17px; white-space:nowrap; }

  /* toolbar (search + filter) */
  .search { position:relative; width:220px; }
  .search input[type=text] { width:100%; height:30px; padding:0 30px; font-size:13px; }
  .search svg { position:absolute; left:9px; top:8px; width:14px; height:14px; color:var(--faint); }
  .search kbd { position:absolute; right:7px; top:6px; font:11px ui-monospace, monospace; color:var(--faint);
                border:1px solid var(--line-2); border-radius:4px; padding:0 4px; line-height:16px; }
  .seg { display:flex; border:1px solid var(--line-2); border-radius:var(--r-sm); overflow:hidden; }
  .seg button { border:0; background:none; padding:0 10px; height:28px; font:inherit; font-size:12.5px; color:var(--muted); cursor:pointer;
                border-left:1px solid var(--line-2); }
  .seg button:first-child { border-left:0; }
  .seg button:hover { color:var(--text); }
  .seg button.on { background:var(--sunk); color:var(--text); font-weight:500; }
  .seg a { display:flex; align-items:center; padding:0 12px; height:28px; font-size:12.5px; color:var(--muted); border-left:1px solid var(--line-2); }
  .seg a:first-child { border-left:0; }
  .seg a:hover { color:var(--text); }
  .seg a.on { background:var(--sunk); color:var(--text); font-weight:500; }
  .seg.tabs { display:flex; }
  th.sort { cursor:pointer; user-select:none; }
  th.sort:hover, th.sort.on { color:var(--text); }
  th.sort.on::after { content:" ↓"; }
  th.sort.on.asc::after { content:" ↑"; }
  @media (max-width:720px) { .seg { display:none; } .search { width:150px; } }
  .seg a { padding:0 10px; height:28px; display:flex; align-items:center; font-size:12.5px; color:var(--muted); border-left:1px solid var(--line-2); }
  .seg a:first-child { border-left:0; }
  .seg a:hover { color:var(--text); }
  .seg a.on { background:var(--sunk); color:var(--text); font-weight:500; }
  .tb { display:flex; align-items:center; gap:10px; flex-wrap:wrap; padding:10px 16px; border-bottom:1px solid var(--line); }
  .tb .search { flex:1 1 150px; width:auto; min-width:130px; max-width:260px; }
  .tb select { width:auto; height:30px; font-size:12.5px; padding:0 8px; }
  .tb .clear { font-size:12.5px; }
  @media (max-width:720px) { .tb .seg { display:flex; flex-wrap:wrap; } }
  #sent .t1 { max-width:330px; }
  #sentPanel.loading table { opacity:.5; transition:opacity .15s; }
  .pager { display:flex; align-items:center; gap:8px; padding:10px 16px; border-top:1px solid var(--line); font-size:12.5px; }
  .pager .sp { flex:1; }

  /* activity list */
  .ev { list-style:none; margin:0; padding:4px 0; }
  .ev li { display:grid; grid-template-columns:14px minmax(0,1fr) auto; gap:10px; padding:9px 16px; align-items:start; }
  .ev li + li { border-top:1px solid var(--line); }
  .ev .dot { width:7px; height:7px; border-radius:50%; margin-top:7px; background:var(--accent); }
  .ev .dot.click { background:var(--blue); }
  .ev .dot.off { background:transparent; border:1px solid var(--faint); }
  .ev .dot.warn { background:var(--amber); }
  .ev .l1 { font-size:13.5px; }
  .ev .l1 b { font-weight:500; }
  .ev .l2 { font-size:12.5px; color:var(--muted); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .ev .l2 a:hover { color:var(--text); text-decoration:underline; }
  .ev .tm { font-size:12px; color:var(--faint); white-space:nowrap; padding-top:1px; }
  .ev li.off .l1 { color:var(--muted); }

  /* links list */
  .links { list-style:none; margin:0; padding:0; }
  .links li { padding:11px 16px; }
  .links li + li { border-top:1px solid var(--line); }
  .links .u { display:flex; gap:12px; align-items:baseline; font-size:13px; }
  .links .u a { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--text-2); }
  .links .u a:hover { color:var(--accent); }
  .links .u b { font-weight:600; font-variant-numeric:tabular-nums; }
  .bar { height:3px; background:var(--sunk); border-radius:2px; margin-top:8px; overflow:hidden; }
  .bar i { display:block; height:100%; background:var(--accent); }

  /* forms */
  label { display:block; font-size:12.5px; font-weight:500; color:var(--text-2); margin:14px 0 6px; }
  label:first-child { margin-top:0; }
  .row2:not(:first-child) label { margin-top:14px; }
  input[type=text], input[type=email], input[type=password], textarea, select {
    width:100%; height:34px; background:var(--panel); color:var(--text); border:1px solid var(--line-2);
    border-radius:var(--r-sm); padding:0 10px; font:inherit; font-size:13.5px; }
  textarea { height:auto; min-height:180px; padding:9px 10px; resize:vertical; line-height:1.5; }
  input:focus, textarea:focus, select:focus { outline:none; border-color:var(--accent); box-shadow:0 0 0 3px var(--accent-soft); }
  .hint { color:var(--muted); font-size:12.5px; margin-top:6px; }
  .row2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
  @media (max-width:640px) { .row2 { grid-template-columns:1fr; } }
  .btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; height:32px; padding:0 12px; border-radius:var(--r-sm);
         font:inherit; font-size:13px; font-weight:500; cursor:pointer; border:1px solid var(--line-2); background:var(--panel); color:var(--text); white-space:nowrap; }
  .btn:hover { background:var(--hover); }
  .btn.primary { background:var(--btn); color:var(--btn-text); border-color:var(--btn); }
  .btn.primary:hover { opacity:.88; }
  .btn.danger { color:var(--red); }
  .btn.danger:hover { background:var(--red-soft); border-color:var(--red-soft); }
  .btn.block { width:100%; height:36px; }
  .btn.sm { height:28px; padding:0 10px; font-size:12.5px; }
  .actions { display:flex; gap:6px; justify-content:flex-end; }
  form.inline { display:inline; }

  /* notices */
  .note { padding:10px 14px; border-radius:var(--r-sm); margin-bottom:18px; font-size:13.5px; border:1px solid var(--line); background:var(--panel); }
  .note.ok { border-color:color-mix(in srgb, var(--accent) 35%, var(--line)); background:var(--accent-soft); }
  .note.bad { border-color:color-mix(in srgb, var(--red) 35%, var(--line)); background:var(--red-soft); color:var(--red); }
  .note.info { background:var(--sunk); }
  .note pre { margin-top:8px; background:var(--panel); }


  /* settings controls */
  input[type=number] { width:90px; height:34px; background:var(--panel); color:var(--text); border:1px solid var(--line-2);
    border-radius:var(--r-sm); padding:0 8px; font:inherit; font-size:13.5px; }
  input[type=file] { font:inherit; font-size:13px; color:var(--text-2); }
  input[type=checkbox] { accent-color:var(--accent); width:15px; height:15px; margin:0; flex:none; }
  label.chk { display:flex; align-items:center; gap:10px; margin:0 0 10px; font-weight:400; font-size:13.5px; color:var(--text); cursor:pointer; }
  label.chk:last-child { margin-bottom:0; }
  .frow { display:flex; align-items:center; gap:10px; flex-wrap:wrap; font-size:13.5px; margin-bottom:12px; }
  .frow:last-child { margin-bottom:0; }
  .frow .u { color:var(--muted); }
  textarea.list { min-height:84px; font:12.5px/1.6 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .savebar { position:sticky; bottom:0; display:flex; justify-content:flex-end; gap:12px; align-items:center;
             padding:14px 0; margin-top:8px; border-top:1px solid var(--line); background:var(--bg); }
  .gbtn { display:flex; align-items:center; justify-content:center; gap:10px; height:42px; border-radius:var(--r-sm); border:1px solid var(--line-2);
          background:#fff; color:#1f1f1f; font:500 14px/1 Roboto, Arial, sans-serif; text-decoration:none; }
  .gbtn:hover { background:#f8f9fa; box-shadow:0 1px 3px rgba(60,64,67,.2); }
  .or { display:flex; align-items:center; gap:12px; margin:18px 0 6px; color:var(--faint); font-size:12px; }
  .or::before, .or::after { content:""; flex:1; height:1px; background:var(--line); }
  .autosave { position:fixed; left:50%; bottom:22px; transform:translate(-50%, 8px); opacity:0; pointer-events:none; z-index:40;
              padding:8px 14px; border-radius:999px; background:var(--text); color:var(--bg); font-size:13px;
              transition:opacity .15s, transform .15s; }
  .autosave.on { opacity:1; transform:translate(-50%, 0); }
  .autosave.ok::before { content:"✓ "; }
  .autosave.bad { background:var(--red, #d93025); color:#fff; }
  .ev .dot.doc { background:var(--amber); }

  /* people: open-time pattern */
  .hours { display:grid; grid-template-columns:repeat(24,minmax(0,1fr)); gap:2px; align-items:end; height:72px; }
  .hours i { display:block; background:var(--accent); border-radius:2px 2px 0 0; min-height:2px; opacity:.85; }
  .hours i.z { background:var(--line); opacity:1; }
  .hours-ax { display:grid; grid-template-columns:repeat(4,1fr); color:var(--faint); font-size:11.5px; margin-top:6px; }
  .usual { font-size:15px; font-weight:500; margin-bottom:12px; }
  .pages-chart { list-style:none; margin:0; padding:12px 16px; }
  .pages-chart li { display:grid; grid-template-columns:56px minmax(0,1fr) 64px; gap:12px; align-items:center; font-size:13px; padding:4px 0; }
  .pages-chart .bar { margin:0; height:8px; }
  .pages-chart .s { text-align:right; color:var(--muted); font-variant-numeric:tabular-nums; }
  .upload { display:flex; gap:10px; align-items:center; flex-wrap:wrap; }
  .copy-in { display:flex; gap:8px; align-items:center; }
  .copy-in input { flex:1; font:12.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; height:30px; }

  /* appearance picker */
  .themes { display:grid; grid-template-columns:repeat(3, minmax(0, 150px)); gap:14px; }
  label.th { margin:0; cursor:pointer; display:block; font-size:13px; font-weight:500; color:var(--muted); }
  .th input { position:absolute; opacity:0; pointer-events:none; }
  .sw { display:block; height:78px; border-radius:var(--r-sm); border:1px solid var(--line-2); margin-bottom:8px;
        position:relative; overflow:hidden; transition:border-color .12s, box-shadow .12s; }
  .sw::before { content:""; position:absolute; left:12px; right:26px; top:14px; height:8px; border-radius:3px; background:var(--x1); }
  .sw::after { content:""; position:absolute; left:12px; right:50px; top:30px; height:8px; border-radius:3px; background:var(--x2); }
  .sw i { position:absolute; left:12px; bottom:12px; width:34px; height:12px; border-radius:3px; background:var(--x3); }
  .sw-light { background:#fbfbfa; --x1:#dcdcd8; --x2:#e7e7e4; --x3:#191919; }
  .sw-dark { background:#151516; --x1:#3a3a3d; --x2:#2a2a2c; --x3:#ececea; }
  .sw-system { background:linear-gradient(135deg, #fbfbfa 0 50%, #151516 50% 100%); --x1:#a9a9a5; --x2:#8a8a86; --x3:#3fbf8c; }
  .th:hover .sw { border-color:var(--faint); }
  .th input:checked + .sw { border-color:var(--accent); box-shadow:0 0 0 1px var(--accent); }
  .th input:focus-visible + .sw { outline:2px solid var(--accent); outline-offset:2px; }
  .th input:checked ~ span { color:var(--text); }
  @media (max-width:520px) { .themes { grid-template-columns:repeat(3, 1fr); gap:8px; } }

  /* settings */
  .sect { display:grid; grid-template-columns:260px minmax(0,1fr); gap:32px; padding:26px 0; border-top:1px solid var(--line); }
  .sect:first-of-type { border-top:0; padding-top:4px; }
  .sect h3 { font-size:14px; font-weight:600; margin:0 0 4px; }
  .sect p.d { color:var(--muted); font-size:13px; margin:0; }
  .sect .body { max-width:520px; }
  .kv { width:100%; }
  .kv td { padding:9px 0; border-bottom:1px solid var(--line); font-size:13.5px; }
  .kv td:first-child { color:var(--muted); width:55%; }
  @media (max-width:820px) { .sect { grid-template-columns:1fr; gap:12px; } }

  /* toast */
  #toast { position:fixed; right:20px; bottom:20px; display:flex; flex-direction:column; gap:8px; z-index:50; }
  .toast { background:var(--text); color:var(--bg); padding:10px 14px; border-radius:var(--r-sm); font-size:13px; max-width:340px;
           box-shadow:0 8px 24px rgba(0,0,0,.18); animation:in .2s ease-out; }
  @keyframes in { from{transform:translateY(6px);opacity:0} to{transform:none;opacity:1} }

  /* auth pages */
  .auth { min-height:100vh; display:grid; place-items:center; padding:24px; }
  .auth .box { width:100%; max-width:360px; }
  .auth .logo { justify-content:center; margin-bottom:28px; font-size:15px; }
  .auth .logo svg { width:28px; height:28px; }
  .auth h1 { font-size:18px; text-align:center; }
  .auth .lead { text-align:center; color:var(--muted); font-size:13.5px; margin:6px 0 22px; }
  .auth .panel { padding:22px; }
  .auth .fine { color:var(--muted); font-size:12px; text-align:center; margin-top:14px; }

  /* document */
  .prose { max-width:680px; }
  .prose h1 { font-size:24px; margin:26px 0 6px; }
  .prose h2 { font-size:15px; font-weight:600; margin:28px 0 6px; }
  .prose p, .prose li { color:var(--text-2); font-size:14.5px; line-height:1.65; }
  .prose ul { padding-left:20px; }
</style>`;
