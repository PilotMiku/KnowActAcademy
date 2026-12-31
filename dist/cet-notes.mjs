import { skeleton, toast } from './feedback.mjs';
import { sixDrills } from './cet6-supplements.mjs';
import { attr, esc } from './ui.mjs';
import { safeContent } from './rich-content.mjs';

let indexPromise;

async function getJSON(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error();
  return response.json();
}

function topicURL(level, book, topic) {
  const query = new URLSearchParams({level: book.level || level, view:'notes', doc:book.id});
  if (topic) query.set('topic', topic);
  return '#/cet?' + query;
}

function topicLink(level, book, topic) {
  const meta = topic.meta || {};
  const parts = [
    meta.no ? `<span class="cet-note-no">${esc(meta.no)}</span>` : '',
    meta.exam ? `<span class="cet-note-exam">${esc(meta.exam)}</span>` : '',
    `<span class="cet-note-title">${esc(meta.topic || topic.title)}</span>`
  ].filter(Boolean).join('');
  const shape = !meta.no && !meta.exam ? ' cet-note-link-simple'
    : !meta.exam ? ' cet-note-link-compact' : '';
  return `<a class="cet-note-link${shape}" href="${attr(topicURL(level, book, topic.id))}">${parts}</a>`;
}

function yearGroups(level, book, lessons) {
  const groups = new Map();
  for (const lesson of lessons) {
    const exam = lesson.meta?.exam || '';
    const year = /^(\d{4})/.exec(exam)?.[1] || '其他';
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year).push(lesson);
  }
  const years = [...groups.keys()].sort((a, b) => b.localeCompare(a));
  if (groups.has('其他')) {
    years.splice(years.indexOf('其他'), 1);
    years.push('其他');
  }
  return years.map(year => `<div class="cet-note-year-group"><h4>${year === '其他' ? (years.length === 1 ? '全部专题' : '其他专题') : year + ' 年'}</h4>
    ${groups.get(year).map(lesson => topicLink(level, book, lesson)).join('')}</div>`).join('');
}

function bookCard(level, book) {
  const lessons = book.topics.filter(topic => topic.lesson);
  const references = book.topics.filter(topic => /词汇|句型/.test(topic.title) && !topic.lesson);
  return `<section class="card cet-note-book">
    <header class="cet-note-book-head"><div>
      <h2>${esc(book.title)} ${lessons.length ? `<small>${lessons.length} 个专题</small>` : ''}</h2>
      ${book.preview ? `<p class="cet-note-preview">${esc(book.preview)}</p>` : ''}
    </div></header>
    ${lessons.slice(0, 4).map(topic => topicLink(level, book, topic)).join('')}
    ${lessons.length > 4 ? `<details class="cet-note-all"><summary>全部专题（${lessons.length}）· 按年份查看</summary>
      <label class="cet-note-search">搜索专题<input type="search" aria-label="搜索${esc(book.title)}专题" placeholder="题目、年份或关键词"></label>
      <div class="cet-note-groups">${yearGroups(level, book, lessons)}</div>
      <p class="cet-note-empty" hidden>没有匹配的专题。</p>
    </details>` : ''}
    ${references.map(topic => topicLink(level, book, topic)).join('')}
  </section>`;
}

function bindBookSearch(body) {
  for (const input of body.querySelectorAll('.cet-note-search input')) {
    input.oninput = () => {
      const query = input.value.trim().toLowerCase();
      const card = input.closest('.cet-note-book');
      for (const link of card.querySelectorAll('.cet-note-all .cet-note-link')) {
        link.hidden = !!query && !link.textContent.toLowerCase().includes(query);
      }
      for (const group of card.querySelectorAll('.cet-note-year-group')) {
        group.hidden = ![...group.querySelectorAll('.cet-note-link')].some(link => !link.hidden);
      }
      const empty = card.querySelector('.cet-note-empty');
      if (empty) empty.hidden = [...card.querySelectorAll('.cet-note-all .cet-note-link')].some(link => !link.hidden);
    };
  }
}

/** The source keeps 材料类型/整理日期/真题来源 in one long paragraph. */
function structureMeta(fragment) {
  const paragraph = [...fragment.querySelectorAll('p')].find(p =>
    /<strong>/.test(p.innerHTML) && /材料类型|真题信息|原题来源/.test(p.textContent));
  if (!paragraph) return;
  const fields = [...paragraph.innerHTML.matchAll(/<strong>([^<]+?)<\/strong>([\s\S]*?)(?=<strong>|$)/g)];
  if (fields.length < 2) return;
  const meta = document.createElement('div');
  meta.className = 'cet-note-meta';
  for (const field of fields) {
    const holder = document.createElement('div');
    holder.innerHTML = field[2];
    const value = holder.textContent.replace(/^[\s\u3000:：]+|[\s\u3000]+$/g, '');
    if (!value) continue;
    const item = document.createElement('span');
    const label = document.createElement('b');
    label.textContent = field[1].replace(/[\s\u3000:：]+$/g, '');
    const text = document.createElement('span');
    text.textContent = value;
    item.append(label, text);
    meta.append(item);
  }
  if (meta.childElementCount) paragraph.replaceWith(meta);
}

function buildToc(fragment) {
  const headings = [...fragment.querySelectorAll('h2,h3,h4')].filter(heading => {
    const text = heading.textContent.trim();
    return text.length >= 2 && text.length <= 40;
  });
  if (headings.length < 3) return null;
  headings.forEach((heading, index) => { heading.id = 'cet-note-sec-' + index; });
  const nav = document.createElement('nav');
  nav.className = 'cet-note-toc';
  const label = document.createElement('span');
  label.className = 'cet-note-toc-label';
  label.textContent = '本页目录';
  nav.append(label);
  for (const [index, heading] of headings.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cet-note-toc-item';
    button.textContent = heading.textContent.trim();
    button.onclick = () => heading.scrollIntoView({behavior: 'smooth', block: 'start'});
    nav.append(button);
  }
  return nav;
}

function markEnglish(fragment) {
  for (const paragraph of fragment.querySelectorAll('p')) {
    const text = paragraph.textContent;
    if (text.length < 150) continue;
    const letters = (text.match(/[A-Za-z]/g) || []).length;
    if (letters / text.length > 0.65) paragraph.classList.add('cet-note-en');
  }
}

function linkNotes(fragment, books, book, level) {
  for (const link of fragment.querySelectorAll('a')) {
    const url = new URL(link.href);
    const samePage = url.origin === location.origin && url.pathname === location.pathname;
    const sameDirectory = url.origin === location.origin && new URL('.', url).href === new URL('.', location.href).href;
    const name = decodeURIComponent(url.pathname.split('/').pop());
    const target = samePage ? book : sameDirectory ? books.find(item => item.name === name) : null;
    const id = url.hash.slice(1);
    if (!target || (id && !target.topics.some(topic => topic.id === id))) {
      link.replaceWith(...link.childNodes);
      continue;
    }
    link.setAttribute('href', topicURL(level, target, id));
    link.removeAttribute('target');
  }
}

export async function mountCetNotes(body, level, docId, topicId) {
  body.innerHTML = '<div class="card" role="status">正在加载学习积累…' + skeleton(5) + '</div>';
  try {
    indexPromise ??= getJSON('./cet-notes/index.json').catch(error => {
      indexPromise = null;
      throw error;
    });
    const books = await indexPromise;
    if (!body.isConnected) return;
    if (!docId) {
      const help = books.find(book => !book.level);
      body.innerHTML = (level === 'cet6' ? sixDrills() : '') + books.filter(book => book.level === level).map(book => bookCard(level, book)).join('') +
        (help ? `<a class="text-btn cet-note-help" href="${attr(topicURL(level, help))}">资料说明与使用顺序 →</a>` : '');
      bindBookSearch(body);
      return;
    }
    const back = `<a class="text-btn" href="#/cet?level=${level}&amp;view=notes">← 返回学习积累</a>`;
    const book = books.find(item => item.id === docId && (!item.level || item.level === level));
    const topic = book?.topics.find(item => item.id === (topicId || 'overview'));
    if (!topic) {
      body.innerHTML = back + '<h1>未找到这篇学习笔记</h1>';
      return;
    }
    const content = await getJSON('./cet-notes/' + book.id + '.json');
    if (!body.isConnected) return;
    const lessons = book.topics.filter(item => item.lesson);
    const position = lessons.indexOf(topic);
    const previous = lessons[position - 1], next = lessons[position + 1];
    const jump = book.topics.length > 1 ? `<label class="cet-note-jump"><select aria-label="跳到专题">${book.topics.map(item =>
      `<option value="${attr(item.id)}" ${item.id===topic.id?'selected':''}>${item === topic ?
        position < 0 ? '跳到专题' : `${position + 1} / ${lessons.length} 篇` : esc(item.title)}</option>`).join('')}</select></label>` : '';
    const siblings = center => position < 0 ? center : `<nav class="cet-note-siblings" aria-label="专题翻页">
      ${previous ? `<a class="btn" href="${attr(topicURL(level, book, previous.id))}">← 上一篇</a>` : '<span></span>'}
      ${center}
      ${next ? `<a class="btn" href="${attr(topicURL(level, book, next.id))}">下一篇 →</a>` : '<span></span>'}
    </nav>`;
    body.innerHTML = back + `<article class="card cet-note-article">
      <header><p class="subtitle">${esc([book.title,topic.meta?.exam,topic.meta?.no].filter(Boolean).join(' · '))}</p>
        <h1>${esc(topic.meta?.topic || topic.title)}</h1></header>
      ${siblings(jump)}
      <details class="cet-note-toc-host"><summary>本页目录</summary></details>
      <div class="cet-note-content"></div>
      ${position < 0 ? '' : siblings(`<span class="cet-note-position">${position + 1} / ${lessons.length}</span>`).replace('cet-note-siblings', 'cet-note-siblings cet-note-siblings-bottom')}
    </article>`;
    document.title = topic.title + ' · 英语四六级';
    const select = body.querySelector('select');
    if (select) select.onchange = () => { location.hash = topicURL(level, book, select.value); };
    const fragment = safeContent(content[topic.id] || '');
    linkNotes(fragment, books, book, level);
    if (!body.isConnected) return;
    structureMeta(fragment);
    markEnglish(fragment);
    const toc = buildToc(fragment);
    const directory = body.querySelector('.cet-note-toc-host');
    if (toc) {
      directory.open = matchMedia('(min-width: 901px)').matches;
      directory.append(toc);
    } else directory.remove();
    const metadata = fragment.querySelector('.cet-note-meta');
    if (metadata) {
      const source = document.createElement('details');
      source.className = 'cet-note-source';
      source.innerHTML = '<summary>资料来源</summary>';
      const note = metadata.nextElementSibling;
      metadata.replaceWith(source);
      source.append(metadata);
      if (note?.matches('p') && note.textContent.startsWith('材料说明')) source.append(note);
    }
    body.querySelector('.cet-note-content').append(fragment);
  } catch {
    body.innerHTML = '<p role="alert">学习积累加载失败。</p><button class="btn">重试</button>';
    toast('学习积累加载失败，请重试。', 'danger');
    body.querySelector('button').onclick = () => mountCetNotes(body, level, docId, topicId);
  }
}
