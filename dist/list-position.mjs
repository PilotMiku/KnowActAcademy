function questionRow(root, id) {
  return root.querySelector(`.collection-item [data-action="show-question-preview"][data-id="${CSS.escape(id)}"]`)?.closest('.collection-item');
}

// A single animation frame can run before fonts, entrance animations and scroll
// anchoring have finished changing a restored list's layout.
export function restoreListPosition(root, { hash, y, x = 0, anchor }) {
  let frame, stopped = false, ready = false, stableFrames = 0, lastHeight = -1;
  const row = anchor && questionRow(root, anchor.id);
  const previousAnchor = root.style.overflowAnchor;
  root.style.overflowAnchor = 'none';
  const valid = () => !stopped && root.isConnected && location.hash === hash;
  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    root.style.overflowAnchor = previousAnchor;
    for (const type of ['pointerdown', 'touchstart', 'wheel', 'keydown'])
      window.removeEventListener(type, stop, true);
  }
  for (const type of ['pointerdown', 'touchstart', 'wheel', 'keydown'])
    window.addEventListener(type, stop, { capture:true, passive:true });
  const animations = root.getAnimations({ subtree:true }).filter(animation =>
    animation.effect?.getComputedTiming().iterations !== Infinity);
  Promise.allSettled([document.fonts.ready, ...animations.map(animation => animation.finished)])
    .then(() => { ready = true; });
  function restore() {
    if (!valid()) { stop(); return; }
    const height = document.documentElement.scrollHeight;
    const waitingForMath = row && (root.querySelector('[data-preview-math]') || document.fonts.status === 'loading');
    stableFrames = !waitingForMath && height === lastHeight ? stableFrames + 1 : 0;
    lastHeight = height;
    // Offscreen TeX and its typeset version can wrap to different line counts.
    const top = row?.isConnected ? scrollY + row.getBoundingClientRect().top - anchor.top : y;
    window.scrollTo({ left:x, top, behavior:'instant' });
    if (ready && stableFrames >= 2) { stop(); return; }
    frame = requestAnimationFrame(restore);
  }
  if (row) restore();
  else frame = requestAnimationFrame(restore);
  return stop;
}

// Keep view state local to this tab. Practice sessions and article readers
// manage their own anchors, independently of the lists that launched them.
export function createPagePositions(app) {
  const key = 'zhixing.pagePositions.v1';
  const panels = ['.directory-index', '.directory-detail', '.preparation-chapter-options', '#revision-scope', '.concept-chapter-list',
    '.cet-pages', '.cet-note-groups', '.cet-listening-sets'];
  let positions = new Map(), sidebarTop = 0, displayed, cancel;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (saved) {
      positions = new Map(saved.entries);
      sidebarTop = saved.sidebarTop;
    }
  } catch { /* Storage may be disabled. */ }
  const sections = '.practice-options,.practice-progress,.collection-filters,.preparation-options,.preparation-progress,.preparation-scope-group details,details[data-date]';
  function sectionId(section) {
    return section.dataset.date || section.closest('.preparation-scope-group')?.querySelector('input')?.value || section.className;
  }

  function rememberSidebar() {
    const menu = app.querySelector('.local-nav-content');
    if (!menu?.clientHeight) return;
    sidebarTop = menu.scrollTop;
    // When WebKit reveals the last mobile link it can align its bottom
    // edge with the viewport, leaving just the menu padding out of view.
    if (sidebarTop > 0 && menu.parentElement.classList.contains('open')) {
      const end = menu.scrollHeight - menu.clientHeight;
      const padding = parseFloat(getComputedStyle(menu).paddingBottom);
      if (end - sidebarTop <= padding) sidebarTop = end;
    }
  }
  function restoreSidebar() {
    const menu = app.querySelector('.local-nav-content');
    if (menu?.clientHeight) menu.scrollTop = sidebarTop;
  }
  function visibleQuestion(questionId) {
    if (!scrollY || !app.querySelector('.collection-item .question-excerpt')) return;
    const row = questionId ? questionRow(app, questionId)
      : document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('.collection-item');
    const id = row?.querySelector('[data-action="show-question-preview"]')?.dataset.id;
    if (id) {
      const { top, bottom } = row.getBoundingClientRect();
      if (top < innerHeight && bottom > 0) return { id, top };
    }
  }
  function capture() {
    rememberSidebar();
    cancel?.();
    cancel = null;
    if (!displayed || !app.querySelector('.local-main')) return;
    const offsets = {};
    for (const selector of panels) {
      const panel = app.querySelector(selector);
      if (panel?.scrollTop) offsets[selector] = panel.scrollTop;
    }
    const hash = displayed;
    positions.delete(hash);
    const expanded = [...app.querySelectorAll(sections)].filter(node => node.open).map(sectionId);
    const year = app.querySelector('.cet-section select[aria-label="真题年份"]')?.value;
    const shownRows = app.querySelector('.practice-question-list')?.querySelectorAll('.collection-item').length;
    const directory = app.querySelector('.practice-directory')?.dataset.selected;
    const settings = app.querySelector('.directory-settings')?.getAttribute('aria-expanded');
    positions.set(hash, { y:scrollY, directory, settings, offsets, expanded, year, shownRows, anchor:visibleQuestion() });
    if (positions.size > 50) positions.delete(positions.keys().next().value);
  }
  window.addEventListener('pagehide', () => {
    capture();
    try {
      sessionStorage.setItem(key, JSON.stringify({ sidebarTop, entries:[...positions] }));
    } catch { /* The in-memory history still works. */ }
  });

  function sameList(route) {
    return (route.page === 'dashboard' || route.parts.length === 1) &&
      route.page !== 'cet' && route.page !== 'exam' &&
      displayed?.split('?')[0] === (location.hash || '#/').split('?')[0] &&
      !['doc','page','session','summary'].some(key => route.query.has(key));
  }

  function restore(route, explicit) {
    const hash = location.hash || '#/';
    const switchingDirectory = route.page === 'practice' &&
      (route.query.get('view') === 'chapters') !== (new URLSearchParams(displayed?.split('?')[1]).get('view') === 'chapters');
    const source = sameList(route) && !switchingDirectory ? displayed : hash;
    displayed = null;
    const main = app.querySelector('.local-main');
    if (!main || main.querySelector('.question-placeholder')) return;
    if (route.query.has('session') || route.query.has('summary') ||
        route.page === 'exam' || route.page === 'linear-practice' ||
        (route.page === 'knowledge' && route.parts.length > 1)) return;

    displayed = hash;
    const saved = positions.get(source);
    if (saved) {
      const year = main.querySelector('.cet-section select[aria-label="真题年份"]');
      if (year && saved.year && [...year.options].some(option => option.value === saved.year)) {
        year.value = saved.year;
        year.dispatchEvent(new Event('change'));
      }
      for (const section of main.querySelectorAll(sections)) {
        if (saved.expanded.includes(sectionId(section))) section.open = true;
      }
      const directory = main.querySelector('.practice-directory');
      if (directory && saved.directory !== undefined) {
        if (source === hash) directory.dataset.selected = saved.directory;
        main.querySelector('.directory-settings').setAttribute('aria-expanded', saved.settings || 'false');
        directory.dispatchEvent(new Event('directory-restore'));
      }
      for (const selector of panels) {
        const panel = main.querySelector(selector);
        if (panel && saved.offsets[selector]) panel.scrollTop = saved.offsets[selector];
      }
    }
    // A tab switch can restore filters and details without moving the
    // tab strip or undoing a scroll made while its content was loading.
    if (explicit?.keepScroll) return;
    const y = explicit?.y ?? saved?.y ?? 0;
    window.scrollTo({ top:y, behavior:'instant' });
    const anchor = explicit?.anchor ?? (source === hash ? saved?.anchor : null);
    if (y) cancel = restoreListPosition(main, { hash:location.hash, y, anchor });
  }

  function destination(base) {
    if (base === '#/') return base;
    if (base === displayed?.split('?')[0] && displayed === location.hash &&
        !new URLSearchParams(displayed.split('?')[1]).has('doc')) return displayed;
    for (const hash of [...positions.keys()].reverse()) {
      if (hash.split('?')[0] === base && !new URLSearchParams(hash.split('?')[1]).has('doc')) return hash;
    }
    return base;
  }

  return { capture, restore, sameList, destination, rememberSidebar, restoreSidebar, visibleQuestion,
    practiceListSize() { return positions.get(location.hash)?.shownRows; },
    leave() { capture(); displayed = null; },
    queryChanged() { if (displayed) displayed = location.hash; } };
}
