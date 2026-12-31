import { glassSpring } from './glass-controls.mjs';
import { motionEnabled } from './interface-motion.mjs';

let active;
export function stopTutorMotion() {
  active?.();
}

// Only the empty lens stretches. The live form keeps its own layout, and a
// dismissed assistant can release its request and fields immediately.
export function moveTutor({layout, panel, box, origin, panelLens}) {
  stopTutorMotion();
  if (!motionEnabled() || !layout?.animate || !box?.width || !box.height || !origin?.width ||
      !origin.height || origin.bottom <= 0 || origin.top >= innerHeight || document.hidden ||
      matchMedia('(forced-colors:active), (prefers-reduced-transparency:reduce), (prefers-contrast:more)').matches) return;

  const light = document.documentElement.hasAttribute('data-light-effects');
  const spring = !light && glassSpring?.({bounce:.24,visualDuration:.29});
  const enter = spring && CSS.supports('animation-timing-function',spring.easing)
    ? {duration:spring.ms,easing:spring.easing}
    : {duration:light ? 230 : 410,easing:'cubic-bezier(.2,.78,.22,1.06)'};
  const dx = origin.left + origin.width/2 - box.left - box.width/2;
  const dy = origin.top + origin.height/2 - box.top - box.height/2;
  const button = {
    transform:`translate(${dx}px,${dy}px) scale(${origin.width/box.width},${origin.height/box.height})`,
    borderRadius:`${Math.min(.5,origin.height/(2*origin.width))*100}% / 50%`,
  };
  const round = {borderRadius:'16% / 14%'};
  const card = {transform:'translate(0,0) scale(1,1)',borderRadius:'var(--tutor-radius)'};
  const shell = document.createElement('div');
  shell.className = 'tutor-glass';
  shell.setAttribute('aria-hidden','true');
  shell.dataset.glassSkip = '';
  Object.assign(shell.style,{
    left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px',
  });
  layout.append(shell);
  const release = panelLens?.(shell);
  const animations = [];
  if (panel) {
    // Keep hit targets still even if a pointer or tab key interrupts the
    // first frame. Only reveal the content when the lens has almost arrived.
    animations.push(shell.animate([button,round,card],enter),
      shell.animate([{opacity:1,offset:.78},{opacity:0}],{duration:light?220:330,fill:'forwards'}),
      panel.animate([{opacity:0},{opacity:1}],{delay:light?75:156,duration:light?105:125,fill:'backwards'}));
  } else {
    animations.push(shell.animate([card,round,button],{duration:220,easing:'cubic-bezier(.42,0,.26,1)',fill:'forwards'}),
      shell.animate([{opacity:1,offset:.45},{opacity:0}],{duration:220,fill:'forwards'}));
  }

  function finish() {
    if (active !== finish) return;
    active = null;
    for (const animation of animations) animation.cancel();
    window.removeEventListener('resize',finish);
    window.removeEventListener('hashchange',finish);
    document.removeEventListener('visibilitychange',finish);
    panel?.removeEventListener('pointerdown',finish,true);
    panel?.removeEventListener('keydown',onKey,true);
    release?.();
    shell.remove();
  }
  function onKey(event) {
    if (event.key !== 'Escape') finish();
  }
  active = finish;
  window.addEventListener('resize',finish);
  window.addEventListener('hashchange',finish);
  document.addEventListener('visibilitychange',finish);
  panel?.addEventListener('pointerdown',finish,true);
  panel?.addEventListener('keydown',onKey,true);
  Promise.all(animations.map(animation=>animation.finished)).then(finish,finish);
}
