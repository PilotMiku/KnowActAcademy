// CSS samples the real page. Only the known wallpaper and lighting are traced
// here, so no page text, snapshots or external assets are needed by the GPU.
const vertex = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position * vec2(.5, -.5) + .5;
  gl_Position = vec4(position, 0., 1.);
}`;

const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D sky;
uniform vec2 size;
uniform vec3 page; // left, top and page width in CSS pixels
uniform vec2 pointer;
uniform float dark;
uniform float tab;
uniform float selection;

void main() {
  // Signed distance to the line segment at the centre of a capsule.
  float r = size.y * .5;
  vec2 p = uv * size;
  vec2 v = p - vec2(clamp(p.x, r, size.x-r), r);
  float d = length(v);
  float depth = r-d;
  vec2 dir = v / max(.001, d);
  float slope = 1. - smoothstep(0., r*.88, depth);
  vec3 normal = normalize(vec3(dir * slope, 1.06-slope));
  vec3 ray = refract(vec3(0.,0.,-1.), normal, 1./1.48);
  vec2 offset = ray.xy * (r*.92 / max(.4,-ray.z));
  vec2 at = (page.xy + p + offset) / vec2(page.z,192.);
  vec2 spread = offset * .065 / vec2(page.z,192.);
  vec3 refraction = vec3(texture2D(sky,at+spread).r,
                         texture2D(sky,at).g, texture2D(sky,at-spread).b);
  float daylight = (1.-tab) * (1.-smoothstep(65.,165.,page.y));
  float fresnel = pow(1.-normal.z, 3.);
  vec2 delta = pointer-p;
  float proximity = 1.-smoothstep(0.,155.,length(delta));
  vec2 light = normalize(vec2(-.62,-.85)+proximity*.76*delta/max(1.,length(delta)));
  float incidence = dot(dir,light);
  float glint = pow(abs(incidence),5.) * (.52+.48*step(0.,incidence));
  float rim = exp(-abs(depth-1.65)*1.6);
  float focus = exp(-abs(depth-5.2)*.54);
  float gleam = rim*(.25+glint*.95) + focus*glint*.58 +
                fresnel*.22 + proximity*(.13+.62*slope);
  vec3 ice = mix(vec3(.91,.98,1.),vec3(.74,.87,1.),dark);
  vec3 tint = mix(vec3(.30,.64,1.),vec3(.60,.48,1.),uv.x);
  // Refract the blue reflection from the selected tab into the rim.
  float lens = tab*(1.-smoothstep(10.,size.x*.24,abs(p.x+offset.x-selection)));
  float band = .5+.5*cos(uv.x*17. + uv.y*2.5);
  tint = mix(tint,vec3(.12,.56,1.),lens);
  vec3 color = mix(tint,refraction,daylight);
  float alpha = slope*(.11+band*.13+daylight*.54+lens*.28);
  // A narrow, darker return inside the rim separates it from the bright face.
  float shade = exp(-abs(depth-3.4)*.86) * (.14+.12*(1.-glint));
  color = mix(color*alpha, vec3(.045,.11,.25), shade);
  alpha += (1.-alpha)*shade;
  float shine = clamp(gleam*(1.-.25*dark),0.,.94);
  color = mix(color,ice,shine);
  alpha += (1.-alpha)*shine;
  gl_FragColor = vec4(color,alpha)*smoothstep(0.,1.,depth);
}`;

// The four elliptical bands use the same coordinates and theme colours as
// theme.css. A single small texture covers all viewport widths.
function wallpaper() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  const style = getComputedStyle(document.body);
  const token = key => style.getPropertyValue('--' + key).trim();
  const wash = ctx.createLinearGradient(0,0,512,0);
  wash.addColorStop(0,token('ambient-blue'));
  wash.addColorStop(.48,token('bg'));
  wash.addColorStop(1,token('ambient-violet'));
  ctx.fillStyle = wash;
  ctx.fillRect(0,0,512,192);
  for (const [x,y,w,h,name,start,peak,end] of [
    [.05,-100,.48,200,'sky-arc',.58,.82,1.02],
    [.05,-100,.48,200,'sky-sheen',.67,.82,.84],
    [.95,-114,.46,214,'sky-orchid',.64,.85,1.12],
    [.95,-114,.46,214,'sky-sheen',.67,.84,.87],
  ]) {
    ctx.save();
    ctx.translate(x*512,y);
    ctx.scale(w*512,h);
    const gradient = ctx.createRadialGradient(0,0,start,0,0,end);
    gradient.addColorStop(0,'transparent');
    gradient.addColorStop((peak-start)/(end-start),token(name));
    gradient.addColorStop(1,'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(-2,-2,4,4);
    ctx.restore();
  }
  return canvas;
}

function pipeline(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const position = gl.getAttribLocation(program,'position');
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  for (const edge of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D,edge,gl.CLAMP_TO_EDGE);
  const uniform = name => gl.getUniformLocation(program,name);
  const size = uniform('size'), page = uniform('page'), pointer = uniform('pointer');
  const dark = uniform('dark'), tab = uniform('tab'), selection = uniform('selection');
  let texture, previous;
  return (rect, scene, x, y, focus) => {
    // Initial ResizeObserver and canvas insertion notifications may arrive
    // several frames late. Redraw only when an actual shader input changed.
    const inputs = [scene.sky, gl.drawingBufferWidth, gl.drawingBufferHeight,
      rect.width, rect.height, rect.left, rect.top + scrollY, document.documentElement.clientWidth, x, y, focus];
    if (previous && inputs.every((value, i) => Object.is(value, previous[i]))) return;
    previous = inputs;
    if (texture !== scene.sky) {
      texture = scene.sky;
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
      gl.uniform1f(dark,Number(scene.dark));
    }
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
    gl.uniform2f(size,rect.width,rect.height);
    gl.uniform3f(page,rect.left,rect.top+scrollY,document.documentElement.clientWidth);
    gl.uniform2f(pointer,x,y);
    gl.uniform1f(tab,Number(focus !== null));
    gl.uniform1f(selection,focus ?? 0);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}

// Keep at most one canvas per visible bar across route changes. Nothing draws
// while idle. A lost context leaves the CSS material fully operational.
export function installGlassRenderer(root) {
  const skip = matchMedia('(prefers-reduced-transparency:reduce), (forced-colors:active), (prefers-contrast:more)');
  if (!window.WebGLRenderingContext || !window.ResizeObserver || navigator.connection?.saveData) return () => {};
  const slots = [{selector:'.local-header'}, {selector:'.local-tabs',isTab:true}];
  let scene, frame;
  const schedule = () => { frame ??= requestAnimationFrame(paint); };
  const resize = new ResizeObserver(schedule);

  function setup(slot) {
    const canvas = document.createElement('canvas');
    canvas.className = 'glass-optics';
    canvas.setAttribute('aria-hidden','true');
    const gl = canvas.getContext('webgl',{ alpha:true, antialias:false, depth:false,
      stencil:false, premultipliedAlpha:true, powerPreference:'low-power' });
    if (!gl) return;
    slot.canvas = canvas;
    slot.draw = pipeline(gl);
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      slot.draw = null;
      canvas.remove();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      slot.draw = pipeline(gl);
      schedule();
    });
  }

  function paint() {
    frame = null;
    for (const slot of slots) {
      const el = slot.node;
      if (!el?.isConnected || skip.matches || document.documentElement.hasAttribute('data-light-effects') || !el.offsetWidth) {
        slot.canvas?.remove();
        continue;
      }
      if (slot.failed) continue;
      try {
        renderBar(slot,el);
      } catch (error) {
        slot.canvas?.remove();
        slot.failed = true;
        console.warn('导航已切换到 CSS 玻璃效果',error);
      }
    }
  }

  function renderBar(slot,el) {
    if (!slot.attempted) {
      slot.attempted = true;
      setup(slot);
    }
    if (!slot.draw) return;
    const dark = document.documentElement.dataset.theme === 'dark';
    if (!scene || scene.dark !== dark) scene = { dark, sky:wallpaper() };
    const { canvas } = slot;
    const rect = el.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio,2,Math.sqrt(220000/(rect.width*rect.height)));
    const w = Math.max(1, Math.floor(rect.width*scale)), h = Math.max(1,Math.floor(rect.height*scale));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    if (canvas.parentNode !== el) el.prepend(canvas);
    const motion = document.documentElement.dataset.motion !== 'reduced';
    const hover = motion && el.hasAttribute('data-glass-hover');
    const coord = axis => hover ? parseFloat(el.style.getPropertyValue('--glass-pointer-'+axis)) : -500;
    const selected = slot.isTab && ((motion && el.querySelector('.navigation-capsule')) || el.querySelector('a.active'));
    const focus = selected ? selected.getBoundingClientRect() : null;
    slot.draw(rect,scene,coord('x'),coord('y'),focus ? focus.left-rect.left+focus.width/2 : null);
    if (selected && selected.classList.contains('navigation-capsule') && selected.getAnimations().some(animation => animation.playState === 'running')) schedule();
  }
  const hover = new MutationObserver(schedule);
  new MutationObserver(schedule).observe(document.documentElement,{attributeFilter:['data-theme','data-motion']});
  skip.addEventListener('change',schedule);
  window.addEventListener('resize',schedule);
  let nearTop = true;
  window.addEventListener('scroll', () => {
    if (nearTop || scrollY < 180) schedule();
    nearTop = scrollY < 180;
  },{passive:true});
  return () => {
    hover.disconnect();
    for (const slot of slots) {
      const node = root.querySelector(slot.selector);
      if (slot.node !== node) {
        if (slot.node) resize.unobserve(slot.node);
        slot.node = node;
        if (node) resize.observe(node);
      }
      if (node) hover.observe(node,{attributeFilter:['style','data-glass-hover'],
        childList:!!slot.isTab, subtree:!!slot.isTab});
    }
    schedule();
  };
}
