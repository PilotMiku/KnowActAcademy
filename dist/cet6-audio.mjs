import { player, bindPlayers } from './cet-reader.mjs';

// Recording order follows the publisher. Paper numbers vary across collections.
const local = {
  '2024.06': [923,924], '2023.12': [919,920], '2023.03': [913],
  '2021.12': [901,900], '2014.12': [842,843],
};
// BV1Zu411x7k4, [part, cid]. Keep the stable segment ID when new parts appear.
const online = {
  '2026.12': [[2,44580014192]],
  '2026.06': [[4,44580014752],[3,44580014527]],
  '2025.06': [[8,44580077683],[7,44580015749]],
  '2021.06': [[25,44580146039],[24,44580145676]],
  '2020.12': [[27,44580146905],[26,44580146599]],
  '2020.09': [[28,44580147146]],
  '2019.12': [[30,44580209485],[29,44580209207]],
  '2019.06': [[32,44580210408],[31,44580209953]],
  '2018.12': [[34,44580211242],[33,44580210779]],
  '2018.06': [[36,44580212210],[35,44580211623]],
  '2017.12': [[38,44580274554],[37,44580212366]],
  '2017.06': [[40,44580275365],[39,44580274957]],
  '2016.12': [[42,44580276196],[41,44580275827]],
  '2016.06': [[44,44580276985],[43,44580276628]],
  '2015.12': [[47,44580278216],[45,44580277531],[46,44580277922]],
  '2015.06': [[50,44580340989],[48,44580339967],[49,44580340607]],
};

export function recordingCount(date) {
  return local[date]?.length || online[date]?.length || 0;
}

export function latestListening() {
  return `<section class="card cet-latest" data-recordings="2026.12">
    <div class="cet-latest-head"><div><small>最新真题 · 在线字幕</small><h2>2026 年 12 月 · 六级听力</h2></div>
    <button class="btn primary" data-cid="${online['2026.12'][0][1]}">▶ 第一套 · 27:02</button></div>
    <div class="cet6-stream"></div></section>`;
}

export function recordingPanel(date) {
  if (!recordingCount(date)) return '';
  const label = i => date + ' 六级 · 录音 ' + (i + 1);
  const tracks = local[date]?.map((id, i) => {
    const stem = date.replace('.', '') + (local[date].length > 1 ? '-' + (i+1) : '');
    return `<div><strong>${label(i)}</strong> · <a target="_blank" rel="noopener noreferrer" href="https://www.eduaah.com/2026/10/${id}/">来源 ↗</a>
      ${player(label(i), './cet-papers/cet6/' + stem + '.m4a')}</div>`;
  }).join('') ?? '';
  const buttons = online[date]?.map(([,cid],i) =>
    `<button type="button" class="btn" data-cid="${cid}">▶ ${date === '2026.12' ? '第一套听力 · 27:02' : '字幕听力 ' + (i+1)}</button>`).join('') ?? '';
  return `<section class="cet6-audio" data-recordings="${date}">
    <p>录音按来源排序，请按内容核对卷别。${buttons ? '点击后在本站加载哔哩哔哩播放器，需联网。' : ''}</p>
    ${tracks}${buttons ? `<div class="flex">${buttons}</div><div class="cet6-stream"></div>` : ''}
    ${date === '2026.12' ? '<p>第二套暂未核实到公开录音。可选择自己的音频在此播放，文件仅在本页使用。</p><label>本地录音 <input type="file" accept="audio/*"></label><div class="cet6-file"></div>' : ''}
  </section>`;
}

export function recordingArchive() {
  const dates = [...Object.keys(local), ...Object.keys(online)].sort().reverse();
  return `<section class="card"><h2>补充听力</h2>${dates.map(date =>
    `<details class="cet6-archive"><summary>${date} · ${recordingCount(date)} 段${online[date] ? '字幕听力' : '录音'}</summary>${recordingPanel(date)}</details>`).join('')}</section>`;
}

export function bindRecordings(root) {
  function stopStreams() {
    root.ownerDocument.querySelectorAll('.cet6-stream').forEach(host => host.replaceChildren());
  }
  for (const panel of root.querySelectorAll('[data-recordings]')) {
    if (panel.dataset.bound) continue;
    panel.dataset.bound = 'true';
    const date = panel.dataset.recordings;
    panel.onclick = event => {
      const button = event.target.closest('[data-cid]');
      if (!button) return;
      const [part, cid] = online[date].find(([,id]) => id === Number(button.dataset.cid));
      stopStreams();
      document.querySelector('.cet-mini [data-mini-close]')?.click();
      document.querySelectorAll('.cet-player audio').forEach(audio => audio.pause());
      const host = panel.querySelector('.cet6-stream');
      host.innerHTML = `<iframe title="${date} 六级字幕听力" allowfullscreen allow="autoplay; fullscreen"
        src="https://player.bilibili.com/player.html?bvid=BV1Zu411x7k4&amp;cid=${cid}&amp;page=${part}&amp;p=${part}&amp;autoplay=1&amp;muted=0&amp;danmaku=0"></iframe>
        <button type="button" class="text-btn">关闭播放器</button>`;
      host.querySelector('button').onclick = stopStreams;
    };
    const file = panel.querySelector('[type=file]');
    if (file) file.onchange = () => {
      const chosen = file.files[0];
      if (!chosen) return;
      const box = panel.querySelector('.cet6-file');
      const previous = box.querySelector('audio');
      if (previous) { document.querySelector('.cet-mini [data-mini-close]')?.click(); previous.pause(); URL.revokeObjectURL(previous.src); }
      box.innerHTML = player(chosen.name, URL.createObjectURL(chosen));
      box.querySelector('a').remove();
      bindPlayers(box);
    };
    const parent = panel.closest('details');
    parent?.addEventListener('toggle', () => {
      if (!parent.open) {
        panel.querySelector('.cet6-stream')?.replaceChildren();
        panel.querySelectorAll('audio').forEach(audio => audio.pause());
      }
    });
  }
}
