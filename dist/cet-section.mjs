import { esc, attr } from './ui.mjs';
import { bindPlayers, player, reader, loadReader } from './cet-reader.mjs';
import { mountListening, listeningEntry } from './cet-listening.mjs';
import { mountPractice } from './cet.mjs';

let catalogPromise;
async function catalog() {
  catalogPromise ??= fetch('./cet-content/catalog.json').then(res => {
    if (!res.ok) throw new Error();
    return res.json();
  }).catch(error => { catalogPromise = null; throw error; });
  return catalogPromise;
}

export function cetPage(query) {
  const level = query.get('level') === 'cet6' ? 'cet6' : 'cet4';
  const view = ['listening','practice','notes'].includes(query.get('view')) ? query.get('view') : 'papers';
  if (query.has('doc')) {
    return `<div class="cet-section cet-document" data-level="${level}" data-view="${view}" data-doc="${attr(query.get('doc'))}"><div class="cet-body"></div></div>`;
  }
  const href = (l,v) => '#/cet?level=' + l + '&view=' + v;
  const tabs = (items, current, link) => items.map(([id,name]) =>
    `<a class="btn ${id===current?'primary':''}" href="${link(id)}" ${id===current?'aria-current="page"':''}>${name}</a>`).join('');
  return `<div class="cet-section" data-level="${level}" data-view="${view}">
    <header class="cet-heading"><h1>英语四六级</h1>
    <nav class="flex cet-level" aria-label="考试级别">${tabs([['cet4','英语四级'],['cet6','英语六级']],level,l=>href(l,view))}</nav></header>
    <nav class="flex cet-views" aria-label="四六级学习内容">${tabs([['papers','历年真题'],['listening',level==='cet4'?'四级听力':'六级听力'],['practice','综合练习'],['notes','学习笔记']],view,v=>href(level,v))}</nav>
    <div class="cet-body"></div></div>`;
}

export async function mountCet(root) {
  if (!root) return;
  const {level,view} = root.dataset;
  const body = root.querySelector('.cet-body');
  if (view === 'practice' && !root.hasAttribute('data-doc')) { mountPractice(body, level); return; }
  body.textContent = '正在加载资料目录…';
  try {
    const entries = await catalog();
    if (!root.isConnected) return;
    if (root.hasAttribute('data-doc')) {
      const back = '#/cet?level=' + level + '&view=' + view;
      const item = entries.find(entry => entry.text === './cet-content/' + root.dataset.doc + '.json' && (!entry.level || entry.level === level));
      const returnLabel = {papers:'历年真题',notes:'学习笔记',practice:'综合练习',listening:'听力练习'}[view];
      body.innerHTML = `<a class="text-btn" href="${attr(back)}">← 返回${returnLabel}</a>`;
      if (!item) { body.insertAdjacentHTML('beforeend','<h1>未找到这份资料</h1>'); return; }
      const title = item.name === 'README.md' ? '学习方法与资料说明' : item.name.replace(/\.[^.]+$/, '');
      document.title = title + ' · 英语四六级';
      body.insertAdjacentHTML('beforeend',`<article class="card" data-document="${attr(item.text)}"><header>
        <p class="subtitle">${esc([item.level ? (level==='cet4'?'英语四级':'英语六级') : '', item.date, item.category].filter(Boolean).join(' · '))}</p>
        <h1>${esc(title)}</h1><a class="text-btn" href="${attr(item.source)}" target="_blank" rel="noopener">对照原件 ↗</a></header>
        <div class="cet-pages" aria-live="polite"></div></article>`);
      await loadReader(body.querySelector('article'));
      return;
    }
    if (view === 'listening') { mountListening(body, level, entries); return; }
    if (view === 'notes') {
      body.innerHTML = '<section class="card"><h2>写作与翻译笔记</h2>' +
        entries.filter(e=>e.category==='学习笔记' && (e.name==='README.md' || (level==='cet4' ? e.name.startsWith('四级') : !e.name.startsWith('四级')))).map(e=>reader(e.name==='README.md'?'学习方法与资料说明':e.name.replace(/\.md$/,''),e.text)).join('')+'</section>';
      return;
    }
    const files = entries.filter(e=>e.level===level);
    const dates = [...new Set(files.map(e=>e.date))].sort().reverse();
    const years = [...new Set(dates.map(d=>d.slice(0,4)))];
    body.innerHTML = `${listeningEntry(level)}<section class="card"><div class="section-head"><h2>历年真题</h2><label>年份 <select aria-label="真题年份"><option value="">全部</option>${years.map(y=>`<option>${esc(y)}</option>`).join('')}</select></label></div>
      <div class="cet-sessions">${dates.map(date=>`<details data-date="${attr(date)}"><summary>${esc(date.replace('.', ' 年 '))} 月 <small>${files.filter(e=>e.date===date).length} 份资料</small></summary><div class="cet-files"></div></details>`).join('')}</div></section>`;
    body.querySelector('select').onchange = event => {
      for (const el of body.querySelectorAll('[data-date]')) {
        el.hidden = !el.dataset.date.startsWith(event.target.value);
        if (el.hidden) el.querySelectorAll('audio').forEach(audio => audio.pause());
      }
    };
    for (const group of body.querySelectorAll('[data-date]')) {
      group.ontoggle = () => {
        const target = group.querySelector('.cet-files');
        if (!group.open) { target.querySelectorAll('audio').forEach(audio => audio.pause()); return; }
        if (target.childElementCount) return;
        const session = files.filter(e=>e.date===group.dataset.date);
        for (const category of ['真题PDF','听力音频','答案解析','真题Word']) {
          const rows = session.filter(e=>e.category===category);
          if (!rows.length) continue;
          const heading = {真题PDF:'试卷正文',真题Word:'Word 原卷',听力音频:'配套听力',答案解析:'答案与解析'}[category];
          target.insertAdjacentHTML('beforeend',`<h3>${esc(heading)}</h3>`+rows.map(e=>e.audio?
            `<div class="cet-track"><strong>${esc(e.name)}</strong>${player(e.name,e.audio)}</div>`:reader(e.name,e.text)).join(''));
        }
        bindPlayers(target);
      };
    }
  } catch {
    body.innerHTML = '<p role="alert">资料目录加载失败。</p><button class="btn">重试</button>';
    body.querySelector('button').onclick = () => mountCet(root);
  }
}
