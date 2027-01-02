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
  // A second click can arrive while the first lens is still moving.
  const previous = track.querySelector('.navigation-capsule');
  const start = (previous ?? from).getBoundingClientRect();
  const end = to.getBoundingClientRect();
  const x = start.left + start.width / 2 - end.left - end.width / 2;
  const y = start.top + start.height / 2 - end.top - end.height / 2;
  if (!x && !y) {
    previous?.remove();
    return;
  }
  const pill = createPill(track, to);
  const vertical = Math.abs(y) > Math.abs(x);
  pill.style.setProperty('--glint', vertical ? (y > 0 ? '32% 0%' : '68% 100%') : (x > 0 ? '0% 38%' : '100% 38%'));
  const move = (t, stretch) => ({
    transform: 'translate(' + x*t + 'px,' + y*t + 'px) ' +
      (vertical ? 'scale(1,' + stretch + ')' : 'scale(' + stretch + ',1)'),
  });
  to.querySelector('svg')?.animate([
    {transform:'scale(.94)'}, {transform:'scale(1.12)',offset:.55}, {transform:'scale(1)'}
  ], {duration:340,easing:'ease-out'});
  const animation = pill.animate([
    move(1, vertical ? start.height / to.offsetHeight : start.width / to.offsetWidth),
    { ...move(.48, 1.13), offset:.32 },
    { ...move(-Math.min(.045, 3 / Math.hypot(x,y)), .98), offset:.77 }, move(0, 1),
  ], { duration:365, easing:'cubic-bezier(.28,.4,.36,1)' });
  animation.onfinish = animation.oncancel = () => pill.remove();
}

export function installCapsule(root, motion, selection) {
  const previous = new Map();
  let drag, landing, handledPointer, focusAfterNavigation;

  // Keep the anchor semantics (including modifier clicks and link menus).
  // After a route redraw put keyboard focus back on the chosen link.
  const tracks = ['.local-nav', '.local-tabs', '.course-tabs', '.practice-view-switch',
    '.reference-view-tabs', '.cet-level', '.cet-views', '.ai-tabs', '.backup-tabs', '.quality-tabs'];
  const phone = matchMedia('(max-width:600px)');
  const plain = matchMedia('(prefers-reduced-transparency:reduce), (prefers-contrast:more)');
  root.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target.closest('.glass-popup')) return;
    const link = event.target.closest('a');
    const selector = link && tracks.find(s => link.closest(s));
    if (!selector) return;
    const track = link.closest(selector);
    const links = [...track.querySelectorAll('a')].filter(a=>a.offsetWidth);
    const i = links.indexOf(link);
    const vertical = selector === '.local-nav';
    const index = {
      Home:0, End:links.length-1,
      [vertical ? 'ArrowUp' : 'ArrowLeft']:i-1,
      [vertical ? 'ArrowDown' : 'ArrowRight']:i+1,
    }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    const next = links[(index+links.length)%links.length];
    next.focus({preventScroll:true});
    if (vertical) {
      const box = track.getBoundingClientRect(), row = next.getBoundingClientRect();
      const scroll = track.querySelector('.local-nav-content');
      scroll.scrollTop += Math.min(0,row.top-box.top) + Math.max(0,row.bottom-box.bottom);
      if (track.classList.contains('open')) return;
    }
    if (next !== link) {
      focusAfterNavigation = {selector, hash:next.hash};
      next.click();
    }
  });

  function cancel(choose = false) {
    if (!drag) return;
    const { track, id, pill, lens } = drag;
    drag = null;
    lens?.release(choose);
    pill?.remove();
    if (track.hasPointerCapture(id)) track.releasePointerCapture(id);
  }

  root.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    cancel();
    handledPointer = null;
    // The shader owns vertical drags when available. On lighter phones use
    // the same moving CSS capsule as the bottom bar, along the other axis.
    const link = event.target.closest('.local-tabs a,.local-nav.open:not([data-glass-tabs]) .local-nav-group:first-child > a,' +
      ':is(.course-tabs,.cet-level,.cet-views,.tool-tabs):not([data-glass-tabs]) > a');
    if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const track = link.parentElement;
    const vertical = track.classList.contains('local-nav-group');
    if (vertical && (!phone.matches || !motion())) return;
    const rect = track.getBoundingClientRect();
    const lens = track.matches('.local-tabs') && motion() && selection()?.press(track, rect, event);
    drag = { link, time:event.timeStamp, id:event.pointerId, x:event.clientX, y:event.clientY, track, rect, vertical, lens:lens || null };
  }, { passive:true });
  root.addEventListener('dragstart', event => {
    if (drag && drag.link.contains(event.target)) event.preventDefault();
  });

  window.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const { track, id, vertical } = drag;
    const dx = Math.abs(event.clientX - drag.x), dy = Math.abs(event.clientY - drag.y);
    if (!drag.links) {
      if (Math.max(dx,dy) < 5) return;
      if (vertical ? dx >= dy : dy >= dx) { cancel(); return; }
      drag.links = [...track.querySelectorAll('a')];
      // The phone layout wraps subjects. Stay on the row under the finger.
      if (track.matches('.course-tabs')) {
        drag.links = drag.links.filter(a => a.offsetTop === drag.link.offsetTop);
        if (drag.links.length < 2) { cancel(); return; }
        const row = drag.link.getBoundingClientRect();
        drag.rect = {left:drag.rect.left,top:row.top,bottom:row.bottom};
      }
      track.setPointerCapture(id);
      const first = drag.links[0];
      drag.centres = drag.links.map(a => vertical ? a.offsetTop + a.offsetHeight/2 : a.offsetLeft + a.offsetWidth/2);
      if (motion()) drag.pill = createPill(track, first);
    }
    const { rect, centres, pill } = drag;
    drag.lens?.move(event);
    if (!pill || drag.lens) return;
    const pos = vertical ? event.clientY : event.clientX;
    const shift = Math.max(0,Math.min(pos - (vertical ? rect.top : rect.left),centres.at(-1)) - centres[0]);
    const delta = pos - (drag.last ?? (vertical ? drag.y : drag.x));
    const stretch = Math.min(.14, Math.abs(delta)/180);
    if (delta) {
      pill.style.setProperty('--glint',vertical ? (delta < 0 ? '36% 0%' : '64% 100%') : (delta < 0 ? '0% 38%' : '100% 38%'));
      drag.last = pos;
    }
    const axis = vertical ? 'Y' : 'X';
    pill.style.transform = 'translate'+axis+'(' + shift + 'px) scale'+axis+'(' + (1.035 + stretch) + ')';
  }, { passive:true });

  window.addEventListener('pointerup', event => {
    if (event.pointerId !== drag?.id) return;
    const { track, links, rect, link, time, x:startX, y:startY, vertical, centres } = drag;
    const inside = event.clientY >= rect.top && event.clientY <= rect.bottom &&
      (!vertical || event.clientX >= rect.left && event.clientX <= rect.right);
    const onLink = link.contains(document.elementFromPoint(event.clientX, event.clientY));
    cancel(links ? inside : onLink);
    if (!links) {
      // A tap immediately after a captured drag can arrive without a native click.
      // Handle short, stationary touches only. Leave long presses and pens native.
      if (event.pointerType !== 'touch' || event.timeStamp - time >= 500 ||
          Math.hypot(event.clientX - startX, event.clientY - startY) >= 10 ||
          !onLink) return;
      handledPointer = event.pointerId;
      link.click();
      return;
    }
    // Ignore the compatibility click following the captured pointer, never
    // the keyboard click or the navigation we dispatch below.
    handledPointer = event.pointerId;
    if (!inside) return;
    const pos = vertical ? event.clientY - rect.top : event.clientX - rect.left;
    const distances = centres.map(centre=>Math.abs(centre-pos));
    const target = links[distances.indexOf(Math.min(...distances))];
    if (target.classList.contains('active') || target.hasAttribute('aria-current') || !track.isConnected) return;
    if (motion()) target.querySelector('svg')?.animate([
      { transform:'scale(1.16)' }, { transform:'scale(.96)' }, { transform:'scale(1)' }
    ], { duration:320 });
    landing = target.getAttribute('href');
    target.click();
  });
  root.addEventListener('click', event => {
    if (handledPointer == null || !event.detail || !event.target.closest('.local-tabs,.local-nav,.course-tabs,.cet-level,.cet-views,.tool-tabs')) return;
    if (event.pointerId > 0 && event.pointerId !== handledPointer) return;
    handledPointer = null;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  for (const type of ['pointercancel','lostpointercapture']) root.addEventListener(type, e => {
    if (drag?.id === e.pointerId && (type === 'pointercancel' || e.target === drag.track)) cancel();
  });
  window.addEventListener('blur', () => cancel());
  window.addEventListener('resize', () => cancel());

  return () => {
    if (!drag?.track.isConnected) cancel();
    for (const selector of tracks) {
      const track = root.querySelector(selector);
      const current = track?.querySelector('a[aria-current]');
      if (!current) continue;
      for (const item of track.querySelectorAll('a')) item.tabIndex = item === current ? 0 : -1;
    }
    if (focusAfterNavigation) {
      const { selector, hash } = focusAfterNavigation;
      const links = root.querySelectorAll(selector + ' a');
      const target = [...links].find(a => a.hash === hash) ?? [...links].find(a => a.hasAttribute('aria-current'));
      target?.focus({preventScroll:true});
      focusAfterNavigation = null;
    }
    for (const selector of ['.local-nav-content', '.local-tabs', '.course-tabs', '.knowledge-categories', '.ai-tabs', '.backup-tabs', '.quality-tabs']) {
      const track = root.querySelector(selector);
      const selected = track?.querySelector('a.active');
      const href = selected?.getAttribute('href');
      const old = previous.get(selector);
      previous.set(selector, href);
      if (!old || !href || old === href || href === landing || !motion() || track.closest('[data-glass-tabs]')) continue;
      if (track.matches('.course-tabs,.knowledge-categories') &&
          (plain.matches || document.documentElement.hasAttribute('data-light-effects'))) continue;
      const links = [...track.querySelectorAll('a')];
      if (track.matches('.knowledge-categories') && links[0].offsetTop !== links.at(-1).offsetTop) continue;
      slide(track, links.find(a => a.getAttribute('href') === old), selected);
    }
    landing = null;
  };
}
