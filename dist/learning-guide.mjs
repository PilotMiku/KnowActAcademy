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
export function guidePracticeHref(subjectId) {
  return '#/practice?view=chapters' + (subjectId ? '&subject=' + encodeURIComponent(subjectId) : '');
}

function destinations(subjectId) {
  return `<div class="guide-options">
    <a href="${guidePracticeHref(subjectId)}" data-guide-destination data-guide-practice>${icon('book', 23)}<strong>按章节练习</strong><p>选择科目和章节，再按顺序或随机做题</p></a>
    <a href="#/prepare" data-guide-destination>${icon('target', 23)}<strong>测一测薄弱点</strong><p>先做最多 20 题，再针对弱项训练</p></a>
    <a href="#/knowledge" data-guide-destination>${icon('folder', 23)}<strong>阅读学习资料</strong><p>按分类查阅，自动记住阅读位置</p></a>
  </div>`;
}

export function guideHTML({ tutorial = false, replay = false, subjectId } = {}) {
  if (!tutorial) return `<section class="card learning-guide" aria-label="学习方式引导">
    <div class="guide-hero"><div class="guide-hero-copy"><h2>今天想怎么学？</h2></div>
      ${button('新手教程', 'open-guide', '', 'text-btn')}
      ${button(icon('close',17), 'dismiss-guide', 'aria-label="收起引导" title="收起引导"', 'icon-btn')}
    </div>${destinations(subjectId)}</section>`;

  const back = button(icon('back',15) + '上一步', 'tutorial-back', '', 'text-btn');
  return `<section class="card learning-guide tutorial" aria-label="新手教程" data-step="1">
    <div class="tutorial-head">
      <h2 tabindex="-1">新手教程 <small>1 / 3</small><span class="sr-only"></span></h2>
      <span class="tutorial-progress" aria-hidden="true"><i></i><i></i><i></i></span>
      ${replay ? '' : button('跳过', 'dismiss-guide', '', 'text-btn')}
    </div>
    <div data-lesson>
      ${destinations(subjectId)}
      <div class="tutorial-actions"><span>试答不计入学习记录</span>
        ${button('试答一题' + icon('arrow',15), 'tutorial-try', '', 'btn primary small')}
      </div>
    </div>
    <div data-lesson inert>
      <fieldset><legend>若 f(x) = 2x + 1，f(3) 是多少？</legend>
        <div class="tutorial-answers">${[5,7,9].map((n,i) => `<label>
          <input type="radio" name="tutorial-${replay ? 'dialog' : 'home'}" value="${n}">
          <span>${'ABC'[i]}</span>${n}</label>`).join('')}</div>
      </fieldset>
      <div class="tutorial-actions">${back}${button('确认答案', 'tutorial-check', 'disabled', 'btn primary small')}</div>
    </div>
    <div data-lesson inert>
      <p class="tutorial-result"><strong></strong> f(3) = 2 × 3 + 1 = 7</p>
      <p>正式练习答错的题会收进<a href="#/review" data-guide-destination>错题本</a>。</p>
      <p>进度存在本机浏览器，换机前请<a href="#/data" data-guide-destination>备份或同步</a>。</p>
      <div class="tutorial-actions">${back}${button('完成教程' + icon('check',16), 'finish-tutorial', '', 'btn primary small')}</div>
    </div>
  </section>`;
}

// Keep the example entirely inside the guide. No live question or saved
// answer is created, even when replaying it during a practice session.
export function changeLesson(action, control) {
  const guide = control.closest('.tutorial');
  const current = Number(guide.dataset.step);
  if (action === 'tutorial-check') {
    const answer = guide.querySelector('input:checked');
    if (!answer) return;
    guide.querySelector('.tutorial-result strong').textContent = answer.value === '7' ? '答对了！' : '正确答案是 B。';
  }
  const step = current + (action === 'tutorial-back' ? -1 : 1);
  guide.dataset.step = step;
  guide.querySelectorAll('[data-lesson]').forEach((panel, i) => panel.toggleAttribute('inert', i !== step - 1));
  const heading = guide.querySelector('h2');
  heading.querySelector('small').textContent = step + ' / 3';
  heading.querySelector('.sr-only').textContent = step === 3 ? guide.querySelector('.tutorial-result').textContent :
    step === 2 ? '选一个答案，再点确认答案。试答不计入学习记录。' : '';
  heading.focus({ preventScroll:true });
}
