// Navigation gets replaced on route changes. Measure both links in the new
// layout, and move only a decorative layer so the real targets stay still.
function createPill(track, link) {
  track.querySelector('.navigation-capsule')?.remove();
  const pill = document.createElement('span');
  pill.className = 'navigation-capsule';
  pill.setAttribute('aria-hidden', 'true');
  Object.assign(pill.style, {
    left: link.offsetLeft + 'px', top: link.offsetTop + 'px',
    width: link.offsetWidth + 'px', height: link.offsetHeight + 'px',
  });
  track.append(pill);
  return pill;
}

function slide(track, from, to) {
  if (!to.offsetWidth || !from?.offsetWidth || !to.animate) return;
  const x = from.offsetLeft - to.offsetLeft, y = from.offsetTop - to.offsetTop;
  if (!x && !y) return;
  const pill = createPill(track, to);
  pill.style.setProperty('--glint', y ? (y > 0 ? '32% 0%' : '68% 100%') : (x > 0 ? '0% 38%' : '100% 38%'));
  const move = (t, stretch) => ({
    transform: 'translate(' + x*t + 'px,' + y*t + 'px) ' +
      (y ? 'scale(1,' + stretch + ')' : 'scale(' + stretch + ',1)'),
  });
  to.querySelector('svg')?.animate([
    {transform:'scale(.94)'}, {transform:'scale(1.12)',offset:.55}, {transform:'scale(1)'}
  ], {duration:340,easing:'ease-out'});
  const animation = pill.animate([
    move(1, 1), { ...move(.48, 1.13), offset:.32 },
    { ...move(-Math.min(.045, 3 / Math.hypot(x,y)), .98), offset:.77 }, move(0, 1),
  ], { duration:365, easing:'cubic-bezier(.28,.4,.36,1)' });
  animation.onfinish = animation.oncancel = () => pill.remove();
}

export function installCapsule(root, motion) {
  const previous = new Map();
  let drag, landing, handledPointer;

  function cancel() {
    if (!drag) return;
    const { track, id, pill } = drag;
    drag = null;
    pill?.remove();
    if (track.hasPointerCapture(id)) track.releasePointerCapture(id);
  }

  root.addEventListener('pointerdown', event => {
    cancel();
    handledPointer = null;
    const link = event.target.closest('.local-tabs a');
    if (!link || event.button !== 0 || !event.isPrimary || event.pointerType === 'mouse') return;
    drag = { link, time:event.timeStamp, id:event.pointerId, x:event.clientX, y:event.clientY, track:link.parentElement };
  }, { passive:true });

  root.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const { track, id } = drag;
    const dx = Math.abs(event.clientX - drag.x), dy = Math.abs(event.clientY - drag.y);
    if (!drag.links) {
      if (Math.max(dx,dy) < 10) return;
      if (dy >= dx) { cancel(); return; }
      track.setPointerCapture(id);
      drag.links = [...track.querySelectorAll('a')];
      drag.rect = track.getBoundingClientRect();
      const first = drag.links[0];
      drag.start = first.offsetLeft;
      drag.range = drag.links.at(-1).offsetLeft - drag.start;
      drag.half = first.offsetWidth / 2;
      if (motion()) drag.pill = createPill(track, first);
    }
    const { rect, start, range, half, pill } = drag;
    if (!pill) return;
    const shift = Math.max(0, Math.min(event.clientX - rect.left - half - start, range));
    const stretch = Math.min(.14, Math.abs(event.clientX - (drag.lastX ?? drag.x)) / 180);
    if (event.clientX !== drag.lastX) {
      pill.style.setProperty('--glint', event.clientX < (drag.lastX ?? drag.x) ? '0% 38%' : '100% 38%');
      drag.lastX = event.clientX;
    }
    pill.style.transform = 'translateX(' + shift + 'px) scaleX(' + (1.035 + stretch) + ')';
  }, { passive:true });

  root.addEventListener('pointerup', event => {
    if (event.pointerId !== drag?.id) return;
    const { track, links, rect, link, time, x:startX, y:startY } = drag;
    cancel();
    if (!links) {
      // A tap immediately after a captured drag can arrive without a native click.
      // Handle short, stationary touches only. Leave long presses and pens native.
      if (event.pointerType !== 'touch' || event.timeStamp - time >= 500 ||
          Math.hypot(event.clientX - startX, event.clientY - startY) >= 10 ||
          !link.contains(document.elementFromPoint(event.clientX, event.clientY))) return;
      handledPointer = event.pointerId;
      link.click();
      return;
    }
    // Ignore the compatibility click following the captured pointer, never
    // the keyboard click or the navigation we dispatch below.
    handledPointer = event.pointerId;
    if (event.clientY < rect.top || event.clientY > rect.bottom ||
        event.clientX < rect.left || event.clientX > rect.right) return;
    const x = event.clientX - rect.left;
    const distance = link => Math.abs(x - link.offsetLeft - link.offsetWidth / 2);
    const target = links.reduce((a,b) => distance(a) < distance(b) ? a : b);
    if (target.classList.contains('active') || !track.isConnected) return;
    if (motion()) target.querySelector('svg')?.animate([
      { transform:'scale(1.16)' }, { transform:'scale(.96)' }, { transform:'scale(1)' }
    ], { duration:320 });
    landing = target.getAttribute('href');
    target.click();
  });
  root.addEventListener('click', event => {
    if (handledPointer == null || !event.detail || !event.target.closest('.local-tabs')) return;
    if (event.pointerId > 0 && event.pointerId !== handledPointer) return;
    handledPointer = null;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  for (const type of ['pointercancel','lostpointercapture']) root.addEventListener(type, e => {
    if (drag?.id === e.pointerId && (type === 'pointercancel' || e.target === drag.track)) cancel();
  });
  window.addEventListener('blur', cancel);
  window.addEventListener('resize', cancel);

  return () => {
    if (!drag?.track.isConnected) cancel();
    for (const selector of ['.local-nav-content', '.local-tabs']) {
      const track = root.querySelector(selector);
      const selected = track?.querySelector('a.active');
      const href = selected?.getAttribute('href');
      const old = previous.get(selector);
      if (old && href && old !== href && href !== landing && motion()) {
        slide(track, [...track.querySelectorAll('a')].find(a => a.getAttribute('href') === old), selected);
      }
      previous.set(selector, href);
    }
    landing = null;
  };
}
