// Keep the semantic value current throughout the visual transition.
export function motionEnabled() {
  return document.documentElement.dataset.motion !== 'reduced' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// A microtask or a frame callback alone would still run before paint.
export function afterPaint() {
  return document.hidden ? Promise.resolve() :
    new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
}

export function rollNumber(node, value) {
  const text = String(value);
  if (node.textContent === text) return;
  const previous = node.textContent;
  node.textContent = text;
  if (!previous || !motionEnabled()) return;
  node.animate([
    { opacity:.45, transform:'translateY(' + (Number(previous) > Number(text) ? '-.22em' : '.22em') + ')' },
    { opacity:1, transform:'none' },
  ], { duration:340, easing:'cubic-bezier(.16,1,.3,1)' });
}

// The burst is local to its anchor, so scrolling or switching questions carries it away.
export function celebrate(anchor, round = false) {
  if (!anchor || !motionEnabled() || document.documentElement.hasAttribute('data-light-effects')) return;
  const burst = document.createElement('span');
  burst.className = 'reward-burst';
  burst.setAttribute('aria-hidden', 'true');
  anchor.append(burst);
  const count = round ? 18 : 10;
  for (let i = 0; i < count; i++) {
    const star = document.createElement('i');
    star.className = 'reward-star';
    const angle = i * 2 * Math.PI / count;
    const radius = (round ? 84 : 48) * (1 + (i % 3)*.24);
    star.style.setProperty('--dx', Math.cos(angle)*radius + 'px');
    star.style.setProperty('--dy', Math.sin(angle)*radius + 'px');
    star.style.animationDelay = (i % 3)*35 + 'ms';
    burst.append(star);
  }
  setTimeout(() => burst.remove(), 1050);
}

export function showCompletion(root) {
  const result = root.querySelector('[data-round-accuracy]');
  if (!result || !motionEnabled()) return;
  const target = Number(result.dataset.roundAccuracy);
  const start = performance.now();
  const badge = document.createElement('span');
  badge.className = 'completion-badge';
  badge.setAttribute('aria-hidden','true');
  const value = document.createElement('span');
  badge.append(value);
  result.before(badge);
  celebrate(badge, true);
  function count(now) {
    if (!badge.isConnected) return;
    const t = motionEnabled() ? Math.min(1, (now-start)/550) : 1;
    value.textContent = Math.round(target * (1 - (1-t)**3)) + '%';
    if (t < 1) requestAnimationFrame(count);
  }
  requestAnimationFrame(count);
}

export function changeTheme(control, update) {
  if (!document.startViewTransition || !motionEnabled() || document.documentElement.hasAttribute('data-light-effects')) {
    update();
    return;
  }
  const rect = control.getBoundingClientRect();
  const x = rect.left + rect.width/2, y = rect.top + rect.height/2;
  const radius = Math.hypot(Math.max(x,innerWidth-x), Math.max(y,innerHeight-y));
  const transition = document.startViewTransition(update);
  transition.ready.then(() => {
    document.documentElement.animate({
      clipPath:[0,radius].map(r => `circle(${r}px at ${x}px ${y}px)`)
    }, { duration:380, easing:'ease-out', pseudoElement:'::view-transition-new(root)' });
  }).catch(() => {}); // A second click or tab change can skip the snapshot.
}

// Touch feedback must work on the welcome shortcuts before the optional
// renderer and the rest of the application have loaded.
function installNavigationTouch(root) {
  let touch;
  function clearTouch() {
    touch?.control.removeAttribute('data-glass-press');
    touch = null;
  }

  root.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' && touch?.id === event.pointerId &&
        (Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > 10 ||
          !touch.control.contains(document.elementFromPoint(event.clientX, event.clientY)))) clearTouch();
  }, { passive:true });
  root.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    clearTouch();
    const control = event.target.closest('.navigation-control:not(:disabled)');
    if (!control) return;
    touch = { control, id:event.pointerId, x:event.clientX, y:event.clientY };
    control.setAttribute('data-glass-press', '');
  }, { passive:true });
  function release(event) {
    if (event.pointerId === touch?.id) clearTouch();
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('scroll', clearTouch, { capture:true, passive:true });
  window.addEventListener('blur', clearTouch);
}

export function installVisualEffects(root) {
  installNavigationTouch(root);
  const light = navigator.hardwareConcurrency <= 2 || navigator.deviceMemory <= 2 || navigator.connection?.saveData;
  document.documentElement.toggleAttribute('data-light-effects', !!light);
  if (light) return;
  let frame;
  const currentSky = () => root.querySelector('.welcome-sky');
  function placeGlint(event) {
    const surface = event.target.closest(
      '[data-glass-preview=clear],[data-glass-preview=label],.option:not(:disabled),.question-nav,.course-tab,.welcome-enter,.btn.primary,.btn.glass-action,' +
      '.guide-options a,.chapter-card,.learning-guide,.daily-tasks,.practice-start'
    );
    if (!surface?.isConnected) return;
    const rect = surface.getBoundingClientRect();
    surface.style.setProperty('--glint-x', event.clientX - rect.left + 'px');
    surface.style.setProperty('--glint-y', event.clientY - rect.top + 'px');
  }
  document.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.pointerType !== 'mouse' && motionEnabled()) placeGlint(event);
  }, {passive:true});
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !motionEnabled()) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      placeGlint(event);
      const sky = currentSky();
      if (!sky) return;
      const reach = 64;
      sky.style.setProperty('--sky-x', (event.clientX/innerWidth-.5)*reach+'px');
      sky.style.setProperty('--sky-y', (event.clientY/innerHeight-.5)*reach+'px');
    });
  }, {passive:true});
  function centerSky() {
    cancelAnimationFrame(frame);
    const sky = currentSky();
    sky?.style.removeProperty('--sky-x');
    sky?.style.removeProperty('--sky-y');
  }
  document.documentElement.addEventListener('pointerleave', centerSky);
  window.addEventListener('blur', centerSky);
}
