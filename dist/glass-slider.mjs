import { stepSpring, SPRINGS, clamp } from './vendor/liquid-glass/engine.mjs';
import { drawTrack, pressedLens, sliderOptics } from './vendor/liquid-glass/materials.mjs';

// RangeSlider's two shapes and velocity stretch, rendered by the same engine
// as the page. The native input owns drag, keyboard steps and value changes.
const unit = 10 / 32;
const rest = {w:132, h:68}, held = {w:245, h:120};
const thumb = 41; // Native thumb width in navigation-glass.css.
const padX = 22, padY = 18, lensWidth = 128;

export function createSlider(engine, host) {
  const input = host.querySelector('input');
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
  function setPressed(active) {
    if (active === down) return;
    down = active;
    engine.wake();
  }
  input.addEventListener('input',engine.wake,{signal:events.signal});
  input.addEventListener('pointerdown',e => {
    if (e.isPrimary && e.button === 0) setPressed(true);
  },{signal:events.signal, passive:true});
  for (const type of ['pointerup','pointercancel','blur'])
    window.addEventListener(type,() => setPressed(false),{signal:events.signal, passive:true});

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
        accent = css.getPropertyValue('--accent');
        track = css.getPropertyValue('--line');
        surface = css.getPropertyValue('--surface');
        painted = null;
      }
      if (!width || !height) return null;
      const r = host.getBoundingClientRect();
      const shape = pressedLens(press.x,rest,held,1);
      const x = (width-thumb)*value.x + thumb/2;
      const y = height/2;
      // CSS owns the full track. Move a small window with the thumb and
      // stop it at each end, leaving room for the spring's overshoot.
      const w = Math.min(width+2*padX,lensWidth), h = height+2*padY;
      const left = clamp(x-w/2,-padX,width+padX-w), fill = x-left;
      if (host.style.getPropertyValue('--fill') !== x+'px') host.style.setProperty('--fill',x+'px');
      return {
        left,top:-padY,width:w,height:h,
        cx:fill-stretch*60*unit,cy:y+padY,unit,bodyX:0,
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
            drawTrack(back,{x:start,y:padY+y,length:end-start,height:10,fillEnd:fill,track,accent});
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
