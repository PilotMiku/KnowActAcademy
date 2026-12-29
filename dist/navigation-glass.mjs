import { installCapsule } from './navigation-capsule.mjs';
import { installGlassControls } from './glass-controls.mjs';

const barLens = { bevel:24, across:17, along:30 };
function lensGeometry(width, height, radius, profile) {
  const short = Math.min(width, height);
  const reach = span => Math.min(span / 3,
    profile.across + (profile.along - profile.across) * (1 - short / span));
  return { x:reach(width), y:reach(height), bevel:Math.max(1, Math.min(profile.bevel, radius)) };
}

const panel = { bevel:21, across:10, along:28 };
// One prominent surface per view shares a smaller bevel. Long lists don't
// allocate a displacement map or observer for every item.
const feature = { bevel:16, across:7, along:20 };
// Shorter than the navigation bevel so small controls keep a clear centre.
const preview = { bevel:12, across:6, along:12 };
const surfaces = [
  ['.local-header', 'header', barLens],
  ['.local-nav', 'sidebar', panel],
  ['.local-tabs', 'tabs', barLens],
  ['.question-actions', 'questions', barLens],
  ['.welcome-footer', 'welcome', barLens],
];
const glassSelector = surfaces.map(([selector]) => selector).join(',');

export function installNavigationFeedback(root) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  const motion = () => !reduced.matches && document.documentElement.dataset.motion !== 'reduced';
  const simple = matchMedia('(prefers-reduced-transparency:reduce), (forced-colors:active), (prefers-contrast:more)');
  const controls = installGlassControls(root, document.querySelector('#dialog'));
  const capable = window.WebGL2RenderingContext && window.ResizeObserver && window.IntersectionObserver &&
    window.CanvasRenderingContext2D?.prototype.roundRect && CSS.supports('selector(:has(*))');
  // CSS and the real backdrop work from first paint, even if the optional
  // renderer is unavailable (including older offline installations).
  let optics, requested = false;
  function updateOptics() {
    const enabled = !!capable && motion() && !simple.matches && !document.documentElement.hasAttribute('data-light-effects');
    controls(enabled);
    if (optics) return optics.refresh(enabled);
    if (!enabled || requested) return;
    requested = true;
    import('./glass-renderer.mjs').then(({ installGlassRenderer }) => {
      optics = installGlassRenderer(root);
      if (optics) updateOptics();
    }).catch(error => console.warn('已切换到 CSS 玻璃效果',error));
  }
  simple.addEventListener('change', updateOptics);
  new MutationObserver(updateOptics).observe(document.documentElement,
    { attributeFilter:['data-motion','data-light-effects','data-theme'] });
  const updateCapsule = installCapsule(root, motion, () => optics?.selection);
  let hovered, frame, pointer, touch;
  let header, tabs, scrollFrame;
  // Change material only on crossing a content boundary. The SVG fallback
  // reuses its displacement map throughout a scroll.
  function syncContrast() {
    scrollFrame = null;
    const overBottom = tabs && document.documentElement.scrollHeight - innerHeight - scrollY > 12;
    header?.toggleAttribute('data-over-content', scrollY > 12);
    tabs?.toggleAttribute('data-over-content', overBottom);
  }
  function requestContrast() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(syncContrast);
  }
  window.addEventListener('scroll', requestContrast, { passive:true });
  window.addEventListener('resize', requestContrast);
  if (window.ResizeObserver) new ResizeObserver(requestContrast).observe(root);

  function clearHover() {
    hovered?.removeAttribute('data-glass-hover');
    hovered = pointer = null;
  }

  function clearTouch() {
    touch?.control.removeAttribute('data-glass-press');
    touch = null;
  }

  root.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' && touch?.id === event.pointerId &&
        (Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > 10 ||
          !touch.control.contains(document.elementFromPoint(event.clientX, event.clientY)))) clearTouch();
    if (event.pointerType !== 'mouse' || !motion()) return;
    const target = event.target.closest(glassSelector);
    if (target !== hovered) clearHover();
    if (!target) return;
    hovered = target;
    pointer = event;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      if (!hovered?.isConnected || !pointer || !motion()) return;
      const rect = hovered.getBoundingClientRect();
      hovered.style.setProperty('--glass-pointer-x', `${pointer.clientX - rect.left}px`);
      hovered.style.setProperty('--glass-pointer-y', `${pointer.clientY - rect.top}px`);
      if (!hovered.hasAttribute('data-glass-hover')) hovered.setAttribute('data-glass-hover', '');
    });
  }, { passive:true });
  root.addEventListener('pointerout', event => {
    if (hovered && !hovered.contains(event.relatedTarget)) clearHover();
  });
  root.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    clearTouch();
    const control = event.target.closest('.navigation-control:not(:disabled)');
    if (!control?.closest(glassSelector)) return;
    touch = { control, id:event.pointerId, x:event.clientX, y:event.clientY };
    control.setAttribute('data-glass-press', '');
  }, { passive:true });
  function release(event) {
    if (event.pointerId === touch?.id) clearTouch();
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('scroll', clearTouch, { capture:true, passive:true });
  window.addEventListener('blur', () => { clearHover(); clearTouch(); });
  reduced.addEventListener('change', clearHover);

  return (switching = false) => {
    if (!hovered?.isConnected) clearHover();
    if (!touch?.control.isConnected) clearTouch();
    header = root.querySelector('.local-header');
    tabs = root.querySelector('.local-tabs');
    requestContrast();
    if (switching) optics?.selection.selectTab(tabs);
    else updateOptics();
    updateCapsule();
  };
}

function lensMap(context, width, height, radius, profile, scale) {
  const canvas = context.canvas;
  // Bound temporary allocations on large displays and at high page zoom.
  const step = Math.max(2, Math.sqrt(width * height / 180000));
  canvas.width = Math.ceil(width / step);
  canvas.height = Math.ceil(height / step);
  const map = context.createImageData(canvas.width, canvas.height);
  const lens = lensGeometry(width, height, radius, profile);
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  // Adapt the reference's radialBend to a wide toolbar. Normalising both
  // axes independently keeps the spread symmetric even on very long edges.
  const xScale = 255 * lens.x / (scale * halfWidth);
  const yScale = 255 * lens.y / (scale * halfHeight);
  for (let y = 0; y < canvas.height; y++) {
    const py = (y + .5) * height / canvas.height - halfHeight;
    const dy = Math.abs(py) - halfHeight + radius;
    for (let x = 0; x < canvas.width; x++) {
      const px = (x + .5) * width / canvas.width - halfWidth;
      const dx = Math.abs(px) - halfWidth + radius;
      const corner = Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
      const depth = radius - corner - Math.min(Math.max(dx, dy), 0);
      const thickness = Math.max(0, Math.min(1, depth / lens.bevel));
      // Button rim falloff from bilalgursen/liquid-glass engine.ts (MIT).
      const bend = profile === preview
        ? (1 - thickness ** 2 * (3 - 2 * thickness)) ** 1.6
        : (1 - thickness) ** 2;
      const offset = (y * canvas.width + x) * 4;
      map.data[offset] = 127.5 - px * xScale * bend;
      map.data[offset + 1] = 127.5 - py * yScale * bend;
      map.data[offset + 3] = 255;
    }
  }
  context.putImageData(map, 0, 0);
  return canvas.toDataURL();
}

// Share a single lens between hovered controls, even on long question lists.
function installPreview(setLens) {
  const skip = matchMedia('(forced-colors:active), (prefers-contrast:more), (prefers-reduced-transparency:reduce)');
  const controls = '.navigation-control,.course-tab,.practice-view-switch a,.guide-options a,.btn,.icon-btn,.text-btn,.index-btn,.option';
  const excluded = ':disabled,[aria-disabled=true],[aria-current],[aria-pressed=true],[aria-expanded=true],.drop-action,.active,.selected,.current,.correct,.wrong,.answered,.danger,.coral,.collection-stem';
  let current;
  function clear() {
    if (!current) return;
    current.removeAttribute('data-glass-preview');
    current = null;
    setLens(null);
  }
  document.addEventListener('pointerover', event => {
    if (event.pointerType !== 'mouse' || skip.matches) return;
    const control = event.target.closest(controls);
    if (control === current) return;
    clear();
    if (!control || control.matches(excluded) ||
        control.closest('.question-actions,.listening-button-group,.glass-popup,.local-nav,.cet-level,.cet-views')) return;
    current = control;
    // Toolbar buttons share the header's refraction, including on hover.
    const kind = control.matches('.primary,[data-action="goal"],.local-header .icon-btn') ? 'tinted'
      : control.matches('.text-btn') ? 'label' : 'clear';
    control.dataset.glassPreview = kind;
    if (kind === 'clear') setLens(control);
  }, { passive:true });
  document.addEventListener('pointerout', event => {
    if (current && !current.contains(event.relatedTarget)) clear();
  }, { passive:true });
  skip.addEventListener('change', clear);
  window.addEventListener('blur', clear);
  return () => {
    if (current && (!current.isConnected || current.matches(excluded))) clear();
  };
}

export function createNavigationGlass() {
  const template = document.querySelector('#glass-lens-template');
  const reducedTransparency = matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)');
  let setPreview;
  const refreshPreview = installPreview(target => setPreview?.(target));
  // Some engines parse SVG backdrop references but don't render them.
  if (!template || !window.ResizeObserver || !/Chrome\//.test(navigator.userAgent) ||
      !CSS.supports('backdrop-filter', 'url("#glass-lens-template")')) return refreshPreview;
  // SVG offsets span half the displacement scale in either direction.
  const scale = template.querySelector('feDisplacementMap').scale.baseVal;
  const samplingMargin = Math.ceil(Math.abs(scale) / 2) + 2;
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return refreshPreview;
  const lenses = new Map();
  const observer = new ResizeObserver(entries => {
    for (const { target, borderBoxSize } of entries) {
      const lens = lenses.get(target);
      if (!lens || reducedTransparency.matches) continue;
      const { inlineSize:width, blockSize:height } = borderBoxSize[0];
      if (!width || !height) continue;
      const radius = Math.min(parseFloat(getComputedStyle(target).borderTopLeftRadius), width / 2, height / 2);
      const size = `${width}x${height}:${radius}`;
      if (size !== lens.size) {
        lens.filter.setAttribute('width', width + samplingMargin * 2);
        lens.filter.setAttribute('height', height + samplingMargin * 2);
        lens.image.setAttribute('width', width);
        lens.image.setAttribute('height', height);
        lens.image.setAttribute('href', lensMap(context, width, height, radius, lens.profile, scale));
        lens.size = size;
      }
      if (!target.style.getPropertyValue(lens.property)) {
        target.style.setProperty(lens.property, `url("#${lens.filter.id}")`);
      }
    }
  });
  const panels = [...surfaces];
  if (!document.documentElement.hasAttribute('data-light-effects')) {
    panels.push(['.daily-tasks,.practice-start,.peer-card,.preparation-current', 'feature', feature]);
    panels.push(['.daily-task-label [data-action="goal"]', 'goal', barLens]);
  }
  function createLens(selector, name, profile) {
    const filter = template.cloneNode(true);
    filter.id = `glass-lens-${name}`;
    if (profile === preview) filter.querySelector('feGaussianBlur').setAttribute('stdDeviation', '.65');
    filter.setAttribute('x', -samplingMargin);
    filter.setAttribute('y', -samplingMargin);
    template.after(filter);
    const property = profile === preview ? '--preview-lens' : '--glass-lens';
    return { selector, profile, filter, property, image: filter.querySelector('feImage'), target: null, size: '' };
  }
  function attach(lens, target) {
    if (target === lens.target) return;
    if (lens.target) {
      observer.unobserve(lens.target);
      lenses.delete(lens.target);
      lens.target.style.removeProperty(lens.property);
    }
    lens.target = target;
    if (target) {
      lenses.set(target, lens);
      observer.observe(target, { box:'border-box' });
    }
  }
  const slots = panels.map(args => createLens(...args));
  if (!document.documentElement.hasAttribute('data-light-effects')) {
    const hover = createLens(null, 'preview', preview);
    setPreview = target => attach(hover, target);
  }
  function update(root) {
    refreshPreview();
    for (const lens of slots) {
      const target = reducedTransparency.matches ? null : root.querySelector(lens.selector);
      attach(lens, target);
    }
  }
  reducedTransparency.addEventListener('change', () => update(document));
  return update;
}
