// HTML pages for the dashboard.
// Design: neutral greys, one accent used only for meaning (opened / links / focus),
// hairline borders instead of shadows, type-led hierarchy, tabular numbers.
//
// One module per page lives in views/; this file gathers them so callers
// can keep writing `import * as views from "./views.js"`.

export * from "./views/emails.js";
export * from "./views/settings.js";
export * from "./views/admin.js";
export * from "./views/send-later.js";
export * from "./views/docs-links.js";
export * from "./views/people.js";
export * from "./views/privacy.js";
export * from "./views/auth.js";
export * from "./views/short-links.js";
export * from "./views/find.js";
export * from "./views/templates.js";
export * from "./views/extension-link.js";
