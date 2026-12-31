export const defaultGlassTint = 20;
// Tint is composited by CSS. Changing the root style would also invalidate
// every reflection texture in the shared renderer.
export function applyGlassTint(value = defaultGlassTint, target = document.body) {
  target.style.setProperty('--glass-adjust', (value - defaultGlassTint) + '%');
}

export const defaultStudySettings = () => ({ fontSize: "normal", lineSpacing: "normal", focus: false, motion: "system", fullscreen: "auto" });
export function normalizeStudySettings(value) {
  return { fontSize: ["normal", "large", "larger"].includes(value?.fontSize) ? value.fontSize : "normal",
    lineSpacing: value?.lineSpacing === "relaxed" ? "relaxed" : "normal", focus: value?.focus === true,
    ...(Number.isInteger(value?.glassTint) && value.glassTint >= 0 && value.glassTint <= 100
      ? { glassTint:value.glassTint } : {}),
    motion: value?.motion === "reduced" ? "reduced" : "system",
    fullscreen: ["layout", "native"].includes(value?.fullscreen) ? value.fullscreen : "auto" };
}
export function resolvedTheme(theme, systemDark = false) {
  return theme === "dark" || theme === "system" && systemDark ? "dark" : "light";
}
export function applyPreferences(state) {
  const theme = resolvedTheme(state.theme, matchMedia("(prefers-color-scheme: dark)").matches);
  const settings = normalizeStudySettings(state.studySettings);
  const root = document.documentElement;
  const motion = settings.motion === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'full';
  applyGlassTint(settings.glassTint);
  // Writing the same dataset value still wakes the glass observers.
  if (root.dataset.theme !== theme) root.dataset.theme = theme;
  if (root.dataset.motion !== motion) root.dataset.motion = motion;
  root.style.colorScheme = theme;
  document.body.classList.toggle("dark", theme === "dark");
  document.body.classList.toggle("focus-study", settings.focus);
  if (document.body.dataset.fontSize !== settings.fontSize) document.body.dataset.fontSize = settings.fontSize;
  if (document.body.dataset.lineSpacing !== settings.lineSpacing) document.body.dataset.lineSpacing = settings.lineSpacing;
  for (const element of document.querySelectorAll("[data-theme-asset]")) {
    const source = element.dataset[theme === "dark" ? "darkSrc" : "lightSrc"];
    const attribute = element.tagName === "LINK" ? "href" : "src";
    if (element.getAttribute(attribute) !== source) element.setAttribute(attribute, source);
  }
  try { localStorage.setItem("zhixing-ui:" + new URL("./", location.href).pathname, JSON.stringify({ theme: state.theme, motion: settings.motion })); } catch { /* Optional first-paint cache. */ }
  return theme;
}

const entryKey = () => 'zhixing-entry:' + new URL('./', location.href).pathname;
export function entryPreferences() {
  try { return JSON.parse(localStorage.getItem(entryKey()) || '{}') || {}; } catch { return {}; }
}
function updateEntry(changes) {
  try { localStorage.setItem(entryKey(), JSON.stringify({ ...entryPreferences(), ...changes })); } catch { /* Optional convenience. */ }
}
export function rememberEntry(changes = {}) {
  updateEntry({ entered:true, ...changes });
}

// The first visit is per site and local calendar day. Showing the welcome
// screen must not dismiss the first-time tutorial or mark a lesson started.
export function needsWelcome() {
  return entryPreferences().welcomeDay !== new Date().toDateString();
}
export function rememberWelcome() {
  updateEntry({ welcomeDay:new Date().toDateString() });
}
