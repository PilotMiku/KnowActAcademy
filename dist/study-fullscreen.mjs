import { button, icon } from './ui.mjs';

const action = 'toggle-study-fullscreen';
const selector = '[data-action="' + action + '"]';

export function createStudyFullscreen(root) {
  const html = document.documentElement;
  let available = false;
  let layout = false;
  let busy = false;
  const native = () => document.fullscreenElement === html;

  function update() {
    const mode = layout ? 'layout' : native() ? 'native' : '';
    if (mode) html.dataset.studyFullscreen = mode;
    else delete html.dataset.studyFullscreen;
    const control = root.querySelector(selector);
    if (!control) return;
    const label = mode ? '退出全屏' : '全屏';
    control.setAttribute('aria-label', label);
    control.title = label;
    control.innerHTML = icon(mode ? 'exitFullscreen' : 'fullscreen', 19);
  }

  async function exit() {
    layout = false;
    if (native()) await document.exitFullscreen();
    update();
  }

  function setAvailable(value) {
    const leaving = available && !value;
    available = value;
    if (leaving) void exit().catch(update);
  }

  async function toggle() {
    if (busy || !available) return;
    busy = true;
    try {
      if (layout || native()) {
        await exit();
        return;
      }
      if (document.fullscreenEnabled && html.requestFullscreen) {
        try {
          await html.requestFullscreen({ navigationUI: 'hide' });
        } catch {
          layout = true;
        }
      } else {
        layout = true;
      }
      if (!available) await exit();
    } finally {
      busy = false;
      update();
    }
  }

  document.addEventListener('fullscreenchange', update);
  return {
    control: () => available ? button('', action, 'aria-label="全屏" title="全屏"', 'icon-btn navigation-control study-fullscreen-toggle') : '',
    setAvailable, update, toggle,
    inLayout: () => layout,
  };
}
