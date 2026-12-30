import { motionEnabled } from './interface-motion.mjs';

let peaks;
export async function waveform(box) {
  const audio = box.querySelector('audio');
  const src = audio.getAttribute('src');
  if (!src.startsWith('./')) return;
  peaks ??= fetch('./data/cet-waveforms.json').then(response => response.json()).catch(() => ({}));
  const samples = (await peaks)[src];
  if (!samples || !box.isConnected) return;
  const lines = samples.map((value,i) => `M${i*4+2} ${16-value/2}v${value}`).join('');
  const timeline = box.querySelector('.cet-timeline');
  timeline.insertAdjacentHTML('afterbegin', `<svg class="cet-wave" viewBox="0 0 384 32" preserveAspectRatio="none" aria-hidden="true">
    <path d="${lines}"/><path d="${lines}"/></svg>`);
  timeline.classList.add('has-wave');
}

// One compact remote for the original audio element. No second media request.
export function watchPlayback(box) {
  const section = box.closest('.cet-section');
  if (!section || box.closest('.cet-exam-layout')) return;
  const audio = box.querySelector('audio');
  const play = box.querySelector('.cet-play');
  let mini;
  const observer = new IntersectionObserver(([entry]) => {
    if (!box.isConnected) { observer.disconnect(); return; }
    if (!mini) return;
    mini.hidden = entry.isIntersecting || !box.getClientRects().length;
  }, {rootMargin:'-70px 0px -75px 0px'});
  function update() {
    if (!mini?.isConnected) return;
    const control = mini.querySelector('[data-mini-play]');
    const label = audio.paused ? '播放' : '暂停';
    if (control.textContent !== label) control.textContent = label;
    const time = mini.querySelector('small');
    const value = box.querySelector('.cet-time').textContent;
    if (time.textContent !== value) time.textContent = value;
  }
  function close() {
    observer.disconnect();
    mini?.remove();
    mini = null;
  }
  audio.addEventListener('play', () => {
    if (mini?.isConnected) { update(); return; }
    section.querySelector('.cet-mini [data-mini-close]')?.click();
    mini = document.createElement('aside');
    mini.hidden = true;
    mini.className = 'cet-mini';
    mini.setAttribute('aria-label','听力播放控制');
    mini.innerHTML = `<button type="button" data-source aria-label="回到播放器"><b></b><small></small></button>
      <button type="button" aria-label="回听十秒" data-mini-back>−10s</button>
      <button type="button" data-mini-play>暂停</button>
      <button type="button" aria-label="关闭迷你播放器并暂停" data-mini-close>×</button>`;
    mini.querySelector('b').textContent = audio.getAttribute('aria-label');
    mini.querySelector('[data-mini-play]').onclick = () => play.click();
    mini.querySelector('[data-mini-back]').onclick = () => { if (audio.readyState) audio.currentTime = Math.max(0,audio.currentTime-10); };
    mini.querySelector('[data-mini-close]').onclick = () => { audio.pause(); close(); };
    mini.querySelector('[data-source]').onclick = () => {
      box.scrollIntoView({block:'center',behavior:motionEnabled()?'smooth':'instant'});
      play.focus({preventScroll:true});
    };
    section.append(mini);
    observer.observe(box);
    update();
  });
  audio.addEventListener('timeupdate',update);
  audio.addEventListener('pause',update);
  audio.addEventListener('ended',close);
  audio.addEventListener('error',close);
  box.closest('details')?.addEventListener('toggle',event => { if (!event.target.open) close(); });
}
