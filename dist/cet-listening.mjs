import { setNumber } from './cet-paper-list.mjs';
import { recordingArchive, bindRecordings, latestListening } from './cet6-audio.mjs';
import { esc, icon } from './ui.mjs';
import { bindPlayers, player } from './cet-reader.mjs';
import { examPapers } from './cet.mjs';
import { answerDots, bindDots, progressStrip } from './cet-progress.mjs';
import { extractTranscripts, transcriptHTML, followTranscript } from './cet-transcript.mjs';
import { toast } from './feedback.mjs';
import { listeningOptions } from './cet-listening-options.mjs';

import {
  bindListeningAudio, clearListeningAnswers, listeningProgress, listeningURL,
  renderListeningResult, updateListeningProgress, wrongListeningQuestions
} from './cet-listening-progress.mjs';

let setsPromise;
export function loadListeningSets() {
  setsPromise ??= fetch('./data/cet-listening-sets.json').then(response => {
    if (!response.ok) throw new Error();
    return response.json();
  }).catch(error => { setsPromise = null; throw error; });
  return setsPromise;
}

function paperOptions(pages) {
  const text = pages.map(page => page.text || '').join('\n');
  const marks = [...text.matchAll(/^[ \t]*(\d{1,2})[.．、][ \t]*(?=[A-O][)）.、]|\S)/gm)]
    .filter(match => Number(match[1]) >= 1 && Number(match[1]) <= 25);
  const result = [];
  for (const [index, mark] of marks.entries()) {
    const number = Number(mark[1]);
    if (number < 1 || number > 25) continue;
    const end = index + 1 < marks.length ? marks[index + 1].index : text.length;
    const body = text.slice(mark.index, end);
    const options = [];
    const labels = [...body.matchAll(/([A-O])[)）.、]\s*/g)];
    for (const [position, label] of labels.entries()) {
      const from = label.index + label[0].length;
      const to = position + 1 < labels.length ? labels[position + 1].index : body.length;
      options[label[1].charCodeAt(0) - 65] = body.slice(from, to).trim().replace(/\s{2,}/g, ' ');
    }
    if (options.filter(Boolean).length === 4) result[number - 1] = options;
  }
  return Array.from({length: 25}, (_, index) => result[index]);
}

async function resolveSet(level, setId) {
  const sets = await loadListeningSets();
  const featuredId = examPapers[level].paper.split('/').pop().replace(/\.json$/, '');
  const chosen = sets.find(set => set.id === (setId || featuredId) && set.level === level)
    || sets.find(set => set.level === level);
  if (!chosen) return null;
  let options = null;
  try {
    const response = await fetch(chosen.paper);
    if (response.ok) options = paperOptions(await response.json());
  } catch { /* fall through to the archived option list */ }
  const fallback = listeningOptions[level];
  const parsed = options?.length ? options.map((item, index) => item?.filter(Boolean).length === 4 ? item : fallback[index]) : fallback;
  return {...chosen, options: parsed};
}

export function listeningEntry(level, sets = []) {
  const featuredId = examPapers[level].paper.split('/').pop().replace(/\.json$/, '');
  const first = sets.find(set => set.id === featuredId) || sets.find(set => set.level === level);
  const setId = first?.id || featuredId;
  const answers = first?.answers || examPapers[level].answers;
  const saved = listeningProgress(level, answers.length, setId);
  const action = saved.graded ? '查看听力结果' : saved.index || saved.time || saved.answers.some(Boolean) ? '继续听力' : '开始听力';
  const answered = saved.answers.filter(Boolean).length;
  const title = first ? `${first.date.replace('.', ' 年 ')} 月 · ${first.level === 'cet4' ? '四级' : '六级'}第 ${first.set} 套` : `2024 年 12 月 · ${examPapers[level].title}`;
  return `<section class="card cet-feature"><div><p class="cet-feature-type">${icon('exam',17)} 计分练习</p>
    <h2>${esc(title)}</h2>
    <p class="cet-feature-progress">${answered ? '已答 ' + answered + ' / 25 题' : '25 道选择题'} · ${saved.graded ? '已交卷' : '自动判分'}</p></div>
    <a class="btn primary" href="#/cet?level=${level}&view=listening&set=${setId}">${action} ${icon('arrow',16)}</a></section>`;
}

export async function mountListening(body, level, entries) {
  const query = new URLSearchParams(location.hash.split('?')[1]);
  let sets = [];
  try { sets = await loadListeningSets(); } catch { /* keep the featured fallback */ }
  const set = await resolveSet(level, query.get('set'));
  if (!set) { body.innerHTML = '<p role="alert">听力套次加载失败。</p>'; toast('听力套次加载失败，请重试。', 'danger'); return; }
  if (!body.isConnected) return;

  const setId = set.id;
  const exam = {
    answers: set.answers,
    analysis: set.analysis || entries.find(entry => entry.level === level && entry.date === set.date &&
      entry.category === '答案解析' && setNumber(entry) === String(set.set))?.text,
    title: `${level === 'cet4' ? '四级' : '六级'}${set.date} 第${set.set}套`,
  };
  const options = set.options;
  const length = options.length;
  let saved = listeningProgress(level, length, setId);
  const wrong = saved.graded ? wrongListeningQuestions(exam.answers, saved.answers) : [];
  const retry = query.get('retry') === '1' && wrong.length > 0;
  const questions = retry ? wrong : options.map((_, i) => i);
  const active = progress => retry ? progress.retry : progress;
  const q = Number(query.get('q')) - 1;
  const start = questions.includes(q) ? q
    : questions.includes(active(saved).index) ? active(saved).index : questions[0];
  // Paper-only sets must never inherit an unrelated exam's recording.
  const hasAudio = Boolean(set.audio);
  const path = set.audio;
  const tracks = entries.filter(item => item.level === level && item.audio && item.audio !== path)
    .sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name, 'zh'));
  const setLinks = sets.filter(item => item.level === level).map(item =>
    `<a class="cet-listening-set${item.id === setId ? ' current' : ''}" href="#/cet?level=${level}&view=listening&set=${item.id}">${item.date.replace('.', '.')} · 第${item.set}套</a>`).join('');
  body.innerHTML = `${level === 'cet6' ? latestListening() : ''}<section class="card cet-listening"><h2>${esc(set.date)} · ${level === 'cet4' ? '四级' : '六级'}第 ${set.set} 套听力${retry ? ' · 错题重做' : ''}</h2>
    <nav class="cet-listening-sets" aria-label="选择听力套次">${setLinks}</nav>
    ${hasAudio ? '' : `<p class="cet-notice">这套题暂未找到配套录音，可直接按试卷题目作答并判分。</p>`}
    ${retry ? `<a class="text-btn" href="${listeningURL(level, {set: setId})}">← 返回整套结果</a>` : ''}
    ${hasAudio ? player(exam.title + '听力', path) : ''}
    ${hasAudio ? `<div class="cet-loop-controls ui-card"><span class="ui-chip">A-B 复听</span>
      <button class="ui-btn small" type="button" data-loop-a>设 A</button>
      <span class="cet-loop-range">未设置</span>
      <button class="ui-btn small" type="button" data-loop-b>设 B</button>
      <button class="ui-btn small" type="button" data-loop-clear>清除</button></div>` : ''}
    <div class="cet-listening-progress"></div>
    <div class="cet-question"></div><div class="flex cet-question-actions">
    <button class="btn" type="button" data-prev>上一题</button>
    <label>跳题 <select aria-label="跳到听力题">${questions.map(i => `<option value="${i}">第 ${i + 1} 题</option>`).join('')}</select></label>
    <button class="btn primary" type="button" data-next>下一题</button>
    <button class="btn" type="button" data-grade>交卷判分</button>
    <button class="btn" type="button" data-reset hidden>${retry ? '重新做本组错题' : '重新作答'}</button></div>
    <p class="cet-answer-feedback"></p>
    <div class="cet-results"><p role="status" class="cet-result"></p><div class="cet-review-list"></div></div>
    <p class="cet-exam-source">答案来源：${esc(set.source)}</p>
    </section>
    <details class="card cet-transcript"><summary>听力原文 · 逐句定位</summary>
      <p class="cet-transcript-note">${hasAudio ? '位置按文本长度估算，仅供跟读参考；耳机精听请以音频为准。' : '本套未提供配套录音，以下为文字原文，可直接按题目作答并判分。'}</p>
      <div class="cet-transcript-body"><p class="cet-transcript-empty">正在读取听力原文…</p></div></details>
    ${level === 'cet6' ? recordingArchive() : ''}
    <section class="card"><h2>其他真题录音</h2>${tracks.map(item => `<details class="cet-other-track"><summary>${esc(item.name.replace(/\.mp3$/i, ''))}</summary>${player(item.name, item.audio)}</details>`).join('')}</section>`;
  bindPlayers(body);
  bindRecordings(body);
  const card = body.querySelector('.cet-listening');
  const audio = hasAudio ? card.querySelector('audio') : null;
  if (hasAudio) bindListeningAudio(card.querySelector('.cet-player'), level, length, setId);

  if (audio) {
    let loopA = null, loopB = null;
    const loopRange = card.querySelector('.cet-loop-range');
    const stamp = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
    const refreshLoop = () => {
      loopRange.textContent = loopA === null || loopB === null ? '未设置' : `${stamp(loopA)} → ${stamp(loopB)}`;
    };
    card.querySelector('[data-loop-a]').onclick = () => {
      loopA = audio.currentTime;
      if (loopB !== null && loopB <= loopA) loopB = null;
      refreshLoop();
      toast('已设置 A 点');
    };
    card.querySelector('[data-loop-b]').onclick = () => {
      if (loopA === null) { toast('请先设置 A 点'); return; }
      if (audio.currentTime <= loopA) { toast('B 点需要在 A 点之后', 'danger'); return; }
      loopB = audio.currentTime;
      refreshLoop();
      toast('已设置 B 点，将循环这一段');
    };
    card.querySelector('[data-loop-clear]').onclick = () => { loopA = loopB = null; refreshLoop(); };
    audio.addEventListener('timeupdate', () => {
      if (loopA !== null && loopB !== null && audio.currentTime >= loopB) audio.currentTime = loopA;
    });
  }

  const transcriptHost = body.querySelector('.cet-transcript-body');
  if (!exam.analysis) transcriptHost.textContent = '这套题暂无对应的听力原文。';
  else fetch(exam.analysis)
    .then(response => { if (!response.ok) throw new Error(); return response.json(); })
    .then(pages => { if (body.isConnected) transcriptHost.innerHTML = transcriptHTML(extractTranscripts(pages)); })
    .catch(() => { if (body.isConnected) transcriptHost.innerHTML = '<p class="cet-transcript-empty">听力原文暂不可用。</p>'; });
  if (audio) followTranscript(audio,transcriptHost);
  transcriptHost.onclick = event => {
    const button = event.target.closest('[data-transcript-at]');
    if (!button) return;
    if (audio) {
      if (!Number.isFinite(audio.duration)) { toast('音频尚未加载完成，请稍后再试。'); return; }
      audio.currentTime = Number(button.dataset.transcriptAt) * audio.duration;
      audio.play().catch(() => {});
      return;
    }
    transcriptHost.querySelectorAll('li.current').forEach(item => item.classList.remove('current'));
    button.closest('li').classList.add('current');
  };

  const jump = card.querySelector('[aria-label="跳到听力题"]');
  const question = card.querySelector('.cet-question');
  const result = card.querySelector('.cet-results');
  const message = result.querySelector('[role=status]');
  const previous = card.querySelector('[data-prev]'), next = card.querySelector('[data-next]');
  const grade = card.querySelector('[data-grade]'), reset = card.querySelector('[data-reset]');
  if (audio) {
    const rewind = document.createElement('button');
    rewind.type = 'button'; rewind.className = 'btn'; rewind.textContent = '回听 10 秒';
    rewind.onclick = () => { if (audio.readyState) audio.currentTime = Math.max(0, audio.currentTime - 10); };
    card.querySelector('.cet-play').after(rewind);
  }
  let i = start;
  function change(update) {
    saved = updateListeningProgress(level, length, progress => update(active(progress), progress), setId);
  }
  function draw() {
    const attempt = active(saved);
    const position = questions.indexOf(i);
    jump.value = String(i);
    const answered = questions.filter(item => attempt.answers[item]).length;
    const progressHost = card.querySelector('.cet-listening-progress');
    progressHost.innerHTML = `<div class="cet-listening-progress-head"><span>进度 ${position + 1} / ${questions.length}</span><span>已答 ${answered} / ${questions.length}</span></div>`
      + progressStrip(answered, questions.length)
      + answerDots(questions.length, {
        current: position,
        answers: questions.map(item => attempt.answers[item]),
        key: questions.map(item => exam.answers[item]).join(''),
        graded: attempt.graded
      });
    bindDots(progressHost, dot => move(questions[dot]));
    const legend = retry ? `第 ${i + 1} 题 · 错题 ${position + 1} / ${questions.length}` : `第 ${i + 1} / ${length} 题`;
    question.innerHTML = `<fieldset ${attempt.graded ? 'disabled' : ''}><legend>${legend}</legend>${options[i].map((option, j) => {
      const letter = 'ABCD'[j];
      const state = attempt.graded
        ? (letter === exam.answers[i] ? ' data-state="correct"' : attempt.answers[i] === letter ? ' data-state="wrong"' : '')
        : '';
      return `<label lang="en"${state}><input type="radio" name="listening-answer" value="${letter}" ${attempt.answers[i] === letter ? 'checked' : ''}><span class="cet-letter">${letter}</span><span>${esc(option)}</span></label>`;
    }).join('')}</fieldset>`;
    previous.disabled = position === 0;
    next.disabled = position === questions.length - 1;
    grade.hidden = attempt.graded;
    reset.hidden = !attempt.graded;
    card.querySelector('.cet-answer-feedback').textContent = attempt.graded
      ? (attempt.answers[i] === exam.answers[i] ? `答对了，正确答案 ${exam.answers[i]}。` : `本题正确答案 ${exam.answers[i]}。`)
      : '';
    if (attempt.graded) renderListeningResult(result, level, exam.answers, attempt, questions, retry);
    else {
      message.textContent = '';
      result.querySelector('.cet-review-list').replaceChildren();
    }
  }
  function move(index) {
    i = index;
    change(attempt => { attempt.index = i; });
    draw();
  }
  previous.onclick = () => move(questions[questions.indexOf(i) - 1]);
  next.onclick = () => move(questions[questions.indexOf(i) + 1]);
  jump.onchange = () => move(Number(jump.value));
  question.onchange = event => {
    change(attempt => {
      if (!attempt.graded) {
        attempt.answers[i] = event.target.value;
        attempt.index = i;
      }
    });
    if (active(saved).graded) draw();
    else message.textContent = '';
  };
  grade.onclick = () => {
    change(attempt => { attempt.graded = questions.every(index => attempt.answers[index]); });
    const missing = questions.find(index => !active(saved).answers[index]);
    if (missing !== undefined) {
      move(missing);
      message.textContent = '请完成本题后交卷。';
    } else { audio?.pause(); draw(); }
  };
  reset.onclick = () => {
    change((attempt, full) => {
      clearListeningAnswers(attempt);
      if (!retry) clearListeningAnswers(full.retry);
    });
    move(questions[0]);
  };
  result.addEventListener('click', event => {
    const link = event.target.closest('[data-review-question]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    move(Number(link.dataset.reviewQuestion));
    question.scrollIntoView({block: 'nearest'});
    jump.focus({preventScroll: true});
  });
  for (const track of body.querySelectorAll('.cet-other-track')) track.ontoggle = () => { if (!track.open) track.querySelector('audio').pause(); };
  draw();
}
