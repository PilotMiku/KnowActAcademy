import { stepSpring, SPRINGS, clamp } from './vendor/liquid-glass/engine.mjs';
import { drawTrack, pressedLens, sliderOptics, TRACK, REST, LENS, PRESS_LEAD, trackHeights } from './vendor/liquid-glass/materials.mjs';
import { mountCounter, CSS as counterCSS } from './vendor/liquid-glass/glass-counter.mjs';

// RangeSlider's two shapes and velocity stretch, rendered by the same engine
// as the page. The native input owns keyboard steps and accessible values.
const thumb = 41; // Native thumb width in navigation-glass.css.

function zoomCounter(input, signal) {
  const output = input.closest('.image-zoom-controls').querySelector('output');
  if (!document.getElementById('glass-counter')) {
    const style = document.createElement('style');
    style.id = 'glass-counter';
    style.textContent = counterCSS;
    document.head.append(style);
  }
  // Keep the instantaneous percentage in the native output for assistive
  // technology. Only the visual digits turn, including on keyboard steps.
  const reel = document.createElement('span');
  reel.className = 't-reel';
  reel.setAttribute('aria-hidden','true');
  output.after(reel);
  const counter = mountCounter(reel, input.valueAsNumber);
  input.addEventListener('input', () => counter.update(input.valueAsNumber), {signal});
  signal.addEventListener('abort', () => {
    counter.dispose();
    reel.remove();
  });
}

// The zoom lens is wider than the invisible native thumb. Grab it anywhere
// without jumping to that spot, or press the track to start from a new value.
function bindZoomDrag(host, input, knob, signal) {
  let drag;
  function setFraction(f) {
    const before = input.value;
    input.valueAsNumber = Number(input.min) + clamp(f) * (input.max - input.min);
    if (input.value !== before) input.dispatchEvent(new Event('input', {bubbles:true}));
  }
  host.addEventListener('pointerdown', e => {
    if (drag || !e.isPrimary || e.button !== 0 || !knob.radius) return;
    e.preventDefault();
    input.focus({preventScroll:true});
    host.setPointerCapture(e.pointerId);
    const rect = host.getBoundingClientRect(), x = e.clientX - rect.left;
    const start = Math.abs(x - knob.center) <= knob.radius ? knob.fraction : x / rect.width;
    drag = {id:e.pointerId, x:e.clientX, width:rect.width, start, before:input.value, moved:false};
    setFraction(start);
  }, {signal});
  host.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 3) drag.moved = true;
    setFraction(drag.start + dx / drag.width);
  }, {signal});
  function release(e) {
    if (drag?.id !== e.pointerId) return;
    if (e.type === 'pointercancel' && !drag.moved) {
      input.value = drag.before;
      input.dispatchEvent(new Event('input', {bubbles:true}));
    }
    if (drag.before !== input.value) input.dispatchEvent(new Event('change', {bubbles:true}));
    drag = null;
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture'])
    host.addEventListener(type, release, {signal});
}

export function createSlider(engine, host) {
  const input = host.querySelector('input');
  const zoom = input.id === 'image-zoom';
  const trackHeight = zoom ? trackHeights.md : 10;
  const unit = trackHeight / TRACK;
  const padX = zoom ? 30 : 22, padY = 18, lensWidth = zoom ? 152 : 128;
  const canvas = document.createElement('canvas');
  canvas.className = 'glass-optics';
  canvas.setAttribute('aria-hidden','true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const min = Number(input.min), span = Number(input.max) - min;
  const fraction = () => clamp((input.valueAsNumber - min) / span);
  const value = {x:fraction(),v:0}, press = {x:0,v:0};
  let down = false, stretch = 0, width, height, accent, track, surface, painted;
  const events = new AbortController();
  const knob = {};
  if (zoom) {
    zoomCounter(input, events.signal);
    bindZoomDrag(host, input, knob, events.signal);
  }
  function setPressed(active) {
    if (active === down) return;
    down = active;
    engine.wake();
  }
  input.addEventListener('input',engine.wake,{signal:events.signal});
  host.addEventListener('pointerdown',e => {
    if (e.isPrimary && e.button === 0) setPressed(true);
  },{signal:events.signal, passive:true});
  for (const type of ['pointerup','pointercancel','lostpointercapture','blur'])
    window.addEventListener(type,e => {
      if (e.isPrimary !== false) setPressed(false);
    },{signal:events.signal, passive:true});

  const view = {
    canvas,ctx,visible:true,dirty:true,parts:[],
    redraw() { view.dirty = true; engine.wake(); },
    step(dt) {
      const last = value.x;
      const moving = stepSpring(value,fraction(),{omega:30,zeta:1},dt);
      const pressing = stepSpring(press,Number(down),SPRINGS.press,dt);
      const speed = value.v*(width || 0)/unit;
      stretch += (clamp(speed*.00009,-.04,.04)-stretch)*Math.min(1,dt*18);
      return moving || last !== value.x || pressing || Math.abs(stretch) > .0001;
    },
    lens(refresh) {
      if (refresh) {
        width = host.clientWidth;
        height = host.clientHeight;
        const css = getComputedStyle(host);
        accent = css.getPropertyValue(zoom ? '--zoom-accent' : '--accent');
        track = css.getPropertyValue(zoom ? '--zoom-track' : '--line');
        surface = css.getPropertyValue(zoom ? '--zoom-surface' : '--surface');
        painted = null;
      }
      if (!width || !height) return null;
      const r = host.getBoundingClientRect();
      const shape = pressedLens(press.x,REST,LENS,1);
      const x = zoom ? width*value.x : (width-thumb)*value.x + thumb/2;
      // The fill follows the range value. The held lens leads it slightly,
      // so the rounded blue end is visible through the curved glass.
      const p = clamp(press.x), inset = shape.hx * unit * (1 - .44*p);
      const center = zoom ? clamp(x - PRESS_LEAD*unit*p,inset,width-inset) : x;
      if (zoom) {
        knob.center = center;
        knob.radius = (shape.hx + 8) * unit;
        knob.fraction = fraction();
      }
      const y = height/2;
      // CSS owns the full track. Move a small window with the thumb and
      // stop it at each end, leaving room for the spring's overshoot.
      const w = Math.min(width+2*padX,lensWidth), h = height+2*padY;
      const left = clamp(x-w/2,-padX,width+padX-w), fill = x-left;
      if (host.style.getPropertyValue('--fill') !== x+'px') host.style.setProperty('--fill',x+'px');
      return {
        left,top:-padY,width:w,height:h,
        cx:center-left-stretch*60*unit,cy:y+padY,unit,bodyX:0,
        hx:shape.hx*unit*(1+Math.abs(stretch)),hy:shape.hy*unit*(1-.45*Math.abs(stretch)),
        radius:shape.radius*unit,bevel:shape.bevel,edgeClear:0,
        color:[1,1,1],surface:[1,1,1],strength:1,
        shadow:shape.shadowOpacity,shadowOffset:shape.shadowOffset,shadowSoftness:shape.shadowSoftness,
        cursorLight:true,pointerLight:true,screenX:r.left+x,screenY:r.top+y,
        tune:{rim:shape.rim/sliderOptics.rimIntensity,inner:1-shape.frost,
          reflection:1-shape.frost,caustic:1-shape.frost},
        refraction:{
          front:false,
          paint(back, _front, kept) {
            // Only the two rounded ends change the texture as it travels.
            // Preserve that texture through press, release and pointer light.
            const start = Math.max(-10,-left), end = Math.min(w+10,width-left);
            if (kept && painted?.fill === fill && painted.start === start && painted.end === end) return false;
            painted = {fill,start,end};
            back.fillStyle = surface;
            back.fillRect(0,0,w,h);
            drawTrack(back,{x:start,y:padY+y,length:end-start,height:trackHeight,fillEnd:fill,track,accent});
          },
          refract:shape.refract,magnify:shape.mag,dispersion:shape.disp,
          blurCenter:shape.blurCenter,blurEdge:shape.blurEdge,frost:shape.frost,
        },
      };
    },
    drawn() { if (!host.hasAttribute('data-glass-ready')) host.dataset.glassReady = 'slider'; },
    lost() {
      events.abort();
      canvas.remove();
      delete host.dataset.glassReady;
      host.style.removeProperty('--fill');
    },
  };
  host.append(canvas);
  engine.add(view);
  return view;
}
