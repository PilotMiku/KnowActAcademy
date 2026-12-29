import { setNumber } from './cet-paper-list.mjs';
import { recordingArchive, bindRecordings, latestListening } from './cet6-audio.mjs';
import { esc, icon } from './ui.mjs';
import { bindPlayers, player } from './cet-reader.mjs';
import { examPapers } from './cet.mjs';
import { answerDots, bindDots, progressStrip } from './cet-progress.mjs';
import { extractTranscripts, transcriptHTML, followTranscript } from './cet-transcript.mjs';
import { toast } from './feedback.mjs';
import { listeningOptions, paperOptions } from './cet-listening-options.mjs';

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

async function resolveSet(sets, level, setId) {
  const featured = examPapers[level].paper;
  const chosen = sets.find(set => set.level === level && (setId ? set.id === setId : set.paper === featured));
  if (!chosen) return null;
  // Only the featured papers have a matching offline transcription.
  if (chosen.paper === featured) return {...chosen, options:listeningOptions[level]};
  const response = await fetch(chosen.paper);
  if (!response.ok) throw new Error('无法读取试卷');
  const options = paperOptions(await response.json());
  if (options.length !== chosen.answers.length || options.some(row => !row)) return null;
  return {...chosen, options};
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

export async function mountListening(body, level, entries, sets) {
  const query = new URLSearchParams(location.hash.split('?')[1]);
  let set;
  try {
    set = await resolveSet(sets, level, query.get('set'));
  } catch { /* A failed paper request can be retried without losing answers. */ }
  if (!body.isConnected) return;
  if (!set) {
    body.innerHTML = `<section class="card"><p role="alert">未能读取这套听力的完整选项。</p>
      <button class="btn" type="button">重试</button> <a class="text-btn" href="#/cet?level=${level}&view=papers">返回历年真题</a></section>`;
    body.querySelector('button').onclick = () => mountListening(body, level, entries, sets);
    return;
  }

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
    `<a class="cet-listening-set${item.id === setId ? ' current' : ''}" href="${listeningURL(level,{set:item.id})}" ${item.id === setId ? 'aria-current="page"' : ''}>
      ${esc(item.date)} · 第${esc(item.set)}套<small>${item.audio ? '有录音' : '仅试题'}</small></a>`).join('');
  body.innerHTML = `<section class="card cet-listening">
    <details class="cet-set-switch">
      <summary><h2>${esc(set.date)} · ${level === 'cet4' ? '四级' : '六级'}第 ${set.set} 套听力${retry ? ' · 错题重做' : ''}</h2>
        <span>切换套题 ${icon('chevron',14)}</span></summary>
      <nav class="cet-listening-sets" aria-label="选择听力套次">${setLinks}</nav>
    </details>
    ${hasAudio ? '' : `<p class="cet-notice">这套题暂未找到配套录音，可直接按试卷题目作答并判分。</p>`}
    ${retry ? `<a class="text-btn" href="${listeningURL(level, {set: setId})}">← 返回整套结果</a>` : ''}
    ${hasAudio ? player(exam.title + '听力', path) : ''}
    <div class="cet-listening-tools">
      <span class="cet-answered" role="status"></span>
      ${hasAudio ? `<button class="text-btn" type="button" aria-controls="cet-loop" aria-expanded="false">A-B 复听 ${icon('chevron',13)}</button>` : ''}
      <button class="text-btn" type="button" aria-controls="cet-numbers" aria-expanded="false">${icon('grid',15)} 答题卡 ${icon('chevron',13)}</button>
    </div>
    <div class="cet-listening-progress"></div>
    ${hasAudio ? `<div id="cet-loop" class="cet-loop-controls" hidden>
      <button class="btn small" type="button" data-loop-a>设 A</button>
      <button class="btn small" type="button" data-loop-b>设 B</button>
      <button class="text-btn" type="button" data-loop-clear>清除</button>
      <span class="cet-loop-range" role="status">未设置</span></div>` : ''}
    <div id="cet-numbers" hidden></div>
    <div class="cet-question"></div><div class="flex cet-question-actions">
    <label>跳题 <select aria-label="跳到听力题">${questions.map(i => `<option value="${i}">第 ${i + 1} 题</option>`).join('')}</select></label>
    <div class="listening-button-group"><button class="btn" type="button" data-prev>上一题</button>
    <button class="btn primary" type="button" data-next>下一题</button>
    <button class="btn" type="button" data-grade>交卷判分</button>
    <button class="btn" type="button" data-reset hidden>${retry ? '重新做本组错题' : '重新作答'}</button></div></div>
    <p class="cet-answer-feedback"></p>
    <div class="cet-results"><p role="status" class="cet-result"></p><div class="cet-review-list"></div></div>
    <p class="cet-exam-source">答案来源：${esc(set.source)}</p>
    </section>
    <details class="card cet-transcript"><summary>听力原文 · 逐句定位</summary>
      <p class="cet-transcript-note">${hasAudio ? '位置按文本长度估算，仅供跟读参考；耳机精听请以音频为准。' : '本套未提供配套录音，以下为文字原文，可直接按题目作答并判分。'}</p>
      <div class="cet-transcript-body"><p class="cet-transcript-empty">正在读取听力原文…</p></div></details>
    ${level === 'cet6' ? latestListening() + recordingArchive() : ''}
    <section class="card"><h2>其他真题录音</h2>${tracks.map(item => `<details class="cet-other-track"><summary>${esc(item.name.replace(/\.mp3$/i, ''))}</summary>${player(item.name, item.audio)}</details>`).join('')}</section>`;
  bindPlayers(body);
  bindRecordings(body);
  const card = body.querySelector('.cet-listening');
  for (const toggle of card.querySelectorAll('.cet-listening-tools button')) {
    const panel = card.querySelector('#' + toggle.getAttribute('aria-controls'));
    toggle.onclick = () => {
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded', String(!panel.hidden));
      if (panel === numbers && !panel.hidden) renderNumbers();
    };
  }
  const audio = hasAudio ? card.querySelector('audio') : null;
  if (hasAudio) bindListeningAudio(card.querySelector('.cet-player'), level, length, setId);

  if (audio) {
    let loopA = null, loopB = null;
    const loopRange = card.querySelector('.cet-loop-range');
    const stamp = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
    const refreshLoop = () => {
      card.querySelector('[aria-controls="cet-loop"]').classList.toggle('looping',loopB !== null);
      loopRange.textContent = loopA === null ? '未设置' : loopB === null ? `A ${stamp(loopA)}` : `${stamp(loopA)} → ${stamp(loopB)}`;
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
  else transcriptHost.closest('details').addEventListener('toggle', () => fetch(exam.analysis)
    .then(response => { if (!response.ok) throw new Error(); return response.json(); })
    .then(pages => { if (body.isConnected) transcriptHost.innerHTML = transcriptHTML(extractTranscripts(pages)); })
    .catch(() => { if (body.isConnected) transcriptHost.innerHTML = '<p class="cet-transcript-empty">听力原文暂不可用。</p>'; }), {once:true});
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
  const numbers = card.querySelector('#cet-numbers');
  const progress = card.querySelector('.cet-listening-progress');
  const answered = card.querySelector('.cet-answered');
  let lastCount;
  function updateProgress() {
    const attempt = active(saved);
    const count = questions.filter(item => attempt.answers[item]).length;
    const status = `已答 ${count} / ${questions.length}${attempt.graded ? ' · 已交卷' : ''}`;
    if (answered.textContent !== status) answered.textContent = status;
    if (count !== lastCount) {
      progress.innerHTML = progressStrip(count, questions.length);
      lastCount = count;
    }
    if (!numbers.hidden) renderNumbers();
  }
  function renderNumbers() {
    const attempt = active(saved);
    numbers.innerHTML = answerDots(questions.length, {
      current: questions.indexOf(i),
      answers: questions.map(item => attempt.answers[item]),
      key: questions.map(item => exam.answers[item]).join(''),
      graded: attempt.graded
    });
    bindDots(numbers, dot => {
      move(questions[dot]);
      numbers.querySelector('.current').focus({preventScroll:true});
    });
  }
  function draw() {
    const attempt = active(saved);
    const position = questions.indexOf(i);
    jump.value = String(i);
    updateProgress();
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
    if (attempt.graded) renderListeningResult(result, level, exam.answers, attempt, questions, retry, setId);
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
    else { message.textContent = ''; updateProgress(); }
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
