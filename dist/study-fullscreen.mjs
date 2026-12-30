import { button, icon } from './ui.mjs';

const action = 'toggle-study-fullscreen';
const selector = '[data-action="' + action + '"]';
const requestTimeout = 1200;

export function createStudyFullscreen(root, getPreference) {
  const html = document.documentElement;
  const touchPrimary = matchMedia('(hover: none) and (pointer: coarse)');
  let available = false;
  let showToolbar = false;
  let layout = false;
  let busy = false;
  let pending = null;
  const native = () => document.fullscreenElement === html;
  const active = () => layout || native();

  function update() {
    const mode = layout ? 'layout' : native() && !pending?.abandoned ? 'native' : '';
    if (mode) html.dataset.studyFullscreen = mode;
    else delete html.dataset.studyFullscreen;
    const settingsControl = document.querySelector(`dialog ${selector}`);
    if (settingsControl) settingsControl.textContent = mode ? '退出全屏' : '进入全屏';
    const control = root.querySelector(selector);
    if (!control) return;
    control.hidden = !available || (!showToolbar && !mode);
    const label = mode ? '退出全屏' : '全屏';
    control.setAttribute('aria-label', label);
    control.title = label;
    control.innerHTML = icon(mode ? 'exitFullscreen' : 'fullscreen', 19);
  }

  function setLayout(value, preservePosition = true) {
    if (layout === value) return;
    const anchor = preservePosition && scrollY > 0
      ? root.querySelector('.question-main') ?? root.querySelector('.local-main > :first-child')
      : null;
    const top = anchor?.getBoundingClientRect().top;
    // The previous stem offset included a different header and session title.
    root.querySelector('.local-main[data-study-session]')?.style.removeProperty('margin-top');
    layout = value;
    update();
    if (anchor) window.scrollBy({ top:anchor.getBoundingClientRect().top - top, behavior:'instant' });
  }

  async function exit(preservePosition = true) {
    setLayout(false, preservePosition);
    if (native()) await document.exitFullscreen();
    update();
  }

  function setAvailable(value, toolbar) {
    const leaving = available && !value;
    available = value;
    showToolbar = toolbar;
    if (leaving && pending) pending.abandoned = true;
    if (leaving) void exit(false).catch(update);
  }

  async function enterNative() {
    const request = { abandoned:false };
    pending = request;
    let timer;
    let enter;
    try {
      enter = html.requestFullscreen({ navigationUI:'hide' });
    } catch {
      pending = null;
      return false;
    }
    const result = Promise.resolve(enter).then(async () => {
        if (request.abandoned && native()) await exitNative();
        return native();
      }, () => false).finally(() => {
        pending = null;
        update();
      });
    const elapsed = new Promise(resolve => {
      timer = setTimeout(() => {
        request.abandoned = true;
        resolve(false);
      }, requestTimeout);
    });
    try {
      return await Promise.race([result, elapsed]);
    } finally {
      clearTimeout(timer);
    }
  }

  async function exitNative() {
    try { await document.exitFullscreen(); } catch { update(); }
  }

  async function toggle() {
    if (busy || !available) return;
    busy = true;
    try {
      if (active()) {
        await exit();
        return;
      }
      const preference = getPreference();
      const prefersNative = preference === 'native' || (preference !== 'layout' && !touchPrimary.matches);
      const entered = prefersNative && !pending && document.fullscreenEnabled && html.requestFullscreen && await enterNative();
      setLayout(available && !entered);
      if (!available && native()) await exit();
    } finally {
      busy = false;
      update();
    }
  }

  document.addEventListener('fullscreenchange', update);
  return {
    control: () => available ? button('', action,
      `aria-label="全屏" title="全屏"${showToolbar || active() ? '' : ' hidden'}`,
      'icon-btn navigation-control study-fullscreen-toggle') : '',
    setAvailable, update, toggle, active,
    inLayout: () => layout,
  };
}
