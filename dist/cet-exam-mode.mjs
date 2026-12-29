import { esc, attr } from './ui.mjs';
import { renderPages, player, bindPlayers } from './cet-reader.mjs';
import { listeningOptions } from './cet-listening-options.mjs';
import { examPapers } from './cet.mjs';
import { progressStrip } from './cet-progress.mjs';
import { toast } from './feedback.mjs';

const SECTIONS = [
  {id: 'listening', name: '听力', from: 1, to: 25},
  {id: 'words', name: '选词填空', from: 26, to: 35},
  {id: 'matching', name: '长篇阅读', from: 36, to: 45},
  {id: 'careful', name: '仔细阅读', from: 46, to: 55}
];

let keysPromise;

function loadKeys() {
  keysPromise ??= fetch('./data/cet-answer-keys.json').then(response => {
    if (!response.ok) throw new Error();
    return response.json();
  }).catch(error => { keysPromise = null; throw error; });
  return keysPromise;
}

function storageKey(level, docId) {
  return 'zhixing-cet-exam:' + new URL('./', location.href).pathname + ':' + level + ':' + docId;
}

function readState(level, docId) {
  try { return JSON.parse(localStorage.getItem(storageKey(level, docId))) || {}; } catch { return {}; }
}

function writeState(level, docId, state) {
  try { localStorage.setItem(storageKey(level, docId), JSON.stringify({ ...state, updatedAt: Date.now() })); } catch {}
}

function answerKey(key, number) {
  if (!key) return '';
  return number <= 25 ? key.listening[number - 1] || '' : key.reading[number - 26] || '';
}

function featuredPaper(docId) {
  return Object.entries(examPapers).find(([, exam]) => exam.paper.endsWith('/' + docId + '.json'));
}

/** Shown in the exam-paper header; only papers with a curated key offer this. */
export function examToolbar(level, docId) {
  if (!featuredPaper(docId)) return '';
  return `<div class="cet-exam-bar"><div><strong>试卷答题模式</strong>
    <span>在试卷上直接作答，客观题自动判分，写作与翻译对照解析自评。</span></div>
    <button class="btn primary" type="button" data-exam-start>进入答题</button></div>`;
}

function scoreBar(state, graded, key) {
  const chips = SECTIONS.map(section => {
    let correct = 0, done = 0, total = 0;
    for (let n = section.from; n <= section.to; n++) {
      if (!answerKey(key, n)) continue;
      total++;
      if (state[n]) done++;
      if (graded && state[n] === answerKey(key, n)) correct++;
    }
    return `<span class="cet-exam-section" data-section="${section.id}">
      <b>${section.name}</b><span>${graded ? `${correct} / ${total}` : `${done} / ${total}`}</span></span>`;
  }).join('');
  const done = Object.keys(state).filter(k => /^\d+$/.test(k) && state[k]).length;
  return `<div class="cet-exam-scorebar"><div class="cet-exam-sections">${chips}</div>
    <div class="cet-exam-actions">
      <button class="btn primary" type="button" data-exam-grade ${graded ? 'hidden' : ''}>交卷判分</button>
      <button class="btn" type="button" data-exam-reset ${graded ? '' : 'hidden'}>重新作答</button>
      <span class="cet-exam-status" role="status">${graded ? '已判分' : ''}</span>
      <small class="cet-exam-source">答案来源：${esc(key.source)}</small>
    </div><div class="cet-exam-progress">${progressStrip(done, 55, '客观题进度')}</div></div>`;
}

function listeningBody(level, index, state, graded, key) {
  const options = listeningOptions[level][index] || [];
  const number = index + 1;
  const answer = answerKey(key, number);
  return `<p class="cet-exam-listening-pos">第 ${number} / 25 题</p>
    <fieldset aria-label="第 ${number} 题选项">${options.map((option, i) => {
      const letter = 'ABCD'[i];
      const selected = state[number] === letter;
      const mark = graded && letter === answer ? ' data-state="correct"'
        : graded && selected ? ' data-state="wrong"' : '';
      return `<label class="cet-exam-listening-option"${mark}><input type="radio" name="cet-floating" value="${letter}" data-cet-q="${number}" ${selected ? 'checked' : ''}>
        <span class="cet-option-key">${letter}</span><span>${esc(option)}</span></label>`;
    }).join('')}</fieldset>
    <div class="cet-exam-listening-nav">
      <label>跳题 <select aria-label="跳到听力题" data-cet-jump>${Array.from({length:25}, (_, i) =>
        `<option value="${i}" ${i === index ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>
      <div class="listening-button-group">
      <button class="btn" type="button" data-cet-prev ${index === 0 ? 'disabled' : ''}>上一题</button>
      <button class="btn" type="button" data-cet-next ${index === 24 ? 'disabled' : ''}>下一题</button></div>
    </div>`;
}

function subjectiveCard(level) {
  const analysisId = examPapers[level].analysis.split('/').pop().replace(/\.json$/, '');
  const href = '#/cet?level=' + level + '&view=papers&doc=' + attr(analysisId);
  return `<section class="cet-exam-subjective"><h3>写作与翻译 · 对照自评</h3>
    <p>主观题没有唯一答案，系统不自动给分。请对照解析中的参考范文与参考译文，按下面的清单逐项自查。</p>
    <ul>${['观点是否回应题目要求', '段落是否有清晰结构', '论据是否具体', '用词与句式是否准确', '有无明显语法或拼写错误']
      .map(item => `<li><label><input type="checkbox"> ${item}</label></li>`).join('')}</ul>
    <a class="btn" href="${href}" target="_blank" rel="noopener">查看范文、译文与解析 →</a></section>`;
}

export async function mountExamMode(article, level, docId) {
  if (!article._cetPages) return;
  const bar = article.querySelector('.cet-exam-bar');
  if (article.classList.contains('cet-exam-active')) {
    const layout = article.querySelector('.cet-exam-layout');
    const pages = article.querySelector('.cet-pages');
    if (layout && pages) article.insertBefore(pages, layout);
    article.querySelector('.cet-exam-scorebar')?.remove();
    article.querySelector('.cet-exam-subjective')?.remove();
    layout?.remove();
    article.classList.remove('cet-exam-active');
    bar.querySelector('[data-exam-start]').textContent = '进入答题';
    renderPages(article, article._cetPages);
    return;
  }

  let keys;
  try { keys = await loadKeys(); } catch {
    bar.querySelector('[data-exam-start]').textContent = '答案加载失败';
    return;
  }
  const key = keys[docId];
  if (!key) {
    bar.querySelector('[data-exam-start]').textContent = '暂无答案键';
    return;
  }

  let state = readState(level, docId);
  let graded = state.graded === true;
  let index = 0;
  article.classList.add('cet-exam-active');
  bar.querySelector('[data-exam-start]').textContent = '退出答题';
  renderPages(article, article._cetPages, {answers: true});

  const pages = article.querySelector('.cet-pages');
  const placeholder = document.createElement('div');
  placeholder.innerHTML = scoreBar(state, graded, key);
  let scorebar = placeholder.firstElementChild;
  article.insertBefore(scorebar, pages);

  const layout = document.createElement('div');
  layout.className = 'cet-exam-layout';
  article.insertBefore(layout, pages);
  layout.append(pages);

  const aside = document.createElement('aside');
  aside.className = 'cet-exam-listening';
  aside.setAttribute('aria-label', '听力答题悬浮窗');
  aside.innerHTML = `<div class="cet-exam-listening-head"><strong>听力答题</strong>
    <button type="button" class="cet-exam-collapse" aria-label="收起听力窗">−</button></div>
    <div class="cet-exam-listening-body">${listeningBody(level, index, state, graded, key)}
    <div class="cet-exam-listening-player"></div></div>`;
  layout.append(aside);
  if (matchMedia('(max-width:900px)').matches) {
    aside.classList.add('is-collapsed');
    aside.querySelector('.cet-exam-collapse').textContent = '+';
  }

  const subjective = document.createElement('div');
  subjective.innerHTML = subjectiveCard(level);
  article.append(subjective.firstElementChild);

  aside.querySelector('.cet-exam-listening-player').innerHTML =
    player(examPapers[level].title + '听力', './cet-papers/' + level + '/listening.mp3');
  bindPlayers(aside);

  const inlineFields = () => [...pages.querySelectorAll('[data-cet-q]')];
  const floatingFields = () => [...aside.querySelectorAll('[data-cet-q]')];

  function restoreInline() {
    for (const field of inlineFields()) {
      const number = Number(field.dataset.cetQ);
      if (!state[number]) continue;
      if (field.tagName === 'SELECT') field.value = state[number];
      else field.checked = field.value === state[number];
    }
  }

  function syncField(number, value) {
    state[number] = value;
    for (const field of inlineFields()) {
      if (Number(field.dataset.cetQ) !== number) continue;
      if (field.tagName === 'SELECT') field.value = value;
      else field.checked = field.value === value;
    }
    for (const field of floatingFields()) {
      if (Number(field.dataset.cetQ) !== number) continue;
      field.checked = field.value === value;
    }
  }

  function bindFloating() {
    for (const field of floatingFields()) {
      field.onchange = () => {
        if (graded) return;
        syncField(Number(field.dataset.cetQ), field.value);
        persist();
        drawFloating();
      };
    }
    aside.querySelector('[data-cet-prev]').onclick = () => { index = Math.max(0, index - 1); drawFloating(); };
    aside.querySelector('[data-cet-next]').onclick = () => { index = Math.min(24, index + 1); drawFloating(); };
    aside.querySelector('[data-cet-jump]').onchange = event => { index = Number(event.target.value); drawFloating(); };
  }

  function drawFloating() {
    const body = aside.querySelector('.cet-exam-listening-body');
    const audio = body.querySelector('.cet-exam-listening-player');
    body.innerHTML = listeningBody(level, index, state, graded, key);
    body.append(audio);
    bindFloating();
  }

  function applyGrades() {
    for (const field of inlineFields()) {
      const number = Number(field.dataset.cetQ);
      const answer = answerKey(key, number);
      const label = field.closest('label');
      if (!label) continue;
      delete label.dataset.state;
      if (graded && answer) {
        if (field.value === answer) label.dataset.state = 'correct';
        else if (field.checked) label.dataset.state = 'wrong';
      }
    }
    drawFloating();
  }

  function bindScorebar() {
    const grade = scorebar.querySelector('[data-exam-grade]');
    const reset = scorebar.querySelector('[data-exam-reset]');
    if (grade) grade.onclick = () => {
      graded = true;
      state.graded = true;
      persist();
      applyGrades();
      toast('已交卷判分，客观题得分见顶部统计。', 'success');
    };
    if (reset) reset.onclick = () => {
      state = {graded: false};
      graded = false;
      persist();
      applyGrades();
      toast('已清空作答，可以重新练习。');
    };
  }

  function persist() {
    writeState(level, docId, state);
    const holder = document.createElement('div');
    holder.innerHTML = scoreBar(state, graded, key);
    const fresh = holder.firstElementChild;
    scorebar.replaceWith(fresh);
    scorebar = fresh;
    bindScorebar();
  }

  for (const field of inlineFields()) {
    field.onchange = () => {
      if (graded) return;
      syncField(Number(field.dataset.cetQ), field.value);
      persist();
    };
  }
  restoreInline();
  bindScorebar();
  applyGrades();

  aside.querySelector('.cet-exam-collapse').onclick = event => {
    aside.classList.toggle('is-collapsed');
    event.target.textContent = aside.classList.contains('is-collapsed') ? '+' : '−';
  };
}
