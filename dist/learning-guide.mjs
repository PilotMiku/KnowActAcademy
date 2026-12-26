import { practiceProgress } from './preparation.mjs';
import { button, icon } from './ui.mjs';

const key = () => 'zhixing-entry:' + new URL('./', location.href).pathname;
export function entryPreferences() {
  try { return JSON.parse(localStorage.getItem(key()) || '{}') || {}; } catch { return {}; }
}
export function rememberEntry(changes = {}) {
  try { localStorage.setItem(key(), JSON.stringify({ ...entryPreferences(), entered: true, ...changes })); } catch { /* Optional convenience. */ }
}
export function resumeRoute(state, now = Date.now(), bank = null) {
  const exam = state.exams.find(e => e.status === 'active' && e.endsAt > now);
  if (exam) return '/exam/' + encodeURIComponent(exam.id);
  if (bank && state.practice?.questionIds?.length && !state.practice.temporary && !state.practice.preparationId && practiceProgress(state.practice, bank).ready)
    return '/';
  if (state.practice?.questionIds?.length)
    return state.practice.preparationId && state.practice.preparationId === state.preparation?.id ? '/prepare?session=1' : '/practice?session=1';
  return state.preparation ? '/prepare' : '/';
}
export function guideHTML({ dismissible = false } = {}) {
  return `<section class="card learning-guide" aria-label="学习方式引导"><div class="guide-hero"><div class="guide-hero-copy"><h2>今天想怎么学？</h2><p>学习记录自动保存在当前浏览器。</p></div>
    ${dismissible ? button(icon('close',17), 'dismiss-guide', 'aria-label="收起引导" title="收起引导"', 'icon-btn') : ''}</div><div class="guide-options">
    <a href="#/practice?view=chapters" data-guide-destination>${icon('book', 23)}<strong>按章节练习</strong><p>按顺序做题，也可以随机抽题</p></a>
    <a href="#/prepare" data-guide-destination>${icon('target', 23)}<strong>测一测薄弱点</strong><p>先做最多 20 题，再针对弱项训练</p></a>
    <a href="#/knowledge" data-guide-destination>${icon('folder', 23)}<strong>阅读学习资料</strong><p>按分类查阅，自动记住阅读位置</p></a>
    </div>${dismissible ? '' : '<p class="format-note">换设备前请先在「数据备份」中导出记录。</p>'}</section>`;
}
