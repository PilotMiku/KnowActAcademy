// Keep the semantic value current throughout the visual transition.
export function motionEnabled() {
  return document.documentElement.dataset.motion !== 'reduced' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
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

export function showCompletion(root) {
  const result = root.querySelector('[data-round-accuracy]');
  if (!result || !motionEnabled()) return;
  const target = Number(result.dataset.roundAccuracy);
  const start = performance.now();
  const badge = document.createElement('span');
  badge.className = 'completion-badge';
  badge.setAttribute('aria-hidden','true');
  result.before(badge);
  function count(now) {
    if (!badge.isConnected) return;
    const t = motionEnabled() ? Math.min(1, (now-start)/550) : 1;
    badge.textContent = Math.round(target * (1 - (1-t)**3)) + '%';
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

export function installVisualEffects(root) {
  const light = navigator.hardwareConcurrency <= 2 || navigator.deviceMemory <= 2 || navigator.connection?.saveData;
  document.documentElement.toggleAttribute('data-light-effects', !!light);
  if (light) return;
  let frame;
  root.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !motionEnabled()) return;
    const sky = event.target.closest('.welcome-shell')?.querySelector('.welcome-sky');
    if (!sky) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      sky.style.setProperty('--sky-x', (event.clientX/innerWidth-.5)*14+'px');
      sky.style.setProperty('--sky-y', (event.clientY/innerHeight-.5)*12+'px');
    });
  }, {passive:true});
}
