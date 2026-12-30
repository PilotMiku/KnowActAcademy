// Native DOM adapter for Liquid Glass UI's shared WebGL2 engine. The engine,
// material recipes and spring constants are shipped locally under MIT.
import { getGlassEngine, canRead, stepSpring, SPRINGS, clamp, smooth, lerp, DESIGN_HEIGHT } from './vendor/liquid-glass/engine.mjs';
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
  ['.practice-view-switch', 'track'],
  ['.reference-view-tabs', 'track'],
  ['.cet-level', 'track'],
  ['.cet-views', 'track'],
  ['.drop-action', 'drop'],
  ['.practice-primary-actions .btn.primary:enabled, .collection-selection-controls .primary:enabled', 'primary'],
  ['.practice-resume', 'clear'],
];

const spring = x => ({ x, v:0 });
const theme = () => document.documentElement.dataset.theme === 'dark';
const skyHeight = () => Math.min(innerHeight,1180);

// Keep a short strip of the page on the GPU. Moving the sampling window
// changes a uniform, without copying, uploading or mipmapping a new frame.
function scrollContent(app, engine, dialog) {
  const bars = new Map();
  const skip = el => el.matches('input,textarea,select,[contenteditable],.question-actions,canvas,.navigation-capsule');
  let main, timer, lastY = scrollY, direction, fast = false;
  const invalidate = () => {
    for (const strip of bars.values()) if (!strip.skyOnly) strip.key = null;
  };
  const observer = new MutationObserver(invalidate);
  function unobserve() {
    observer.disconnect();
    main?.removeAttribute('data-glass-scrolling');
    main?.removeEventListener('scroll',invalidate,true);
    main?.removeEventListener('load',invalidate,true);
    main = null;
    bars.clear();
  }
  function stop() {
    clearTimeout(timer);
    timer = null;
    unobserve();
    if (fast) {
      fast = false;
      app.removeAttribute('data-glass-coasting');
      // Restoring the scope schedules one fresh frame for all visible controls.
      engine.setScope(dialog.open ? dialog : null);
    }
  }
  function settle() {
    // Match the original clip and subpixel text at rest.
    for (const bar of bars.values()) bar.redraw();
    stop();
  }
  function scroll() {
    const delta = scrollY - lastY;
    direction = Math.sign(delta);
    lastY = scrollY;
    // At reading speed keep moving the cached texture. Once the page moves
    // a whole blur radius per frame, leave the live backdrop to the browser.
    // A single jump (e.g. focus or scroll restoration) still paints normally.
    if (!fast && timer && Math.abs(delta) >= FROSTED.frost) {
      fast = true;
      app.setAttribute('data-glass-coasting','');
      engine.setScope(dialog);
    }
    clearTimeout(timer);
    // A single software-rendered frame can outlast the idle delay. Let
    // the next frame process pending scroll events before dropping its strip.
    const pending = setTimeout(() => requestAnimationFrame(() => {
      if (timer === pending) settle();
    }),160);
    timer = pending;
    return fast;
  }
  // A press can interrupt inertia. Give the lens its very first input frame.
  const resume = () => { if (fast) settle(); };
  app.addEventListener('pointerdown',resume,{capture:true,passive:true});
  app.addEventListener('keydown',resume,true);
  function draw(ctx, root, host, region, stale, background, skyOnly) {
    const direct = () => {
      background(ctx,region);
      if (!skyOnly) drawDom(ctx,root,{origin:region,region,cacheKey:String(theme()),onStale:stale,skip});
    };
    if (!timer || !direction) return direct();
    if (root !== main) {
      unobserve();
      main = root;
      main.setAttribute('data-glass-scrolling','');
      main.addEventListener('scroll',invalidate,true);
      main.addEventListener('load',invalidate,true);
      observer.observe(main,{subtree:true,childList:true,characterData:true,
        attributeFilter:['class','style','hidden','open','src','data-glass-ready']});
    }
    const overlaps = el => {
      const b = el.getBoundingClientRect();
      return b.bottom > region.top && b.top < region.bottom && b.right > region.left && b.left < region.right;
    };
    const {left,top,width,height} = region;
    const {a:sx,d:sy} = ctx.getTransform();
    const {width:w,height:h} = ctx.canvas;
    // The sidebar sees only wallpaper. A single narrow strip can hold
    // its full scroll range. Cap storage for unusually large viewports.
    const extra = Math.min(Math.ceil((skyOnly ? skyHeight() : 128)*sy), Math.floor(400000/w)-h);
    if (extra < 16) return direct();
    const y = top + scrollY;
    let strip = bars.get(host);
    if (!strip || strip.canvas.width !== w || strip.canvas.height !== h+extra || strip.skyOnly !== skyOnly) {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h + extra;
      const painter = canvas.getContext('2d');
      if (!painter) return direct();
      strip = {canvas,ctx:painter,redraw:stale,skyOnly};
      bars.set(host,strip);
    }
    const key = [left+scrollX,w,h,sx,sy,theme()].join('/');
    let offset = (y - strip.y)*sy;
    // A sticky element can cross the bottom bar and leave it again during
    // the same scroll. Resume sampling as soon as it clears the glass.
    if (strip.pinned?.some(overlaps)) return direct();
    const reuse = strip.key === key && offset >= 0 && offset <= extra;
    if (!reuse) {
      offset = direction < 0 ? extra : 0;
      const area = new DOMRect(left,top-offset/sy,width,height+extra/sy);
      const found = {pinned:[],loose:false,touched:false};
      strip.ctx.setTransform(sx,0,0,sy,0,0);
      background(strip.ctx,area);
      if (!skyOnly) drawDom(strip.ctx,main,{origin:area,region:area,pinnedIn:region,cacheKey:String(theme()),skip,found,
        onStale:()=>{ invalidate(); stale(); }});
      // Optical canvases are skipped. Reuse the underlying panel as soon
      // as moving content settles, even partway through the same scroll.
      strip.key = found.loose || found.touched ? null : key;
      strip.y = y - offset/sy;
      strip.pinned = found.pinned;
    }
    // Uploads flip Y. The texture's bottom edge is the shader's origin.
    return {canvas:strip.canvas,scale:h/(h+extra),origin:(extra-offset)/(h+extra),reuse,scrollY};
  }
  return { scroll, draw, stop };
}

// CSS pseudo-elements are not part of the kit's DOM painter. Paint the same
// sky once per viewport/theme, including the fade under the reading area.
function backdrop(refresh,content) {
  const sky = new Image();
  const wallpaper = document.createElement('canvas');
  let key;
  sky.onload = () => { key = null; content.stop(); refresh(); };
  sky.src = new URL('./assets/glass-sky.svg',import.meta.url).href;
  function paintSky(ctx, x, y, h) {
    const width = document.documentElement.clientWidth;
    const height = skyHeight();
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
  function background(ctx, {left,top,width,height}, sky = true) {
    ctx.fillStyle = theme() ? '#101113' : '#f4f5f7';
    ctx.fillRect(0,0,width,height);
    if (sky) paintSky(ctx,left,top+scrollY,height);
  }
  return (ctx, host, kind, region, stale) => {
    if (kind === 'shortcut') return background(ctx,region,false);
    const main = document.querySelector('.local-main');
    if (!main) {
      background(ctx,region,false);
      const welcome = host.closest('.welcome-shell');
      if (welcome) drawDom(ctx,welcome,{ origin:region,region,skip:el => el === host,onStale:stale });
      return;
    }
    const sidebar = host.matches('.local-nav');
    if (sidebar || host.hasAttribute('data-over-content'))
      return content.draw(ctx,main,host,region,stale,background,sidebar);
    background(ctx,region);
  };
}

function createSurface(engine, host, kind, paint) {
  const button = ['drop','primary','shortcut','clear'].includes(kind);
  const drop = kind === 'drop';
  const dye = kind === 'shortcut' && getComputedStyle(host).getPropertyValue('--quick-color').trim();
  const tinted = drop || kind === 'primary' || !!dye;
  const tint = dye ? engine.resolveColor(dye).slice(0,3) : [.025,.385,.96];
  // Use GlassCard's frosted face on navigation. The moving selection
  // keeps its own clear lens and pointer physics.
  const frosted = kind === 'bar' || kind === 'tabs' || host.matches('.local-nav');
  const material = frosted ? 'frosted' : kind === 'track' ? 'hybrid' : null;
  const canvas = document.createElement('canvas');
  canvas.className = 'glass-optics';
  canvas.setAttribute('aria-hidden','true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const press = spring(0), growX = spring(0), growY = spring(0), split = spring(1);
  let width, height, radius, dark, surface, pressed = false;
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
    // Compile the navigation program during the entry action.
    if (host.matches('.welcome-enter')) listen(host,'click',() => engine.prepare(['face','pass','lit'],true));
    listen(host,'pointerdown',e => { if (e.isPrimary && e.button === 0) { pressed = true; engine.wake(); } });
    const release = () => { if (pressed) { pressed = false; engine.wake(); } };
    for (const type of ['pointerup','pointercancel','blur']) listen(window,type,release);
    listen(host,'keydown',e => { if (e.key === ' ' || e.key === 'Enter') { pressed = true; engine.wake(); } });
    listen(host,'keyup',release);
    listen(host,'blur',release);
    listen(host,'focus',() => engine.wake());
  }

  const view = {
    canvas, ctx, dirty:true, visible:true, hovered:false, button, choices:false,
    flash:kind === 'tabs' ? .25 : undefined,
    parts:drop ? ['drops'] : frosted ? ['face','pass'] : material ? ['face','pass','lit'] : [],
    redraw,
    step(dt,still,mouse) {
      if (frosted || !view.visible || still) return false;
      // A route change can swallow pointerleave. Check the current target
      // once per frame and restore the resting light once on exit.
      const hovered = mouse && host.matches(':hover');
      const changed = hovered !== view.hovered;
      view.hovered = hovered;
      if (!button) return changed;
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
      return changed || a || b || c || d;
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
      // Use the kit's denser frosted recipe over scrolling text and artwork.
      const face = material ? faceOf(material,width,height,dark,kind === 'tabs',over ? .76 : .5) : undefined;
      if (face && !view.hovered) face.follow = 0;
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
        cursorLight:view.hovered, pointerLight:kind !== 'tabs',
        screenX:rect.left+rect.width/2, screenY:rect.top+rect.height/2,
        // Clear buttons pick up the tinted controls beside them.
        reflection:(kind === 'shortcut' || kind === 'clear') && !tinted ? {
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
            const previous = view.strip;
            const next = view.strip = paint(back,host,kind,box,redraw);
            if (kept && next?.reuse && next.canvas === previous?.canvas) return false;
          },
          refract:lerp(44,37,p), magnify:0, dispersion:.12, blurCenter:.35, blurEdge:2.2,
          frost:face ? 0 : dark ? .36 : .44,
          blur:face ? FROSTED.frost : 0,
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
  const content = scrollContent(root,engine,dialog);
  const paint = backdrop(invalidate,content);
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
    // Leave large panels to CSS.
    if (!canRead || !w || !h || w*h > 215000) return remove(host);
    const previous = views.get(host);
    if (previous) {
      previous.dirty = true;
      show(host,previous);
      // A route or question can change the scene without moving the bar.
      if (previous.visible && host.hasAttribute('data-over-content')) previous.redraw();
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
    content.stop();
    // The kit clears this live binding when it releases a lost context.
    // Keep subsequent pages on CSS until the next document load.
    active = active && !!canRead;
    enabled = active;
    engine.setScope(active && dialog.open ? dialog : null);
    const next = new Map();
    if (active && dialog.open) {
      // Reuse the suspended page without querying or measuring it for each popup.
      for (const [host,kind] of observed) if (root.contains(host)) next.set(host,kind);
    } else if (active) for (const [selector,kind] of surfaces) {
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
      if (dialog.open && root.contains(host)) {
        const view = views.get(host);
        if (view) show(host,view);
        continue;
      }
      if (!observed.has(host)) {
        observed.set(host,kind);
        resize.observe(host);
      }
      measure(host,kind);
    }
    if (!active || !dialog.open) selection.update(active ? root : null);
    engine.wake();
  }
  let pastSky = false;
  window.addEventListener('scroll',() => {
    // wake() coalesces all invalidations into one frame, including the
    // contrast update. A second animation frame would lag behind scrolling.
    if (!enabled || dialog.open) return;
    selection.invalidate();
    if (content.scroll()) return;
    const below = scrollY >= skyHeight();
    for (const [host,view] of views) {
      if (!view.visible) continue;
      if (host.matches('.local-header,.local-tabs')) view.redraw();
      // Only broad wallpaper colours travel under the sidebar. The native
      // backdrop moves continuously, and settle() resamples the exact position.
      if (host.matches('.local-nav') && !(pastSky && below) &&
          (!view.strip || Math.abs(scrollY - view.strip.scrollY) >= 32)) view.redraw();
    }
    pastSky = below;
  }, { passive:true });
  root.addEventListener('animationend', e => {
    if (e.animationName === 'panel-in' && enabled) invalidate();
  });
  new MutationObserver(() => {
    if (enabled) refresh(true);
  }).observe(dialog,{attributeFilter:['open'],childList:true});
  return { refresh, selection };
}
