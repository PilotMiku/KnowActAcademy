// Native DOM adapter for Liquid Glass UI's shared WebGL2 engine. The engine,
// material recipes and spring constants are shipped locally under MIT.
import { getGlassEngine, canRead, stepSpring, SPRINGS, clamp, smooth, lerp, settled, DESIGN_HEIGHT } from './vendor/liquid-glass/engine.mjs';
import { faceOf, FROSTED } from './vendor/liquid-glass/materials.mjs';
import { drawAround, drawDom } from './vendor/liquid-glass/dom-snapshot.mjs';
import { createSelection } from './glass-selection.mjs';
import { createSlider } from './glass-slider.mjs';

// A bounded group of surfaces per screen. Never allocate a view per question,
// chapter or answer. Other controls retain their shared CSS/SVG preview.
const surfaces = [
  ['.local-header', 'bar'],
  ['.local-tabs', 'tabs'],
  ['.local-nav', 'track'],
  ['.welcome-footer', 'bar'],
  ['.course-tabs', 'track'],
  ['.practice-view-switch', 'track'],
  ['.reference-view-tabs', 'track'],
  ['.cet-level', 'track'],
  ['.cet-views', 'track'],
  ['.daily-tasks', 'panel'],
  ['.learning-guide', 'panel'],
  ['.toolbar-search:has(kbd)', 'clear'],
  ['.daily-task-label [data-action="goal"]', 'clear'],
  ['.drop-action', 'drop'],
  ['.practice-primary-actions .btn.primary:enabled', 'primary'],
];

const spring = x => ({ x, v:0 });
const theme = () => document.documentElement.dataset.theme === 'dark';

// CSS pseudo-elements are not part of the kit's DOM painter. Paint the same
// sky once per viewport/theme, including the fade under the reading area.
function backdrop(refresh) {
  const sky = new Image(), flight = new Image();
  const wallpaper = document.createElement('canvas');
  let key;
  sky.onload = flight.onload = () => { key = null; refresh(); };
  sky.src = new URL('./assets/glass-sky.svg',import.meta.url).href;
  flight.src = new URL('./assets/flight.svg',import.meta.url).href;
  function paintSky(ctx, x, y, h) {
    const width = document.documentElement.clientWidth;
    const height = Math.min(innerHeight,1180);
    const next = [width,height,theme()].join('/');
    if (key !== next) {
      const style = getComputedStyle(document.body);
      const token = name => style.getPropertyValue('--' + name).trim();
      wallpaper.width = Math.min(1600,width);
      wallpaper.height = height;
      const bg = wallpaper.getContext('2d');
      bg.scale(wallpaper.width / width,1);
      if (sky.naturalWidth) {
        bg.globalAlpha = Number(token('sky-opacity'));
        bg.drawImage(sky,0,-height*.22,width,height*1.22);
        bg.globalAlpha = 1;
        bg.globalCompositeOperation = 'destination-in';
        const fade = bg.createLinearGradient(0,height*.46,0,height*.99);
        fade.addColorStop(0,'black');
        fade.addColorStop(1,'transparent');
        bg.fillStyle = fade;
        bg.fillRect(0,0,width,height);
      }
      bg.globalCompositeOperation = 'destination-over';
      for (const [color, cx, cy, radius] of [['ambient-blue',0,0,.78],['ambient-violet',width,120,.58]]) {
        bg.save();
        bg.translate(cx,cy);
        bg.scale(width*radius,600);
        const glow = bg.createRadialGradient(0,0,0,0,0,1);
        // Canvas gradients interpolate unpremultiplied RGB. Fade to the
        // same hue so a translucent blue doesn't turn grey at the edges.
        const hue = token(color);
        glow.addColorStop(0,hue);
        glow.addColorStop(1,hue+'00');
        bg.fillStyle = glow;
        bg.fillRect(-1,-1,2,2);
        bg.restore();
      }
      bg.fillStyle = token('bg');
      bg.fillRect(0,0,width,height);
      key = next;
    }
    if (y < height && y+h > 0) ctx.drawImage(wallpaper,-x,-y,width,height);
  }
  return (ctx, host, kind, region, stale) => {
    const { left, top, width, height } = region;
    ctx.fillStyle = theme() ? '#101113' : '#f4f5f7';
    ctx.fillRect(0,0,width,height);
    if (kind === 'shortcut') return;
    const main = document.querySelector('.local-main');
    if (!main) {
      const welcome = host.closest('.welcome-shell');
      if (welcome) drawDom(ctx,welcome,{ origin:region,region,skip:el => el === host,onStale:stale });
      return;
    }
    paintSky(ctx,left,top+scrollY,height);
    if (kind === 'clear') {
      const parent = host.parentElement.closest('[data-glass-ready]');
      const pane = parent?.querySelector(':scope > .glass-optics');
      if (!pane) return;
      const rect = parent.getBoundingClientRect();
      const x = rect.left-left, y = rect.top-top;
      ctx.drawImage(settled(pane),x,y,rect.width,rect.height);
      if (parent.matches('.daily-tasks') && flight.naturalWidth && innerWidth > 680) {
        ctx.globalAlpha = theme() ? .55 : 1;
        ctx.drawImage(flight,x,y,rect.width,rect.height);
        ctx.globalAlpha = 1;
      }
    } else if (host.hasAttribute('data-over-content')) {
      // Only the narrow strip under a floating bar is read, locally. Avoid
      // capturing form values, the floating dock or any of our own lenses.
      drawDom(ctx,main,{ origin:region,region,cacheKey:String(theme()),onStale:stale,
        skip:el => el.matches('input,textarea,select,[contenteditable],.question-actions,canvas,.navigation-capsule') });
    }
  };
}

function createSurface(engine, host, kind, paint) {
  const button = ['drop','primary','clear','shortcut'].includes(kind);
  const drop = kind === 'drop';
  const dye = kind === 'shortcut' && getComputedStyle(host).getPropertyValue('--quick-color').trim();
  const tinted = drop || kind === 'primary' || !!dye;
  const tint = dye ? engine.resolveColor(dye).slice(0,3) : [.025,.385,.96];
  const panel = kind === 'panel';
  const hybrid = kind === 'track' || kind === 'tabs';
  const canvas = document.createElement('canvas');
  canvas.className = 'glass-optics';
  canvas.setAttribute('aria-hidden','true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const press = spring(0), growX = spring(0), growY = spring(0), split = spring(1);
  let width, height, radius, dark, surface, hovered = false, pressed = false;
  let picture;
  const redraw = () => {
    if (!canvas.isConnected) return;
    picture = null;
    view.repaint = true;
    engine.wake();
  };
  const events = new AbortController();
  const listen = (node, type, fn) => node.addEventListener(type, fn, { passive:true, signal:events.signal });
  if (button) {
    listen(host,'pointerenter',e => { if (e.pointerType === 'mouse') { hovered = true; engine.wake(); } });
    listen(host,'pointerleave',() => { hovered = false; engine.wake(); });
    listen(host,'pointerdown',e => { if (e.isPrimary && e.button === 0) { pressed = true; engine.wake(); } });
    const release = () => { if (pressed) { pressed = false; engine.wake(); } };
    for (const type of ['pointerup','pointercancel','blur']) listen(window,type,release);
    listen(host,'keydown',e => { if (e.key === ' ' || e.key === 'Enter') { pressed = true; engine.wake(); } });
    listen(host,'keyup',release);
    listen(host,'blur',release);
    listen(host,'focus',() => engine.wake());
  }

  const view = {
    canvas, ctx, dirty:true, visible:true, button, choices:false,
    flash:kind === 'tabs' ? .25 : undefined,
    parts:drop ? ['drops'] : panel || hybrid ? ['face','pass','lit'] : [],
    redraw,
    step(dt,still) {
      if (!button || !view.visible || still) return false;
      const down = pressed || !!view.held;
      const over = hovered || host.matches(':focus-visible');
      const apart = drop && !over && !down && !host.closest('[data-leaving]');
      const a = stepSpring(press,Number(down),SPRINGS.press,dt);
      const b = stepSpring(growX,Number(over),SPRINGS.hoverX,dt);
      const c = stepSpring(growY,Number(over),SPRINGS.hoverY,dt);
      const d = drop && stepSpring(split,Number(apart),apart ? SPRINGS.dropletOut : SPRINGS.dropletIn,dt);
      // The original press and hover springs move the silhouette, leaving
      // link bounds unchanged even when the arrow rejoins the button.
      if (drop) {
        const merge = String(1 - clamp(split.x));
        if (host.style.getPropertyValue('--merge') !== merge) host.style.setProperty('--merge',merge);
      }
      return a || b || c || d;
    },
    lens(refresh) {
      if (refresh) {
        width = host.offsetWidth;
        height = host.offsetHeight;
        radius = Math.min(parseFloat(getComputedStyle(host).borderTopLeftRadius) || 0,width/2,height/2);
        dark = theme();
        surface = dark ? [.067,.118,.208] : [1,1,1];
      }
      if (!width || !height) return null;
      const rect = host.getBoundingClientRect();
      const pad = button ? Math.ceil(.04*width+.08*height)+2 : 0;
      const w = width + 2*pad, h = height + 2*pad;
      const unit = height / DESIGN_HEIGHT;
      const p = clamp(press.x);
      const scale = 1 + .08*p;
      const grow = height * .08;
      const t = drop ? clamp(split.x,0,1.06) : 0;
      const pull = height * 1.25 * t * scale;
      const hy = height/2 * scale + grow*growY.x;
      const hx = width/2 * scale + grow*growX.x - pull/2;
      const bevel = lerp(DESIGN_HEIGHT*.42,62,p);
      const round = radius >= Math.min(width,height)/2 - .5;
      const over = host.hasAttribute('data-over-content');
      const face = panel || hybrid ? faceOf(panel ? 'frosted' : 'hybrid',width,height,dark,kind === 'tabs') : undefined;
      const box = new DOMRect(rect.left - pad,rect.top - pad,w,h);
      return {
        left:-pad-host.clientLeft, top:-pad-host.clientTop, width:w, height:h,
        unit, cx:w/2, cy:h/2, hx, hy, radius:round ? 999 : radius*hy*2/height,
        bodyX:-pull/2,
        droplet:t > .001 ? {
          x:(width-height)/2*scale + grow*(growX.x-growY.x), r:hy,
          k:Math.min(height*.34*smooth(0,.15,t)*(1-smooth(.8,1,t)),4*(Math.hypot(hy,pull/2)-hy)),
        } : undefined,
        bevel:round ? bevel : Math.min(bevel,1.2*radius/unit),
        band:round ? undefined : bevel*.35,
        shadow:0, shadowSoftness:34, shadowOffset:22, strength:1,
        color:tinted ? tint : surface, surface, edgeClear:.2, face,
        tune:!tinted && !face ? { reflection:.54, saturation:1.12 } : undefined,
        cursorLight:!panel, pointerLight:kind !== 'tabs',
        screenX:rect.left+rect.width/2, screenY:rect.top+rect.height/2,
        // The clear date shortcut picks up the tinted buttons on either side.
        reflection:kind === 'shortcut' && !tinted ? {
          height, live:false,
          paint(around,reach) {
            drawAround(around,host.parentElement,box,reach,{skip:el=>el===host,onStale:redraw});
          },
        } : undefined,
        refraction:tinted ? undefined : {
          front:false,
          paint(back, front, kept) {
            // The engine also receives no-op resize events. Reuse its texture
            // when the viewport, scene and sampling position are unchanged.
            const key = [dark,over,innerWidth,innerHeight,box.left,box.top+scrollY,w,h].join('/');
            if (kept && picture === key) return false;
            picture = key;
            paint(back,host,kind,box,redraw);
          },
          refract:lerp(44,37,p), magnify:0, dispersion:.12, blurCenter:.35, blurEdge:2.2,
          frost:face ? 0 : over ? (dark ? .65 : .48) : (dark ? .36 : .44),
          blur:face ? FROSTED.frost : over ? 4 : kind === 'clear' ? 1.4 : 0,
        },
      };
    },
    drawn() {
      if (!host.hasAttribute('data-glass-ready')) host.dataset.glassReady = kind;
    },
    lost() {
      delete host.dataset.glassReady;
      host.style.removeProperty('--merge');
      events.abort();
      canvas.remove();
    },
  };
  host.prepend(canvas);
  engine.add(view);
  return view;
}

export function installGlassRenderer(root) {
  const engine = getGlassEngine();
  if (!engine) return;
  const selection = createSelection(engine);
  const views = new Map();
  const dialog = document.querySelector('#dialog');
  let enabled = false;
  const invalidate = () => {
    for (const view of views.values()) view.redraw();
  };
  const paint = backdrop(invalidate);
  const show = (host,view) => {
    const visible = view.inViewport && (!dialog.open || dialog.contains(host));
    if (view.visible === visible) return;
    view.visible = visible;
    if (visible) view.dirty = true;
  };
  const visibility = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      const view = views.get(target);
      if (!view) continue;
      view.inViewport = isIntersecting;
      show(target,view);
    }
    engine.wake();
  });
  function remove(host) {
    const view = views.get(host);
    if (!view) return;
    visibility.unobserve(host);
    engine.remove(view);
    view.lost();
    views.delete(host);
  }
  function measure(host, kind) {
    const w = host.offsetWidth, h = host.offsetHeight;
    // Leave large panels and compact mobile text/icon buttons to CSS.
    if (!canRead || !w || !h || w*h > 215000 || (kind === 'clear' && w < 80)) return remove(host);
    const previous = views.get(host);
    if (previous) {
      previous.dirty = true;
      show(host,previous);
      // A route or question can change the scene without moving the bar.
      if (previous.visible && (host.hasAttribute('data-over-content') || kind === 'clear')) previous.redraw();
      return;
    }
    const view = kind === 'slider' ? createSlider(engine,host) : createSurface(engine,host,kind,paint);
    if (!view) return;
    view.inViewport = true;
    show(host,view);
    views.set(host,view);
    visibility.observe(host);
  }
  const observed = new Map();
  const resize = new ResizeObserver(entries => {
    for (const {target} of entries) {
      const kind = observed.get(target);
      if (kind) measure(target,kind);
    }
    engine.wake();
  });
  function refresh(active) {
    // The kit clears this live binding when it releases a lost context.
    // Keep subsequent pages on CSS until the next document load.
    active = active && !!canRead;
    enabled = active;
    const next = new Map();
    if (active) for (const [selector,kind] of surfaces) {
      const host = root.querySelector(selector);
      if (host) next.set(host,kind);
    }
    const slider = active && dialog.open && dialog.querySelector('.glass-range');
    if (slider) next.set(slider,'slider');
    if (active && dialog.open) for (const button of dialog.querySelectorAll('.date-shortcuts [data-days]'))
      next.set(button,'shortcut');
    for (const host of observed.keys()) {
      if (next.has(host)) continue;
      resize.unobserve(host);
      observed.delete(host);
      remove(host);
    }
    for (const [host, kind] of next) {
      if (!observed.has(host)) {
        observed.set(host,kind);
        resize.observe(host);
      }
      measure(host,kind);
    }
    selection.update(active ? root : null);
    engine.wake();
  }
  window.addEventListener('scroll',() => {
    // wake() coalesces all invalidations into one frame, including the
    // contrast update. A second animation frame would lag behind scrolling.
    if (!enabled) return;
    selection.invalidate();
    for (const [host,view] of views) {
      if (view.visible && host.matches('.local-header,.local-tabs,.local-nav,.toolbar-search')) view.redraw();
    }
  }, { passive:true });
  root.addEventListener('animationend', e => {
    if (e.animationName === 'panel-in' && enabled) invalidate();
  });
  new MutationObserver(() => {
    if (enabled) refresh(true);
  }).observe(dialog,{attributeFilter:['open'],childList:true});
  return { refresh, selection };
}
