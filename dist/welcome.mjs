import { brandIcon, dropAction } from "./ui.mjs";
import { needsWelcome, rememberWelcome } from './preferences.mjs';
import { mountFlight } from "./paper-flight.mjs";
import { welcomeNavigation } from "./study-navigation.mjs";
import { afterPaint, motionEnabled } from "./interface-motion.mjs";

// Fixed seeds keep the sky stable when the page redraws; each star has its own rhythm.
function starfield() {
  let seed = 731;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: 62 }, (_, index) => {
    const x = random() * 96 + 2;
    const y = random() * 94 + 3;
    const size = Math.round(random() * 2 + 2);
    const duration = random() * 8 + 10;
    const delay = (-random() * duration).toFixed(2);
    // Fade stars near the quote without masking an entire animated layer.
    const distance = Math.hypot((x - 50) / 33, (y - 49) / 30);
    const strength = Math.min(1, Math.max(.18, (distance - .4) / .6)).toFixed(2);
    return `<i class="welcome-star${index % 9 === 0 && x < 78 ? " welcome-star--crystal" : ""}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;--size:${size}px;--star-strength:${strength};--twinkle:${duration.toFixed(2)}s;--delay:${delay}s"></i>`;
  }).join("");
}

function constellation(name, path, points, index) {
  return `<svg class="welcome-constellation welcome-constellation--${name}" viewBox="0 0 160 120" style="--pulse:${10 + index * 1.7}s;--delay:${-index * 2.3}s" focusable="false">
    <path class="welcome-constellation-line" d="${path}"/>
    ${points.map(([x, y], i) => `<circle class="welcome-constellation-halo" cx="${x}" cy="${y}" r="${i % 3 === 0 ? 6 : 4.5}"/><circle class="welcome-constellation-node" cx="${x}" cy="${y}" r="${i % 3 === 0 ? 2.6 : 1.8}"/>`).join("")}
  </svg>`;
}

function orbit(rx, ry, angle, duration, index) {
  const path = `M ${600 + rx} 600 A ${rx} ${ry} 0 1 1 ${600 - rx} 600 A ${rx} ${ry} 0 1 1 ${600 + rx} 600`;
  return `<g transform="rotate(${angle} 600 600)" style="--pulse:${11 + index * 3}s;--delay:${-index * 4}s">
    <ellipse class="welcome-orbit-track" cx="600" cy="600" rx="${rx}" ry="${ry}"/>
    <path class="welcome-orbit-arc" d="${path}" pathLength="100"/>
    ${[0, 1].map((dot) => `<g class="welcome-orbit-traveler" style="offset-path:path('${path}');--travel:${duration + dot * 9}s;--travel-delay:${-duration * (.18 + dot * .48)}s">
      <path class="orbit-tail" d="M-82 0 Q-34 -2 0 -2 V2 Q-34 2 -82 0" fill="url(#orbit-light)"/>
      <circle class="welcome-orbit-halo" r="${dot ? 9 : 13}"/>
      <circle class="welcome-orbit-point" r="${dot ? 2 : 3}"/>
    </g>`).join("")}
  </g>`;
}

// Each sheet has a different crest and a fan of fine lines along its fold.
function lightSheet(index, start, left, right, end) {
  const curve = t => `M0 ${start + 145*t} C400 ${left - 200*t} 900 ${right + 240*t} 1440 ${end + 110*t}`;
  return `<svg class="welcome-sheet" viewBox="0 0 1440 480" preserveAspectRatio="none" focusable="false">
    <defs>
      <linearGradient id="sheet-${index}" x2="1" y2=".25">
        <stop stop-color="#17caff"/><stop offset=".46" stop-color="#417aff"/><stop offset="1" stop-color="#a16aff"/>
      </linearGradient>
    </defs>
    <path fill="url(#sheet-${index})" fill-opacity=".19" d="${curve(0)} V480 H0Z"/>
    <g fill="none" stroke="currentColor">
      <path stroke-width="2" d="${curve(0)}"/>
      <path opacity=".48" d="${Array.from({length:14}, (_, i) => curve((i+1)/14)).join(' ')}"/>
    </g>
  </svg>`;
}

// Paint distant stars once. Only the nearer lights need individual animations.
export function drawGalaxy(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const width = canvas.width = innerWidth < 650 ? 800 : 1800;
  const height = canvas.height = 1200;
  let seed = 1861;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const spread = () => rand() + rand() + rand() - 1.5;
  const band = x => .77 - .67*x - .08*Math.sin(x*6);
  // Overlap translucent clouds along the same curve as the dense star field.
  for (let i = 0; i < 320; i++) {
    const x = rand();
    const px = x * width, py = (band(x) + spread()*.08) * height;
    const size = 18 + rand()*105;
    const cloud = ctx.createRadialGradient(px, py, 0, px, py, size);
    cloud.addColorStop(0, i % 3 ? "#bddeff1c" : "#fff7ff35");
    cloud.addColorStop(1, "#bddeff00");
    ctx.fillStyle = cloud;
    ctx.fillRect(px-size, py-size, size*2, size*2);
  }
  const crystals = [];
  for (let i = 0; i < width * 4; i++) {
    const x = rand();
    const y = i % 4 ? band(x) + spread() * (.06 + rand()*.2) : rand();
    const px = x*width, py = y*height;
    const radius = .45 + rand()**6 * 1.35;
    ctx.globalAlpha = .3 + rand()*.7;
    ctx.fillStyle = i % 3 ? "#ffffff" : "#75ceff";
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI*2);
    ctx.fill();
    if (i % 139 === 0) {
      if (y < .04 || y > .96 || (x > .7 && y > .2 && y < .4)) continue;
      const gap = x > .6 ? 175 : 110;
      if (crystals.some(([a,b]) => Math.hypot(a-px,b-py) < gap)) continue;
      crystals.push([px,py]);
      const glow = ctx.createRadialGradient(px, py, 0, px, py, 23);
      glow.addColorStop(0, "#ffffff");
      glow.addColorStop(.18, "#c2efff88");
      glow.addColorStop(1, "#73aaff00");
      ctx.fillStyle = glow;
      ctx.fillRect(px-23, py-23, 46, 46);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rand() * .65 - .32);
      ctx.scale(.72 + rand()*.5, 1);
      ctx.globalAlpha = .95;
      const facets = [[0,-12],[3,-3],[10,0],[3,3],[0,12],[-3,3],[-10,0],[-3,-3]];
      facets.forEach(([x,y], j) => {
        ctx.fillStyle = ["#fff","#90e8ff","#638fff","#eeffff","#80cbff","#fff","#c2abff","#699dff"][j];
        ctx.beginPath();
        ctx.moveTo(0,0);
        ctx.lineTo(x,y);
        ctx.lineTo(...facets[(j+1)%8]);
        ctx.fill();
      });
      ctx.restore();
    }
  }
}

function welcomeSky() {
  return `<div class="welcome-sky" aria-hidden="true">
    <div class="welcome-nebula welcome-nebula--blue"></div><div class="welcome-nebula welcome-nebula--violet"></div>
    <canvas class="welcome-galaxy"></canvas>
    <div class="star-passage">${Array.from({length:18}, (_, i) =>
      `<i style="--angle:${i*20+8}deg;--period:${9+i%5}s;--phase:-${(i*7.3%9).toFixed(1)}s"></i>`).join("")}</div>
    <div class="welcome-meteors"><i></i><i></i><i></i></div>
    <div class="welcome-sheets">
      ${lightSheet(1, 26, 400, 130, 185)}
      ${lightSheet(2, 180, 90, 410, 15)}
      ${lightSheet(3, 105, 165, 445, 98)}
    </div>
    <div class="welcome-starfield">${starfield()}</div>
    <svg class="welcome-orbits" viewBox="0 0 1200 1200" focusable="false">
      <defs><linearGradient id="orbit-light"><stop stop-color="currentColor" stop-opacity="0"/><stop offset="1" stop-color="currentColor"/></linearGradient></defs>
      ${orbit(540, 325, -28, 48, 0)}${orbit(485, 410, 32, 63, 1)}${orbit(405, 480, -12, 78, 2)}
    </svg>
    <div class="welcome-constellations">
      ${constellation("sum", "M 116 23 L 43 23 L 78 59 L 40 99 L 117 99", [[116,23],[79,23],[43,23],[61,42],[78,59],[59,79],[40,99],[79,99],[117,99]], 0)}
      ${constellation("infinity", "M 80 60 C 64 35 46 29 31 42 C 8 64 35 98 59 77 L 101 43 C 126 22 152 57 129 78 C 113 92 96 85 80 60 Z", [[80,60],[57,36],[31,42],[26,72],[48,83],[102,42],[127,37],[138,61],[119,83]], 1)}
      ${constellation("pi", "M 25 30 L 136 30 M 56 30 L 54 65 L 45 99 M 109 30 L 106 75 Q 105 97 128 92", [[25,30],[56,30],[82,30],[109,30],[136,30],[54,65],[45,99],[106,75],[110,91],[128,92]], 2)}
      ${constellation("root", "M 20 63 L 39 53 L 59 93 L 83 25 L 143 25", [[20,63],[39,53],[49,73],[59,93],[71,59],[83,25],[113,25],[143,25]], 3)}
      ${constellation("delta", "M 80 20 L 28 101 L 132 101 Z", [[80,20],[54,60],[28,101],[80,101],[132,101],[106,60]], 4)}
    </div>
  </div>`;
}

export function paperPlane() {
  // Keep the stationary trail separate so the browser can move the whole
  // aircraft without laying out the SVG paths on every animation frame.
  return `<svg class="plane-trail" aria-hidden="true" viewBox="72 0 96 80" focusable="false">
        <path class="plane-wake" d="M-12 50 C12 78 43 65 52 49 C65 25 35 25 41 45 S76 67 100 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.2" stroke-dasharray="2 5"/>
        </svg>
        <svg class="welcome-plane" aria-hidden="true" viewBox="72 0 96 80" focusable="false">
        <defs>
          <linearGradient id="paper-fold" x2=".7" y2="1">
            <stop stop-color="#d6fbff"/><stop offset=".56" stop-color="#69caff"/><stop offset="1" stop-color="#2675ed"/>
          </linearGradient>
          <linearGradient id="paper-wing" x2=".3" y2="1">
            <stop stop-color="#80eeff"/><stop offset=".5" stop-color="#328bff"/><stop offset="1" stop-color="#2840db"/>
          </linearGradient>
        </defs>
          <path fill="url(#paper-fold)" d="M72 25 Q71 24 74 23 L168 0 105 42Z"/>
          <path fill="#1547b7" d="M105 42 168 0 101 72Z"/>
          <path fill="#84d6ff" d="M101 72 115 47 138 54Z"/>
          <path fill="url(#paper-wing)" d="M115 47 168 0 145 78 Q144 80 142 78Z"/>
          <path fill="#efffff" d="M115 47 168 0 117 47 144 79Z"/>
        </svg>`;
}

export function welcomePage() {
  return `<div class="welcome-shell">
    ${welcomeSky()}
    <header class="welcome-header">
      <a class="welcome-brand" href="#/welcome" aria-label="知行学习起始页">${brandIcon(document.documentElement.dataset.theme)}<span>知行学习</span></a>
      <span class="welcome-caption">学习，从这里开始</span>
    </header>
    <main id="main" class="welcome-main" tabindex="-1">
      <div class="welcome-flight">
        <svg class="flight-track" aria-hidden="true"><path/></svg>
        <button type="button" class="plane-launch" aria-label="让纸飞机飞一圈" title="让纸飞机飞一圈">
        ${paperPlane()}
        </button>
      </div>
      <blockquote class="welcome-quote">
        <h1><span>行是知之始</span><span>知是行之成</span></h1>
        <footer><span aria-hidden="true">--</span><cite>陶行知</cite></footer>
      </blockquote>
      ${dropAction("开始学习", "#/", "welcome-enter")}
      <span class="sr-only" role="status"></span>
    </main>
    ${welcomeNavigation()}
  </div>`;
}

// Hold the initial route while the workspace loads. Later navigation within
// this document, including a session that spans midnight, stays uninterrupted.
export let dailyWelcome = false;
export function beginVisit(app) {
  dailyWelcome = location.hash !== '#/welcome' && needsWelcome();
  if (dailyWelcome || location.hash === '#/welcome') mountWelcome(app);
}
export function leaveWelcome() {
  dailyWelcome = false;
  // Resuming a deep link can keep the same hash and skip hashchange.
  cancelWelcomeExit();
}

export function mountWelcome(app) {
  if (!app.querySelector(".welcome-shell")) {
    app.innerHTML = welcomePage();
    rememberWelcome();
    drawGalaxy(app.querySelector(".welcome-galaxy"));
    mountFlight(app.querySelector(".welcome-flight"));
    warmStudyEntry(app.querySelector('.welcome-enter'));
  }
  document.title = "知行学习 · 行是知之始 知是行之成";
}

let activeExit = null;
let sweep;
const fullEffects = () => !document.documentElement.hasAttribute('data-light-effects') &&
  !matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active), (prefers-contrast: more)').matches;

// Keep the first tap independent of the optional WebGL modules.
function warmStudyEntry(entry, exit) {
  if (!entry || !document.startViewTransition || !motionEnabled() || !fullEffects()) return;
  import('./vendor/liquid-glass/glass-sweep.mjs').then(kit => {
    sweep = kit;
    if (!entry.isConnected || (exit && activeExit !== exit)) return;
    const stop = kit.warmSweep(entry, 'center');
    if (exit) exit.stopWarm = stop;
  }).catch(() => {}); // An older offline cache still has the CSS ring.
}
let latestProgress;
export function catalogProgress(progress) {
  latestProgress = progress;
  const status = activeExit?.status;
  if (!status?.classList.contains('welcome-progress')) return;
  const { loaded, total } = progress;
  const amount = total ? Math.min(100, Math.floor(100 * loaded / total)) + '%'
    : Math.ceil(loaded / 1024) + ' KB';
  const label = '正在加载题库 · ' + amount;
  if (status.textContent !== label) status.textContent = label;
}

export function cancelWelcomeExit() {
  const exit = activeExit;
  if (!exit) return;
  activeExit = null;
  exit.stopWarm?.();
  exit.wave?.remove();
  exit.entry.removeAttribute('aria-disabled');
  exit.label.textContent = exit.rest;
  exit.icon.innerHTML = exit.arrow;
  clearTimeout(exit.timer);
  exit.status.classList.remove('welcome-progress');
  exit.status.textContent = '';
  delete exit.shell.dataset.leaving;
}

// Match the Action Button's quick letters, spinner and drawn check. Keep
// the existing link, its glass canvas and the droplet spring throughout.
function showAction(exit, phase, distorted = false) {
  const { shell, entry, label, icon, status } = exit;
  const pending = phase === 'pending';
  shell.dataset.leaving = phase;
  const text = pending ? '正在准备' : '准备就绪';
  status.textContent = pending ? '正在准备学习空间' : text;
  label.replaceChildren(...Array.from(text, (char, i) => {
    const letter = document.createElement('i');
    letter.textContent = char;
    letter.style.animationDelay = i * 10 + 'ms';
    return letter;
  }));
  icon.innerHTML = pending
    ? '<path d="M21 12a9 9 0 1 1-6.22-8.56"/>'
    : '<path d="M4.5 12.75l6 6 9-13.5"/>';
  if (!pending && !distorted && motionEnabled() && fullEffects()) {
    // Keep the compositor-only ring when the WebGL sweep cannot play.
    const box = entry.getBoundingClientRect();
    const x = box.left + box.width/2, y = box.top + box.height/2;
    const reach = Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    const wave = exit.wave = document.createElement('i');
    wave.className = 'welcome-wave';
    wave.setAttribute('aria-hidden','true');
    wave.style.left = x+'px';
    wave.style.top = y+'px';
    wave.style.setProperty('--reach',String(reach / 120));
    document.body.append(wave);
  }
  const animations = [entry, exit.wave].filter(Boolean)
    .flatMap(el => el.getAnimations?.({subtree:true}) ?? []);
  return Promise.allSettled(animations.filter(a => a.effect.getTiming().iterations !== Infinity)
    .map(a => a.finished));
}

function startSweep(exit, work) {
  if (!sweep || !fullEffects()) return false;
  try {
    return sweep.sweepPage({
      ...sweep.sweepFrom(exit.entry, 'center'), work,
      colors:['#0b3fb8', '#0a6cff', '#5aa9ff', '#d6e9ff'],
      // Keep the inward pull and a narrow band of blur around the refracted
      // text. Fade the rim and particles within the 1.36s success animation.
      tune:{ wave:{
        travel:1.55, easeX1:.4, easeY1:.8, easeX2:.55,
        amplitude:25, blur:7, blurAhead:15, blurBehind:32,
        rimFade:1.28, hairlineLinger:.25, hairlineFade:1, particleLife:.9,
      } },
      change() {
        // Both sides still show the same page. Release the frozen copy so
        // WebKit keeps drawing the live check above the wave.
        document.activeViewTransition?.skipTransition();
        exit.wave = document.querySelector('body > [data-sweep-band]');
        if (activeExit !== exit || !exit.shell.isConnected) exit.wave?.remove();
      },
    });
  } catch {
    return false;
  }
}

export async function enterStudy(shell, prepare, navigate) {
  if (!shell || activeExit) return;
  const entry = shell.querySelector('.drop-action');
  const label = entry.querySelector('span'), icon = entry.querySelector('svg');
  const exit = { shell, entry, label, icon, rest:label.textContent, arrow:icon.innerHTML, status:shell.querySelector('[role=status]') };
  activeExit = exit;
  entry.setAttribute('aria-disabled','true');
  if (entry.matches('.welcome-enter')) {
    exit.timer = setTimeout(() => {
      exit.status.classList.add('welcome-progress');
      if (latestProgress) catalogProgress(latestProgress);
    }, 1400);
  } else {
    // Most dashboard visits don't start practice. Warm the sweep only on
    // activation so browsing other pages doesn't need extra WebGL contexts.
    warmStudyEntry(entry, exit);
  }
  const pending = showAction(exit, 'pending');
  const work = Promise.all([prepare(shell), pending]);
  let destination;
  try {
    [destination] = await work;
  } catch (error) {
    if (activeExit !== exit) return;
    cancelWelcomeExit();
    throw error;
  }
  clearTimeout(exit.timer);
  if (activeExit !== exit) return;
  exit.status.classList.remove('welcome-progress');
  // A failed catalog load has its own recovery screen. Never announce success for it.
  if (destination && motionEnabled()) {
    await showAction(exit, 'success', startSweep(exit, work));
    // Animation.finished resolves before the browser presents the final frame.
    await afterPaint();
    // Never let a slow GPU delay entry or leave a wave on the dashboard.
    exit.wave?.remove();
  }
  if (activeExit === exit) {
    if (shell.isConnected) await navigate(destination);
    else cancelWelcomeExit();
  }
}
