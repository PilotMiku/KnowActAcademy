import { motionEnabled } from './interface-motion.mjs';
// Leave vertical reading, overflowing formulas and browser edge gestures native.
function canStart(target, question) {
  if (target.closest('input,textarea,select,a,summary,[contenteditable],.question-actions')) return false;
  const control = target.closest('[data-action],button,[role="button"]');
  if (control && !control.matches('.option,img[data-action="zoom-image"]')) return false;
  for (let element = target; element && question.contains(element); element = element.parentElement) {
    if (element.scrollWidth > element.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(element).overflowX)) return false;
  }
  return true;
}

export function installQuestionGestures(root, { getSession, navigate }) {
  let gesture = null;
  function release() {
    for (const part of gesture?.parts ?? []) {
      const offset = part.style.translate;
      part.style.removeProperty('translate');
      if (part.isConnected && motionEnabled()) part.animate([{ translate:offset }, { translate:'0px' }],
        { duration:165, easing:'ease-out' });
    }
    gesture = null;
  }
  root.addEventListener('touchstart', event => {
    release();
    const session = getSession(), touch = event.touches[0];
    const question = event.target.closest('.question-main');
    if (!session || !question || event.touches.length !== 1 ||
        touch.clientX < 24 || touch.clientX > innerWidth - 24 ||
        !canStart(event.target, question) || !getSelection()?.isCollapsed) return;
    gesture = { id:touch.identifier, x:touch.clientX, y:touch.clientY,
      session:session.id, index:session.index, question, horizontal:false };
  }, { passive:true });
  root.addEventListener('touchmove', event => {
    if (!gesture) return;
    const touch = [...event.touches].find(touch => touch.identifier === gesture.id);
    if (event.touches.length !== 1 || !touch || !gesture.question.isConnected) { release(); return; }
    const dx = Math.abs(touch.clientX - gesture.x), dy = Math.abs(touch.clientY - gesture.y);
    if (!gesture.horizontal) {
      if (dx < 12 && dy < 12) return;
      if (dx <= dy * 1.6) { gesture = null; return; }
      gesture.horizontal = true;
    }
    if (event.cancelable) event.preventDefault();
    else { release(); return; }
    if (motionEnabled()) {
      gesture.parts ??= gesture.question.querySelectorAll(':scope > .question-title,:scope > .options,:scope > .blank-answer');
      const shift = 46 * Math.tanh((touch.clientX - gesture.x) / 132);
      for (const part of gesture.parts) part.style.translate = shift + 'px';
    }
  }, { passive:false });
  root.addEventListener('touchend', event => {
    const start = gesture; release();
    if (!start || event.touches.length) return;
    const touch = [...event.changedTouches].find(touch => touch.identifier === start.id);
    if (!touch || !start.horizontal || !start.question.isConnected) return;
    const dx = touch.clientX - start.x, dy = touch.clientY - start.y;
    // A delayed frame can stretch a deliberate swipe. Check the actual
    // displacement and leave long-press text selections alone.
    if (Math.abs(dx) < 60 || Math.abs(dx) <= Math.abs(dy) * 1.6 || !getSelection()?.isCollapsed) return;
    // Prevent a swipe on an option/image from also choosing it or opening zoom.
    if (event.cancelable) event.preventDefault();
    const session = getSession();
    if (!session || session.id !== start.session || session.index !== start.index) return;
    const index = session.index + (dx < 0 ? 1 : -1);
    if (index >= 0 && index < session.questionIds.length) navigate(index);
  }, { passive:false });
  root.addEventListener('touchcancel', release, { passive:true });
}
