import { skeleton, toast } from './feedback.mjs';
import { recordingCount, latestListening, bindRecordings } from './cet6-audio.mjs';
import { esc, attr } from './ui.mjs';
import { documentTitle, reader, loadReader } from './cet-reader.mjs';
import { mountPaperSet, paperSessions } from './cet-paper-list.mjs';
import { mountListening, listeningEntry, loadListeningSets } from './cet-listening.mjs';
import { mountCetNotes } from './cet-notes.mjs';
import { mountPractice } from './cet.mjs';
import { examToolbar, mountExamMode } from './cet-exam-mode.mjs';

let catalogPromise;
const paperFilter = {year:'', text:''};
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
    return `<div class="cet-section cet-document" data-level="${level}" data-view="${view}" data-doc="${attr(query.get('doc'))}" data-topic="${attr(query.get('topic') || '')}"><div class="cet-body"></div></div>`;
  }
  const href = (l,v) => '#/cet?level=' + l + '&view=' + v;
  const tabs = (items, current, link, prefix = '') => items.map(([id, name]) =>
    `<a class="btn ${id===current?'primary':''}" href="${link(id)}" ${id===current?'aria-current="page"':''}
      ${prefix ? `aria-label="${prefix}${name}"` : ''}>${prefix ? `<span><span class="cet-language">${prefix}</span>${name}</span>` : name}</a>`).join('');
  return `<div class="cet-section" data-level="${level}" data-view="${view}">
    <div class="cet-controls">
      <header class="cet-heading"><h1>英语四六级</h1>
        <nav class="flex cet-level" aria-label="考试级别">${tabs([['cet4','四级'],['cet6','六级']],level,l=>href(l,view),'英语')}</nav>
      </header>
      <nav class="flex cet-views" aria-label="四六级学习内容">${tabs([['papers','历年真题'],['listening',level==='cet4'?'四级听力':'六级听力'],['practice','综合练习'],['notes','学习积累']],view,v=>href(level,v))}</nav>
    </div>
    <div class="cet-body"></div></div>`;
}

// Keep both sets of links and their live glass lenses in place. Only the
// listening label, destinations and selected options depend on the route.
export function switchCetTabs(root, query) {
  const template = document.createElement('template');
  template.innerHTML = cetPage(query);
  const fresh = template.content.firstElementChild;
  const links = root.querySelectorAll('.cet-controls a');
  fresh.querySelectorAll('.cet-controls a').forEach((next, i) => {
    const link = links[i];
    link.href = next.hash;
    link.classList.toggle('primary', next.hasAttribute('aria-current'));
    if (next.hasAttribute('aria-current')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
    if (link.textContent !== next.textContent) link.firstChild.replaceWith(next.firstChild);
  });
  Object.assign(root.dataset, fresh.dataset);
  // A short loading placeholder must not clamp a scrolled viewport.
  root.style.minHeight = scrollY ? Math.max(0, innerHeight - root.getBoundingClientRect().top) + 'px' : '';
  root.querySelector('.cet-body').replaceWith(fresh.querySelector('.cet-body'));
}

export async function mountCet(root) {
  if (!root) return;
  const {level,view,doc,topic} = root.dataset;
  const body = root.querySelector('.cet-body');
  if (view === 'practice' && !root.hasAttribute('data-doc')) { mountPractice(body, level); return; }
  if (view === 'notes') { await mountCetNotes(body, level, doc, topic); return; }
  body.innerHTML = '<div class="card" role="status">正在加载资料目录…' + skeleton(5) + '</div>';
  try {
    const [entries, listeningSets] = await Promise.all([
      catalog(), !root.hasAttribute('data-doc') && loadListeningSets()
    ]);
    if (!body.isConnected) return;
    if (root.hasAttribute('data-doc')) {
      const back = '#/cet?level=' + level + '&view=' + view;
      const item = entries.find(entry => entry.text === './cet-content/' + root.dataset.doc + '.json' && (!entry.level || entry.level === level));
      const returnLabel = {papers:'历年真题',practice:'综合练习',listening:'听力练习'}[view];
      body.innerHTML = `<a class="text-btn" href="${attr(back)}">← 返回${returnLabel}</a>`;
      if (!item) { body.insertAdjacentHTML('beforeend','<h1>未找到这份资料</h1>'); return; }
      const title = documentTitle(item);
      const category = {真题PDF:'试卷正文',真题Word:'试卷正文',听力音频:'听力说明'}[item.category] ?? item.category;
      document.title = title + ' · 英语四六级';
      body.insertAdjacentHTML('beforeend',`<article class="card" data-document="${attr(item.text)}"><header>
        <p class="subtitle">${esc([item.level ? (level==='cet4'?'英语四级':'英语六级') : '', item.date, category].filter(Boolean).join(' · '))}</p>
        <h1>${esc(title)}</h1></header>${examToolbar(level, root.dataset.doc)}
        <div class="cet-pages" aria-live="polite"></div></article>`);
      const article = body.querySelector('article');
      await loadReader(article);
      article.querySelector('[data-exam-start]')?.addEventListener('click', () => mountExamMode(article, level, root.dataset.doc));
      return;
    }
    if (view === 'listening') { await mountListening(body, level, entries, listeningSets); return; }
    const sessions = paperSessions(entries, level);
    const dates = [...sessions.keys()].sort().reverse();
    const years = [...new Set(dates.map(d=>d.slice(0,4)))];
    body.innerHTML = `<section class="card cet-catalog"><div class="section-head"><h2>历年真题</h2>
      <div class="cet-paper-filters"><label>搜索 <input type="search" aria-label="搜索真题" placeholder="套次、主题或资料名"></label>
      <label>年份 <select aria-label="真题年份"><option value="">全部</option>${years.map(y=>`<option>${esc(y)}</option>`).join('')}</select></label></div></div>
      <div class="cet-shortcut"></div>
      <div class="cet-sessions">${dates.map(date=>{
      const group = sessions.get(date);
      const setCount = group.has('all') ? 3 : [...group.keys()].filter(key => /^[123]$/.test(key)).length;
      const fileCount = [...group.values()].reduce((sum, items) => sum + items.length, 0);
      const playable = listeningSets.filter(set => set.level === level && set.date === date && set.audio).length;
      const info = date === '2026.12' && level === 'cet6' ? '考后整理 · 阅读、听力与写译' :
        [...group.values()][0][0].topic ? '3 套 · 站外资料' :
        `${setCount} 套 · ${fileCount} 份资料${playable ? ' · ' + playable + ' 套可练听力' : ''}`;
      const count = level === 'cet6' ? recordingCount(date) : 0;
      return `<details data-date="${attr(date)}"><summary><span>${esc(date.replace('.', ' 年 '))} 月</span><small>${info}${count ? ' · ' + count + ' 段可听' : ''}</small></summary><div class="cet-files"><div class="cet-files-head"><span>套次</span><span>资料</span><span>听力</span></div></div></details>`;
    }).join('')}</div><p class="cet-no-results muted" hidden>没有符合条件的场次，请换个年份或关键词。</p></section>`;
    const yearSelect = body.querySelector('select[aria-label="真题年份"]');
    const search = body.querySelector('input[aria-label="搜索真题"]');
    const shortcut = body.querySelector('.cet-shortcut');
    const renderers = new Map();
    const applyPaperFilters = () => {
      const year = yearSelect.value;
      const query = search.value.trim().toLowerCase();
      paperFilter.year = year;
      paperFilter.text = search.value;
      for (const group of body.querySelectorAll('[data-date]')) {
        const matchesYear = !year || group.dataset.date.startsWith(year);
        if (query && matchesYear) renderers.get(group)();
        const rows = [...group.querySelectorAll('.cet-paper-row')];
        const common = group.dataset.date.includes(query) || group.querySelector('.cet6-intro')?.textContent.includes(query);
        for (const row of rows) row.hidden = !!query && !common && !row.textContent.toLowerCase().includes(query);
        const anyRow = rows.length ? rows.some(row => !row.hidden) : true;
        group.hidden = !matchesYear || !anyRow;
        if (group.hidden) {
          if ([...group.querySelectorAll('audio')].some(a=>!a.paused))
            document.querySelector('.cet-mini [data-mini-close]')?.click();
          group.querySelectorAll('audio').forEach(audio => audio.pause());
          group.querySelector('.cet6-stream')?.replaceChildren();
        }
      }
      const first = body.querySelector('[data-date]:not([hidden])');
      body.querySelector('.cet-no-results').hidden = !!first;
      const latest = level === 'cet6' && first?.dataset.date === '2026.12';
      const playable = listeningSets.filter(set => set.level === level && set.audio && set.date.startsWith(year));
      // Don't recommend an unrelated session while searching by paper name.
      const choice = query ? '' : latest ? 'latest' : playable[0]?.id || '';
      if (shortcut.dataset.choice === choice) return;
      shortcut.dataset.choice = choice;
      shortcut.hidden = !choice;
      shortcut.innerHTML = !choice ? '' : latest ? latestListening() : listeningEntry(level, playable);
      bindRecordings(shortcut);
    };
    yearSelect.onchange = applyPaperFilters;
    search.oninput = applyPaperFilters;
    for (const group of body.querySelectorAll('[data-date]')) {
      renderers.set(group, mountPaperSet(group, level, sessions.get(group.dataset.date), {listeningSets}));
    }
    if (years.includes(paperFilter.year)) yearSelect.value = paperFilter.year;
    search.value = paperFilter.text;
    applyPaperFilters();
  } catch {
    if (!body.isConnected) return;
    body.innerHTML = '<p role="alert">资料目录加载失败。</p><button class="btn">重试</button>';
      toast('四六级资料目录加载失败。', 'danger');
    body.querySelector('button').onclick = () => mountCet(root);
  }
}
