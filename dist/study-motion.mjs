export function reducedMotion() {
  return document.documentElement.dataset.motion === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

let previousScene = null;
let pendingFocus = null;
let viewportRestore = null;
const isPhone = () => matchMedia('(max-width:600px), (pointer:coarse) and (orientation:landscape) and (max-height:600px)').matches;
const updates = new WeakMap();
function reserveViewport(main, position) {
  const offset = position.y - position.top;
  // A large viewport unit may lag behind a resized WebKit layout viewport.
  // The measured pixel floor guarantees enough scroll range in that frame.
  const minimum = `${Math.max(0, innerHeight + offset)}px`;
  main.style.minHeight = CSS.supports('height', '100lvh')
    ? `max(${minimum}, calc(100lvh + ${offset}px))` : minimum;
}
// WebKit may clamp scroll before applying the new viewport-unit height.
// Keep the reading position until the next interaction, including when toolbar
// resizing arrives after slow content/figure decoding. User input takes over.
for (const type of ['touchstart', 'pointerdown', 'wheel', 'keydown'])
  window.addEventListener(type, () => { viewportRestore = null; }, { capture:true, passive:true });
function restoreResizedViewport() {
  const saved = viewportRestore;
  if (!saved) return;
  if (!saved.main.isConnected || (saved.stem ? !isPhone() : saved.width !== innerWidth) ||
      document.activeElement?.matches('input,textarea,select,[contenteditable]')) {
    viewportRestore = null; return;
  }
  if (saved.stem) {
    alignStem(saved);
    return;
  }
  const resize = {};
  saved.resize = resize;
  const valid = () => viewportRestore === saved && saved.resize === resize &&
    saved.main.isConnected && saved.width === innerWidth &&
    !document.activeElement?.matches('input,textarea,select,[contenteditable]');
  reserveViewport(saved.main, saved.position);
  function restore(retries) {
    if (!valid()) return;
    window.scrollTo({ left:saved.position.x, top:saved.position.y, behavior:'instant' });
    // Only retry if layout still clamps the target. A later frame can arrive
    // after the reader has already moved, even on a single resize.
    if (retries && movedFrom(saved.position)) {
      requestAnimationFrame(() => restore(retries - 1));
      return;
    }
    saved.height = innerHeight;
    saved.visualHeight = window.visualViewport?.height;
    saved.resize = null;
  }
  restore(2);
}
function movedFrom(position) {
  return Math.abs(scrollY - position.y) > 2 || Math.abs(scrollX - position.x) > 2;
}
window.addEventListener('resize', restoreResizedViewport);
window.visualViewport?.addEventListener('resize', restoreResizedViewport);
// Programmatic scrolling and focus scrolling also establish a new position.
// Ignore WebKit's temporary clamp while the viewport itself is changing.
window.addEventListener('scroll', () => {
  const saved = viewportRestore;
  if (!saved) return;
  // Linux WebKit can dispatch the clamp's scroll event before updating either
  // viewport height. Wait for the rendering cycle before treating it as a new
  // reading position; real input still cancels synchronously above.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (viewportRestore === saved && !saved.resize && saved.height === innerHeight && saved.visualHeight === window.visualViewport?.height &&
        movedFrom(saved.position)) viewportRestore = null;
  }));
}, { passive:true });
// Measure the actual stem after rendering, including wrapped headings. Tall
// phones and fullscreen can need a little space even when already at scroll 0.
function alignStem(saved, frames = 0) {
  if (saved !== viewportRestore || !saved.stem.isConnected) return;
  const { main, stem, header } = saved;
  const viewport = window.visualViewport;
  const quarter = (viewport?.offsetTop ?? 0) + (viewport?.height ?? innerHeight) / 4;
  const target = Math.max(quarter, (header?.getBoundingClientRect().bottom ?? 0) + 12);
  const previousInset = parseFloat(main.style.marginTop) || 0;
  const delta = Math.round(scrollY + stem.getBoundingClientRect().top - previousInset - target);
  const inset = Math.max(0, -delta);
  saved.position = { x:scrollX, y:Math.max(0, delta) };
  saved.height = innerHeight;
  saved.visualHeight = viewport?.height;
  const scroll = Math.abs(scrollY - saved.position.y) > 0.5;
  if (inset !== previousInset) main.style.marginTop = inset ? inset + 'px' : '';
  if (scroll) window.scrollTo({ top:saved.position.y, behavior:'instant' });
  // A heading can lose a line before paint. Never chase the reader's scroll.
  if (frames) requestAnimationFrame(() => alignStem(saved, frames - 1));
}

export function renderStudyLayout(root, html, scene = null) {
  viewportRestore = null;
  const template = document.createElement('template');
  template.innerHTML = html;
  const sameSession = scene && previousScene?.key === scene.key;
  const questionChanged = sameSession && scene.questionId && scene.questionId !== previousScene.questionId;
  const advancing = sameSession && scene.index > previousScene.index && isPhone();
  const stem = advancing && template.content.querySelector('.question-main > .question-title');
  const existingMain = root.querySelector('.local-main');
  // A mobile switch already has the right shell on screen. Moving its
  // canvases into a template would interrupt a drag and lose link focus.
  const backupTabs = existingMain?.querySelector('.backup-tabs');
  const nextTabs = backupTabs && template.content.querySelector('.backup-tabs');
  const keepShell = !!nextTabs || existingMain?.getAttribute('aria-busy') === 'true' &&
    !scene && !!template.content.querySelector('.local-tabs') && !!root.querySelector('.local-tabs');
  if (advancing || questionChanged) existingMain?.style.removeProperty('margin-top');
  const position = sameSession && existingMain && !advancing ? { x:scrollX, y:scrollY,
    top:existingMain.getBoundingClientRect().top + scrollY } : null;
  // The mobile viewport can grow after a tap dismisses the keyboard/toolbars.
  // A live viewport unit keeps the scroll range valid after that later resize.
  if (position) reserveViewport(existingMain, position);
  if (advancing) existingMain?.style.removeProperty('min-height');
  if (!sameSession) pendingFocus = null;
  const focused = document.activeElement;
  // A filter change redraws its own page while the list is folding back.
  // Keep the trigger and focus, but take the new choices from that redraw.
  const newFilter = focused?.matches('.glass-select-field > select:is([data-filter],#prepare-subject)')
    && template.content.getElementById(focused.id);
  if (newFilter && newFilter.value === focused.value) {
    // Moving selected options out one by one would auto-select the next one.
    const selected = newFilter.selectedIndex;
    focused.replaceChildren(...newFilter.childNodes);
    focused.selectedIndex = selected;
    newFilter.replaceWith(focused.parentElement);
  }
  // The links have a fixed order across pages. Keep the navigation glass,
  // its scroll position and its moving selection through a route change.
  for (const selector of ['.local-nav', '.local-tabs', '.backup-tabs', '.quality-tabs']) {
    const nav = root.querySelector(selector);
    const freshNav = template.content.querySelector(selector);
    if (!nav || !freshNav) continue;
    const links = nav.querySelectorAll('a');
    freshNav.querySelectorAll('a').forEach((fresh,i) => {
      const link = links[i];
      link.classList.toggle('active',fresh.classList.contains('active'));
      if (fresh.hasAttribute('aria-current')) link.setAttribute('aria-current',fresh.getAttribute('aria-current'));
      else link.removeAttribute('aria-current');
      const badge = link.querySelector('small'), next = fresh.querySelector('small');
      if (badge && !next) badge.remove();
      if (next && next.textContent !== badge?.textContent) {
        if (badge) badge.replaceWith(next);
        else link.append(next);
      }
    });
    if (!sameSession || !existingMain) {
      nav.className = freshNav.className;
      if (!keepShell) freshNav.replaceWith(nav);
    }
  }
  // Keep the header's glass surface, but replace its page-specific controls.
  if (!keepShell && (!sameSession || !existingMain)) {
    const header = root.querySelector('.local-header');
    const fresh = template.content.querySelector('.local-header');
    if (header && fresh) {
      header.querySelector('.local-navbar').replaceWith(fresh.querySelector('.local-navbar'));
      fresh.replaceWith(header);
    }
  }
  if (sameSession && root.contains(focused) &&
      (['next-question', 'navigate-question', 'next-pending-question'].includes(focused.dataset.action) || focused.closest('[data-question-jump]')))
    pendingFocus = { action: focused.dataset.action, index: focused.dataset.index,
      followCurrent: focused.matches('.index-btn,[data-action="next-pending-question"]') || !!focused.closest('[data-question-jump]'),
      inActions: !!focused.closest('.question-actions') };
  const bars = new Map([...root.querySelectorAll('[data-progress-key]')].map(bar => [bar.dataset.progressKey, bar]));
  // Move existing bars into the new view so updates interpolate from their actual width.
  for (const fresh of template.content.querySelectorAll('[data-progress-key]')) {
    const existing = bars.get(fresh.dataset.progressKey);
    if (!existing || !existing.querySelector('span')) continue;
    const width = fresh.querySelector('span').style.width;
    const previous = existing.querySelector('span').style.width;
    for (const attribute of [...existing.attributes]) if (!fresh.hasAttribute(attribute.name)) existing.removeAttribute(attribute.name);
    for (const attribute of fresh.attributes) existing.setAttribute(attribute.name, attribute.value);
    fresh.replaceWith(existing);
    const update = {};
    updates.set(existing, update);
    requestAnimationFrame(() => {
      if (!existing.isConnected || updates.get(existing) !== update) return;
      existing.querySelector('span').style.width = width;
      if (width === '100%' && previous !== '100%' && !reducedMotion())
        existing.animate([{ opacity: .65 }, { opacity: 1 }], { duration: 260 });
    });
  }
  if (sameSession) {
    // Keep the closed menu's glass trigger, but replace every action with
    // the current question's tools. An open menu owns its items until close.
    const more = root.querySelector('.practice-question-more:not([open])');
    const freshMore = template.content.querySelector('.practice-question-more');
    if (more && freshMore) {
      freshMore.querySelector('summary').replaceWith(more.querySelector('summary'));
      more.replaceChildren(...freshMore.childNodes);
      freshMore.replaceWith(more);
    }
    const previousDashboard = root.querySelector('.session-preparation');
    const nextDashboard = template.content.querySelector('.session-preparation');
    if (previousDashboard && nextDashboard) nextDashboard.open = previousDashboard.open;
    for (const selector of ['.question-nav', '.save-indicator', '.footer']) {
      const existing = root.querySelector(selector), fresh = template.content.querySelector(selector);
      if (!existing || !fresh) continue;
      if (selector === '.question-nav') existing.replaceChildren(...fresh.childNodes);
      fresh.replaceWith(existing);
    }
    const progressButton = root.querySelector('.local-header .practice-question-position');
    const nextProgressButton = template.content.querySelector('.local-header .practice-question-position');
    if (progressButton && nextProgressButton) progressButton.replaceChildren(...nextProgressButton.childNodes);
    const main = root.querySelector('.local-main'), fresh = template.content.querySelector('.local-main');
    if (main && fresh) main.replaceChildren(...fresh.childNodes);
  }
  // Updating the connected main avoids detaching the focused/sticky page shell.
  if (nextTabs) {
    // Keep the focused tab, header and selection animation connected.
    // The offline catalog may briefly be shorter than the viewport.
    existingMain.style.minHeight = scrollY ? Math.max(0, innerHeight - existingMain.getBoundingClientRect().top) + 'px' : '';
    const range = document.createRange();
    range.setStartAfter(backupTabs);
    range.setEnd(existingMain, existingMain.childNodes.length);
    range.deleteContents();
    while (nextTabs.nextSibling) existingMain.append(nextTabs.nextSibling);
  } else if (keepShell) {
    const content = template.content.querySelector('.local-main');
    content.setAttribute('data-switched','');
    existingMain.replaceWith(content);
  } else if (!sameSession || !existingMain) root.replaceChildren(template.content);
  if (newFilter && focused.isConnected) focused.focus({preventScroll:true});
  const main = root.querySelector('.local-main');
  if (main) main.toggleAttribute('data-study-session', !!scene);
  if (questionChanged && !reducedMotion()) {
    // A transformed card would make its fixed mobile action bar scroll with it.
    for (const content of root.querySelectorAll('.question-main > .question-title, .question-main > .options, .question-main > .blank-answer'))
      content.animate([
        { opacity: 0, transform: `translateX(${scene.index < previousScene.index ? -8 : 8}px)` },
        { opacity: 1, transform: 'translateX(0)' },
      ], { duration: 160, easing: 'ease-out' });
    root.querySelector('.index-btn.current')?.animate([
      { boxShadow:'0 0 0 0 transparent' }, { boxShadow:'0 0 0 3px var(--blue-light)' }, { boxShadow:'0 0 0 0 transparent' },
    ], { duration:220, easing:'ease-out' });
  }
  if (scene?.questionId && pendingFocus) {
    const candidates = [...root.querySelectorAll(`[data-action="${pendingFocus.action}"]`)];
    const target = pendingFocus.followCurrent ? root.querySelector('.question-nav .index-btn.current')
      : pendingFocus.inActions ? root.querySelector(`.question-actions [data-action="${pendingFocus.action}"]:not(:disabled)`)
        : candidates.find(el => !el.disabled && (pendingFocus.index === undefined || el.dataset.index === pendingFocus.index));
    target?.focus({ preventScroll: true });
    pendingFocus = null;
  }
  // Keep the last visible question across a loading state, for direction and focus.
  previousScene = sameSession && !scene.questionId ? previousScene : scene;
  if (advancing) return () => {
    // Keep a delayed chunk's loading message and retry button in view too.
    if (!stem) return window.scrollTo({ top:0, behavior:'instant' });
    viewportRestore = { main, stem, header:root.querySelector('.local-header') };
    alignStem(viewportRestore, 2);
  };
  return position ? () => {
    window.scrollTo({ left:position.x, top:position.y, behavior:'instant' });
    viewportRestore = { main:existingMain, position, width:innerWidth, height:innerHeight, visualHeight:window.visualViewport?.height, resize:null };
  } : null;
}

// Expand only the new feedback, keeping the statement and selected options fixed.
export function animateFeedback(element) {
  if (!element || reducedMotion()) return;
  element.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration: 180, easing: 'ease-out' });
}
