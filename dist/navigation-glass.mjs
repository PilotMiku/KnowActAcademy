const capsule = { bevel:20, edge:.33, curve:.98, capsule:true };
const panel = { bevel:18, edge:.27, curve:.80, capsule:false };
const surfaces = [
  ['.local-header', 'header', capsule],
  ['.local-nav', 'sidebar', panel],
  ['.local-tabs', 'tabs', capsule],
  ['.welcome-footer', 'welcome', capsule],
];
const glassSelector = surfaces.map(([selector]) => selector).join(',');
const samplingMargin = 24;

export function installNavigationFeedback(root) {
  const previous = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  const motion = () => !reduced.matches && document.documentElement.dataset.motion !== 'reduced';
  let hovered, frame, pointer, touch;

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
      hovered.setAttribute('data-glass-hover', '');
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

  return () => {
    if (!hovered?.isConnected) clearHover();
    if (!touch?.control.isConnected) clearTouch();
    for (const selector of ['.local-nav', '.local-tabs']) {
      const selected = root.querySelector(`${selector} a.active`);
      const href = selected?.getAttribute('href');
      const old = previous.get(selector);
      if (old && href && old !== href && motion()) {
        selected.animate?.([
          { backgroundColor:'var(--nav-control-hover)' },
          { backgroundColor:'var(--nav-control-selected)' },
        ], { duration:180, easing:'ease-out' });
      }
      previous.set(selector, href);
    }
  };
}

function lensMap(context, width, height, radius, profile) {
  const canvas = context.canvas;
  canvas.width = Math.ceil(width / 2);
  canvas.height = Math.ceil(height / 2);
  const map = context.createImageData(canvas.width, canvas.height);
  const bevel = Math.min(profile.bevel, radius);
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  for (let y = 0; y < canvas.height; y++) {
    const py = (y + .5) * height / canvas.height - halfHeight;
    const dy = Math.abs(py) - halfHeight + radius;
    for (let x = 0; x < canvas.width; x++) {
      const px = (x + .5) * width / canvas.width - halfWidth;
      const dx = Math.abs(px) - halfWidth + radius;
      const cornerX = Math.max(dx, 0);
      const cornerY = Math.max(dy, 0);
      const corner = Math.hypot(cornerX, cornerY);
      const depth = radius - corner - Math.min(Math.max(dx, dy), 0);
      const normalX = corner ? cornerX / corner : Number(dx >= dy);
      const normalY = corner ? cornerY / corner : Number(dy > dx);
      // The shoulder bends inward at the silhouette and back outward on the
      // inner slope. Both the displacement and its slope vanish on the face.
      const thickness = Math.max(0, Math.min(1, depth / bevel));
      const bend = (1 - thickness) ** 2 * (1 + 2 * thickness - 10 * thickness ** 2);
      const curvature = profile.capsule ? normalX : 2 * normalX * normalY;
      const strength = profile.edge + (profile.curve - profile.edge) * curvature;
      const displacement = 127.5 * strength * bend;
      const offset = (y * canvas.width + x) * 4;
      map.data[offset] = 127.5 - displacement * normalX * Math.sign(px);
      map.data[offset + 1] = 127.5 - displacement * normalY * Math.sign(py);
      map.data[offset + 3] = 255;
    }
  }
  context.putImageData(map, 0, 0);
  return canvas.toDataURL();
}

export function createNavigationGlass() {
  const template = document.querySelector('#glass-lens-template');
  const reducedTransparency = matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)');
  // Some engines parse SVG backdrop references but don't render them.
  if (!template || !/Chrome\//.test(navigator.userAgent) ||
      !CSS.supports('backdrop-filter', 'url("#glass-lens-template")')) return () => {};
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return () => {};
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
        lens.image.setAttribute('href', lensMap(context, width, height, radius, lens.profile));
        lens.size = size;
      }
      if (!target.style.getPropertyValue('--glass-lens')) {
        target.style.setProperty('--glass-lens', `url("#${lens.filter.id}")`);
      }
    }
  });
  const slots = surfaces.map(([selector, name, profile]) => {
    const filter = template.cloneNode(true);
    filter.id = `glass-lens-${name}`;
    filter.setAttribute('x', -samplingMargin);
    filter.setAttribute('y', -samplingMargin);
    template.after(filter);
    return { selector, profile, filter, image: filter.querySelector('feImage'), target: null, size: '' };
  });
  function update(root) {
    for (const lens of slots) {
      const target = reducedTransparency.matches ? null : root.querySelector(lens.selector);
      if (lens.target === target) continue;
      if (lens.target) {
        observer.unobserve(lens.target);
        lenses.delete(lens.target);
        lens.target.style.removeProperty('--glass-lens');
      }
      lens.target = target;
      if (target) {
        lenses.set(target, lens);
        observer.observe(target, { box:'border-box' });
      }
    }
  }
  reducedTransparency.addEventListener('change', () => update(document));
  return update;
}
