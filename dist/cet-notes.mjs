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
  return `<a class="cet-document-link" href="${attr(topicURL(level, book, topic.id))}">${esc(topic.title)}</a>`;
}

function bookCard(level, book) {
  const lessons = book.topics.filter(topic => topic.lesson);
  const references = book.topics.filter(topic => /词汇|句型/.test(topic.title) && !topic.lesson);
  return `<section class="card cet-note-book">
    <h2>${esc(book.title)} <small>${lessons.length} 个专题</small></h2>
    ${book.preview ? `<p class="cet-note-preview">${esc(book.preview)}</p>` : ''}
    ${lessons.slice(0,3).map(topic => topicLink(level, book, topic)).join('')}
    ${lessons.length > 3 ? `<details><summary>全部专题（${lessons.length}）</summary>
      ${lessons.slice(3).map(topic => topicLink(level, book, topic)).join('')}</details>` : ''}
    ${references.map(topic => topicLink(level, book, topic)).join('')}
  </section>`;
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
  body.textContent = '正在加载学习积累…';
  try {
    indexPromise ??= getJSON('./cet-notes/index.json').catch(error => {
      indexPromise = null;
      throw error;
    });
    const books = await indexPromise;
    if (!body.isConnected) return;
    if (!docId) {
      const help = books.find(book => !book.level);
      body.innerHTML = books.filter(book => book.level === level).map(book => bookCard(level, book)).join('') +
        (help ? `<a class="text-btn" href="${attr(topicURL(level, help))}">资料说明</a>` : '');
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
    body.innerHTML = back + `<article class="card cet-note-article">
      <header><p class="subtitle">${esc(book.title)}</p><h1>${esc(topic.title)}</h1>
      ${book.topics.length > 1 ? `<label>跳到专题 <select aria-label="跳到专题">${book.topics.map(item =>
        `<option value="${attr(item.id)}" ${item.id===topic.id?'selected':''}>${esc(item.title)}</option>`).join('')}</select></label>` : ''}
      </header><div class="cet-note-content"></div>
    </article>`;
    document.title = topic.title + ' · 英语四六级';
    const select = body.querySelector('select');
    if (select) select.onchange = () => { location.hash = topicURL(level, book, select.value); };
    const fragment = safeContent(content[topic.id]);
    linkNotes(fragment, books, book, level);
    body.querySelector('.cet-note-content').append(fragment);
  } catch {
    body.innerHTML = '<p role="alert">学习积累加载失败。</p><button class="btn">重试</button>';
    body.querySelector('button').onclick = () => mountCetNotes(body, level, docId, topicId);
  }
}
