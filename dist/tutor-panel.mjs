import { icon } from './ui.mjs';
import { moveTutor, stopTutorMotion } from './tutor-motion.mjs';

// Keep a live form on redraws of the same question, but cancel requests
// before replacing its source with a different question.
export function practicePanel({ sessionId, mount, sourceFor, onStudy, updateNavigationFeedback, panelLens }) {
  const slot = document.createElement('div');
  slot.className = 'tutor-slot';
  const panel = document.createElement('aside');
  slot.append(panel);
  panel.id = 'practice-tutor';
  panel.setAttribute('aria-labelledby','practice-tutor-title');
  panel.innerHTML = `<header class="ai-panel-head">
    <h2 id="practice-tutor-title">${icon('sparkle',21)} AI 学习助手</h2>
    <button type="button" class="text-btn" data-action="show-question-navigation" aria-controls="question-navigation">${icon('grid',15)} 题目导航</button>
    <button type="button" class="icon-btn ai-resize" aria-label="展开助手" aria-expanded="false">${icon('fullscreen',17)}</button>
    <button type="button" class="icon-btn" data-action="close-tutor" aria-label="收起 AI 学习助手">${icon('close',19)}</button>
  </header><div class="ai-panel-content"></div>`;
  const content = panel.querySelector('.ai-panel-content');
  const close = panel.querySelector('[data-action=close-tutor]');
  const resize = panel.querySelector('.ai-resize');
  let questionId, controller, trigger;
  resize.addEventListener('click',()=>{
    stopTutorMotion();
    const expanded = panel.toggleAttribute('data-expanded');
    resize.setAttribute('aria-expanded',String(expanded));
    resize.setAttribute('aria-label',expanded?'缩小助手':'展开助手');
    resize.innerHTML = icon(expanded?'exitFullscreen':'fullscreen',17);
    if (!expanded) keepQuestionVisible();
  });

  function keepQuestionVisible() {
    const title = document.getElementById('practice-question-title');
    if (!title || panel.hasAttribute('data-expanded') && resize.offsetWidth) return;
    const rect = title.getBoundingClientRect(), dock = panel.getBoundingClientRect();
    const top = (document.querySelector('.local-header')?.getBoundingClientRect().bottom || 0) + 12;
    const bottom = dock.left < rect.right ? dock.top : innerHeight - 76;
    if (rect.top < top || rect.bottom > bottom)
      window.scrollBy({top:rect.top-top,behavior:'instant'});
  }

  function sync(layout,question,index) {
    if (slot.parentNode !== layout || questionId !== question?.id) stopTutorMotion();
    if (slot.parentNode !== layout) layout.append(slot);
    for (const item of layout.closest('main').querySelectorAll('[data-action=open-tutor]'))
      item.setAttribute('aria-expanded','true');
    if (question && questionId === question.id && controller) {
      controller.updateResponse();
      return;
    }
    const switching = questionId !== undefined;
    controller?.dispose();
    controller = null;
    questionId = question?.id || '';
    panel.dataset.questionId = questionId || '';
    if (!question) {
      content.innerHTML = '<p class="ai-loading" role="status">正在载入下一题…</p>';
      return;
    }
    const source = sourceFor(question);
    source.number = index + 1;
    controller = mount({host:content,source,updateNavigationFeedback,onStudy:kind=>onStudy(kind,question.id)});
    return switching ? keepQuestionVisible : null;
  }

  return {
    sessionId, sync,
    refresh() { controller?.updateResponse(); },
    reveal(from,origin) {
      const opening = !trigger;
      trigger = from;
      keepQuestionVisible();
      if (opening) moveTutor({layout:slot.parentNode,panel,box:panel.getBoundingClientRect(),origin,panelLens});
      close.focus({preventScroll:true});
    },
    close(restoreFocus) {
      const layout = slot.parentNode;
      // Escape can interrupt the initial stretch. Pick up at its current bounds.
      const box = restoreFocus && (layout?.querySelector('.tutor-glass') || panel).getBoundingClientRect();
      stopTutorMotion();
      controller?.dispose();
      slot.remove();
      for (const item of document.querySelectorAll('[data-action=open-tutor]')) item.setAttribute('aria-expanded','false');
      if (!restoreFocus) return;
      const target = trigger?.isConnected && trigger.offsetWidth ? trigger :
        [...document.querySelectorAll('.tutor-entry')].find(item=>item.offsetWidth) ||
        document.querySelector('.practice-question [data-action=open-tutor]');
      target?.focus({preventScroll:true});
      moveTutor({layout,box,origin:target?.getBoundingClientRect(),panelLens});
    },
  };
}
