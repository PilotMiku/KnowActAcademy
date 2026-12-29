import { stepSpring, SPRINGS, clamp } from './vendor/liquid-glass/engine.mjs';
import { drawTrack, pressedLens, sliderOptics } from './vendor/liquid-glass/materials.mjs';

// RangeSlider's two shapes and velocity stretch, rendered by the same engine
// as the page. The native input owns drag, keyboard steps and value changes.
const unit = 10 / 32;
const rest = {w:132, h:68}, held = {w:245, h:120};
const pad = 18;

export function createSlider(engine, host) {
  const input = host.querySelector('input');
  const canvas = document.createElement('canvas');
  canvas.className = 'glass-optics';
  canvas.setAttribute('aria-hidden','true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const fraction = () => input.valueAsNumber / 100;
  const value = {x:fraction(),v:0}, press = {x:0,v:0};
  let down = false, stretch = 0, width, height, accent, track, surface;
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
      const moving = stepSpring(value,fraction(),{omega:30,zeta:1},dt);
      const pressing = stepSpring(press,Number(down),SPRINGS.press,dt);
      const speed = value.v*(width || 0)/unit;
      stretch += (clamp(speed*.00009,-.04,.04)-stretch)*Math.min(1,dt*18);
      return moving || pressing || Math.abs(stretch) > .0001;
    },
    lens(refresh) {
      if (refresh) {
        width = host.clientWidth;
        height = host.clientHeight;
        const css = getComputedStyle(host);
        accent = css.getPropertyValue('--accent');
        track = css.getPropertyValue('--line');
        surface = css.getPropertyValue('--surface');
      }
      if (!width || !height) return null;
      const r = host.getBoundingClientRect();
      const shape = pressedLens(press.x,rest,held,1);
      const x = (width-41)*value.x + 20.5;
      const y = height/2;
      if (host.style.getPropertyValue('--fill') !== x+'px') host.style.setProperty('--fill',x+'px');
      return {
        left:-pad,top:-pad,width:width+2*pad,height:height+2*pad,
        cx:x+pad-stretch*60*unit,cy:y+pad,unit,bodyX:0,
        hx:shape.hx*unit*(1+Math.abs(stretch)),hy:shape.hy*unit*(1-.45*Math.abs(stretch)),
        radius:shape.radius*unit,bevel:shape.bevel,edgeClear:0,
        color:[1,1,1],surface:[1,1,1],strength:1,
        shadow:shape.shadowOpacity,shadowOffset:shape.shadowOffset,shadowSoftness:shape.shadowSoftness,
        cursorLight:true,pointerLight:true,screenX:r.left+x,screenY:r.top+y,
        tune:{rim:shape.rim/sliderOptics.rimIntensity,inner:1-shape.frost,
          reflection:1-shape.frost,caustic:1-shape.frost},
        refraction:{
          paint(back) {
            back.fillStyle = surface;
            back.fillRect(0,0,width+2*pad,height+2*pad);
            drawTrack(back,{x:pad,y:pad+y,length:width,height:10,fillEnd:pad+x,track,accent});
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
