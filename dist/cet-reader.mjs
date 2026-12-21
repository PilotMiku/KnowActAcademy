import { waveform, watchPlayback } from './cet-playback.mjs';
import { esc, attr } from './ui.mjs';
import { formatCetPage } from './cet-format.mjs';
import { skeleton, toast } from './feedback.mjs';

export function documentTitle(entry) {
  if (entry.name === 'README.md') return '学习方法与资料说明';
  const stem = entry.name.replace(/\.[^.]+$/, '').replace(/【[^】]+】/g, '').trim();
  const numbered = stem.match(/^cet[46]_(\d{4})_(\d{2})_([1-3](?:-[1-3])?)(_ans)?$/i);
  if (!numbered) return stem;
  const [, year, month, set, analysis] = numbered;
  return `${year} 年 ${Number(month)} 月 · 第 ${set.replace('-', '、')} 套${analysis ? '解析' : '试卷'}`;
}

export function reader(title, path, practice = false) {
  const query = new URLSearchParams(location.hash.split('?')[1]);
  query.set('doc', path.split('/').pop().replace(/\.json$/, ''));
  return `<a class="cet-document-link" href="#/cet?${attr(query.toString())}" ${practice?'target="_blank" rel="noopener"':''}>${esc(title)}</a>`;
}

export function renderPages(details, pages, options = {}) {
  const body = details.querySelector('.cet-pages');
  const fragment = document.createDocumentFragment();
  for (const [i, page] of pages.entries()) {
    const section = document.createElement('section');
    section.className = 'cet-page';
    const heading = document.createElement('p');
    heading.className = 'cet-page-label';
    heading.textContent = pages.length > 1 ? `第 ${i + 1} 页` : '正文';
    if (page.method === 'ocr') heading.textContent += ' · OCR 转写';
    const paragraph = document.createElement('div');
    paragraph.className = 'cet-prose';
    paragraph.innerHTML = page.text
      ? formatCetPage(page.text, { first: i === 0, ...options })
      : '<p class="cet-empty">此页无可显示的文字。</p>';
    section.append(heading, paragraph);
    fragment.append(section);
  }
  body.replaceChildren(fragment);
  body.dataset.ready = 'true';
}

export async function loadReader(details) {
  const body = details.querySelector('.cet-pages');
  if (body.dataset.loading || body.dataset.ready) return;
  body.dataset.loading = 'true';
  body.innerHTML = skeleton(5);
  try {
    const response = await fetch(details.dataset.document);
    if (!response.ok) throw new Error();
    const pages = await response.json();
    details._cetPages = pages;
    renderPages(details, pages);
  } catch {
    body.innerHTML = '<p>正文加载失败。</p><button class="btn">重新加载</button>';
    toast('真题正文加载失败，请重试。', 'danger');
    body.querySelector('button').onclick = () => loadReader(details);
  } finally { delete body.dataset.loading; }
}

export function player(label, path) {
  return `<div class="cet-player"><audio aria-label="${attr(label)}" preload="none" src="${attr(path)}"></audio>
    <button type="button" class="btn primary cet-play" aria-label="播放：${attr(label)}"><span class="cet-play-icon" aria-hidden="true"></span><span>播放</span></button>
    <div class="cet-timeline"><input type="range" aria-label="播放进度" min="0" max="0" value="0" step="0.1" disabled>
    <small class="cet-time">0:00 / --:--</small></div>
    <label>倍速 <select aria-label="播放倍速">${[0.5,0.75,1,1.25,1.5,1.75,2].map(rate => `<option value="${rate}" ${rate===1?'selected':''}>${rate}×</option>`).join('')}</select></label>
    <a class="text-btn" href="${attr(path)}" download="${attr(label)}">下载录音</a>
    <span class="cet-media-error" role="status"></span></div>`;
}

function time(seconds) {
  return Number.isFinite(seconds) ? Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0') : '--:--';
}

export function bindPlayers(root) {
  for (const box of root.querySelectorAll('.cet-player')) {
    const audio = box.querySelector('audio'), play = box.querySelector('button');
    const slider = box.querySelector('input'), speed = box.querySelector('select');
    const status = box.querySelector('[role=status]');
    waveform(box);
    const preview = document.createElement('span');
    preview.className = 'cet-preview';
    preview.hidden = true;
    preview.setAttribute('aria-hidden','true');
    slider.after(preview);
    slider.onpointermove = event => {
      if (slider.disabled) return;
      const rect = slider.getBoundingClientRect();
      const x = Math.max(0, Math.min(event.clientX - rect.left, rect.width));
      preview.hidden = false;
      preview.style.left = Math.max(24,Math.min(x,rect.width-24))+'px';
      preview.textContent = time(x / rect.width * audio.duration);
    };
    slider.onpointerleave = slider.onpointercancel = slider.onpointerup = () => { preview.hidden = true; };
    const refresh = () => {
      slider.disabled = !Number.isFinite(audio.duration) || !audio.duration;
      slider.max = slider.disabled ? 0 : audio.duration;
      slider.value = audio.currentTime;
      box.style.setProperty('--played', (slider.disabled ? 0 : 100 * audio.currentTime/audio.duration) + '%');
      slider.setAttribute('aria-valuetext', time(audio.currentTime));
      box.querySelector('.cet-time').textContent = time(audio.currentTime) + ' / ' + time(audio.duration);
    };
    function showState() {
      const action = audio.paused ? '播放' : '暂停';
      play.classList.toggle('playing',!audio.paused);
      play.lastElementChild.textContent = action;
      play.setAttribute('aria-label', action + '：' + audio.getAttribute('aria-label'));
    }
    play.onclick = async () => {
      if (!audio.paused) { audio.pause(); return; }
      try {
        status.textContent = '';
        if (audio.error) audio.load();
        await audio.play();
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = '录音未能播放，请重试。';
      }
    };
    audio.onplay = () => {
      document.querySelectorAll('.cet6-stream iframe').forEach(frame => frame.parentElement.replaceChildren());
      for (const other of document.querySelectorAll('.cet-player audio')) if (other !== audio) other.pause();
      showState();
    };
    audio.onpause = audio.onended = showState;
    audio.ondurationchange = audio.ontimeupdate = refresh;
    watchPlayback(box);
    speed.onchange = () => {
      audio.defaultPlaybackRate = Number(speed.value);
      audio.playbackRate = audio.defaultPlaybackRate;
    };
    slider.oninput = () => { audio.currentTime = Number(slider.value); refresh(); };
  }
}
