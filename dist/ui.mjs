const paths = {
  code: "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  fork: "M8 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm13 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm-6.5 14a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM5.5 7.5V9a3 3 0 0 0 3 3h7a3 3 0 0 0 3-3V7.5M12 12v4.5",
  external: "M14 4h6v6m0-6-9 9m-1-8H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4",
  devices: "M11 16H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v1M9 16v4m-4 0h6m5-10h4a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm1.5 8h1",
  calculator: "M5 2h14v20H5z M8 6h8 M8 11h1 M12 11h1 M16 11h.1 M8 15h1 M12 15h1 M16 15v4 M8 19h1 M12 19h1",
  home: "M3 10 12 3l9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z M9 21v-8h6v8",
  book: "M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-3H4z M13 7a3 3 0 0 1 3-3h5v14h-4a4 4 0 0 0-4 3",
  notebook: "M19 7V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2 M2 7h4M2 12h4M2 17h4 M9 7h5 M10 17l.7-3.2 8.4-8.4a1.8 1.8 0 0 1 2.5 2.5l-8.4 8.4z M17.5 7l2.5 2.5",
  headphones: "M3 15v-3a9 9 0 0 1 18 0v3 M3 14a2 2 0 0 1 2-2h2a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a3 3 0 0 1-3-3z M21 14a2 2 0 0 0-2-2h-2a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h1a3 3 0 0 0 3-3z",
  exam: "M7 4h10v3H7z M7 5H5v16h14V5h-2 M8 12h8 M8 16h5",
  mistake: "M14 3H5v18h14V8z M14 3v5h5 M9 12l6 5 M15 12l-6 5",
  star: "m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9Z",
  chart: "M4 20V10 M10 20V4 M16 20v-7 M22 20H2",
  folder: "M3 7V4h6l2 3h10v13H3z",
  arrow: "M5 12h14 M13 6l6 6-6 6",
  chevron: "m9 5 7 7-7 7",
  search: "M20 20l-5-5 M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14",
  moon: "M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5 19 19 M19 5l-1.5 1.5 M6.5 17.5 5 19",
  menu: "M4 6h16 M4 12h16 M4 18h16",
  close: "M6 6l12 12 M18 6 6 18",
  check: "m5 12 4 4L19 6",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v5l3 2",
  calendar: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M7 3v4 M17 3v4 M3 10h18 M8 15h3",
  flame:
    "M13 3c2 5 6 6 6 11a7 7 0 0 1-14 0c0-3 2-5 4-7 0 3 1 4 2 4 2-2 2-5 2-8Z",
  upload: "M12 16V3 M7 8l5-5 5 5 M4 14v6h16v-6",
  download: "M12 3v13 M7 11l5 5 5-5 M4 16v5h16v-5",
  settings:
    "M9.13 5.07L10.19 4.72L10.26 2.15L13.74 2.15L13.81 4.72L14.87 5.07L14.87 5.07L15.86 5.57L17.74 3.81L20.19 6.26L18.43 8.14L18.93 9.13L18.93 9.13L19.28 10.19L21.85 10.26L21.85 13.74L19.28 13.81L18.93 14.87L18.93 14.87L18.43 15.86L20.19 17.74L17.74 20.19L15.86 18.43L14.87 18.93L14.87 18.93L13.81 19.28L13.74 21.85L10.26 21.85L10.19 19.28L9.13 18.93L9.13 18.93L8.14 18.43L6.26 20.19L3.81 17.74L5.57 15.86L5.07 14.87L5.07 14.87L4.72 13.81L2.15 13.74L2.15 10.26L4.72 10.19L5.07 9.13L5.07 9.13L5.57 8.14L3.81 6.26L6.26 3.81L8.14 5.57L9.13 5.07Z M12 8.7a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6",
  leaf: "M20 3C9 3 3 8 5 16c8 5 15-2 15-13Z M4 21 15 9",
  target:
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8",
  plus: "M12 4v16 M4 12h16",
  refresh: "M20 7v5h-5 M20 12a8 8 0 1 0-2 6",
  lock: "M6 10h12v11H6z M8 10V6a4 4 0 0 1 8 0v4",
  chat: "M21 11a8.5 8.5 0 0 1-9 8.5 10 10 0 0 1-4-.8L3 21l1.4-5A8 8 0 0 1 3 11a8.5 8.5 0 0 1 9-8.5A8.5 8.5 0 0 1 21 11Z M8 9h8M8 13h5",
  lightbulb: "M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm1 3h4m-2-3v-6l-2-2m2 2 2-2",
  layers: "m12 3 10 5-10 5L2 8z M2 12l10 5 10-5 M2 16l10 5 10-5",
  key: "M14 13a6 6 0 1 0-4-4l-7 7v5h5v-3h3v-2l3-3Zm2.5-6.5v.01",
  server: "M5 3h14a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM5 14h14a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2ZM7 6.5h.2M7 17.5h.2",
  send: "M12 20V4M5 11l7-7 7 7",
  sparkle: "M10 4c.9 6 2.8 8 8 9-5.2 1-7.1 3-8 9-.9-6-2.8-8-8-9 5.2-1 7.1-3 8-9Z M19 2v6m-3-3h6",
  spark: "m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z",
  back: "M19 12H5 M11 6l-6 6 6 6",
  trash: "M4 6h16 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 11v6 M12 7h.01",
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  fullscreen: "M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6",
  exitFullscreen: "M3 9h6V3m12 6h-6V3M3 15h6v6m12-6h-6v6",
  person: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
};
function icon(name, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] ?? paths.book}"/></svg>`;
}
function brandIcon(theme = "light") {
  const light = "./apple-touch-icon.png", dark = "./apple-touch-icon-dark.png";
  return `<img src="${theme === "dark" ? dark : light}" data-theme-asset data-light-src="${light}" data-dark-src="${dark}" width="48" height="48" alt="">`;
}
function esc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
const attr = esc;
function button(label, action, extra = "", className = "btn") {
  return `<button type="button" class="${className}" data-action="${action}" ${extra}>${label}</button>`;
}
export function dropAction(label, href, className) {
  return `<a class="${attr(className)} drop-action" href="${attr(href)}"><i class="drop-glass" aria-hidden="true"></i><span>${esc(label)}</span>${icon('arrow', 20)}</a>`;
}
function head(title, description, action = "") {
  return `<header class="page-head"><div><h1>${title}</h1>${description ? `<p class="subtitle">${description}</p>` : ""}${action ? `<nav class="page-links" aria-label="相关页面">${action}</nav>` : ""}</div></header>`;
}

function empty(
  title,
  description,
  action = `${button(`${icon("upload", 15)} 导入原题`, "choose-file", "", "btn primary")}`,
) {
  return `<div class="empty"><div class="empty-symbol">${icon("book", 27)}</div><h2>${title}</h2><p>${description}</p><div class="flex">${action}</div></div>`;
}

export { icon, brandIcon, esc, attr, button, head, empty };
