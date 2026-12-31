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
  return `<section class="cet-feature"><div>
    <h2>${esc(title)}</h2>
    <p class="cet-feature-progress">${answered ? '已答 ' + answered + ' / ' + answers.length + ' 题' : answers.length + ' 道选择题'} · ${saved.graded ? '已交卷' : '自动判分'}</p></div>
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
  body.innerHTML = `<div class="cet-listening">
    <div class="cet-listening-column">
    <section class="card cet-listening-main">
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
    <div class="cet-question"></div><div class="flex cet-question-actions">
    <div class="cet-transport"></div>
    <div class="listening-button-group"><button class="btn" type="button" data-prev>上一题</button>
    <button class="btn primary" type="button" data-next>下一题</button></div></div>
    <p class="cet-answer-feedback"></p>
    <div class="cet-results"><p role="status" class="cet-result"></p><div class="cet-review-list"></div></div>
    <p class="cet-exam-source">答案来源：${esc(set.source)}</p>
    </section>
    <details class="card cet-transcript"><summary>听力原文 · 逐句定位</summary>
      <p class="cet-transcript-note">${hasAudio ? '位置按文本长度估算，仅供跟读参考；耳机精听请以音频为准。' : '本套未提供配套录音，以下为文字原文，可直接按题目作答并判分。'}</p>
      <div class="cet-transcript-body"><p class="cet-transcript-empty">正在读取听力原文…</p></div></details>
    </div><aside class="cet-listening-side">
    <section class="card cet-sheet">
      <div class="cet-sheet-head"><button class="text-btn" type="button" aria-controls="cet-numbers" aria-expanded="false">答题卡 ${icon('chevron',13)}</button>
      <label>跳题 <select aria-label="跳到听力题">${questions.map(i => `<option value="${i}">第 ${i + 1} 题</option>`).join('')}</select></label></div>
      <div id="cet-numbers" hidden><div class="cet-dot-host"></div>
        <button class="btn primary" type="button" data-grade>交卷判分</button>
        <div class="cet-grade-confirm" hidden><p>确认提交本次作答并查看结果？</p>
          <button class="btn" type="button" data-cancel-grade>继续检查</button>
          <button class="btn primary" type="button" data-confirm-grade>确认交卷</button></div>
        <button class="btn" type="button" data-reset hidden>${retry ? '重新做本组错题' : '重新作答'}</button>
      </div>
    </section>
    ${level === 'cet6' ? latestListening() + recordingArchive() : ''}
    <section class="card"><h2>其他真题录音</h2>${tracks.map(item => `<details class="cet-other-track"><summary>${esc(item.name.replace(/\.mp3$/i, ''))}</summary>${player(item.name, item.audio)}</details>`).join('')}</section>
    </aside></div>`;
  bindPlayers(body);
  bindRecordings(body);
  const card = body.querySelector('.cet-listening');
  const numbers = card.querySelector('#cet-numbers');
  const sheetControls = card.querySelectorAll('[aria-controls="cet-numbers"]');
  const wide = matchMedia('(min-width: 901px)');
  const showSheet = open => {
    numbers.hidden = !open;
    for (const button of sheetControls) button.setAttribute('aria-expanded', String(open));
    if (open) {
      renderNumbers();
      numbers.closest('.cet-sheet').scrollIntoView({block:'nearest'});
    }
  };
  numbers.hidden = !wide.matches;
  for (const button of sheetControls) {
    button.setAttribute('aria-expanded', String(!numbers.hidden));
    button.onclick = () => showSheet(numbers.hidden);
  }
  const audio = hasAudio ? card.querySelector('audio') : null;
  if (hasAudio) bindListeningAudio(card.querySelector('.cet-player'), level, length, setId);

  if (audio) {
    const loop = card.querySelector('#cet-loop');
    const control = card.querySelector('[aria-controls="cet-loop"]');
    control.onclick = () => {
      loop.hidden = !loop.hidden;
      control.setAttribute('aria-expanded', String(!loop.hidden));
    };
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
  const confirm = card.querySelector('.cet-grade-confirm');
  if (audio) {
    const rewind = document.createElement('button');
    rewind.type = 'button'; rewind.className = 'btn'; rewind.textContent = '回听 10 秒';
    rewind.onclick = () => { if (audio.readyState) audio.currentTime = Math.max(0, audio.currentTime - 10); };
    // Keep the original media element, seek slider and event handlers.
    card.querySelector('.cet-transport').append(rewind, card.querySelector('.cet-play'));
  }
  let i = start;
  function change(update) {
    saved = updateListeningProgress(level, length, progress => update(active(progress), progress), setId);
  }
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
    const host = numbers.querySelector('.cet-dot-host');
    host.innerHTML = answerDots(questions.length, {
      current: questions.indexOf(i),
      answers: questions.map(item => attempt.answers[item]),
      key: questions.map(item => exam.answers[item]).join(''),
      graded: attempt.graded
    });
    bindDots(host, dot => {
      move(questions[dot]);
      if (wide.matches) host.querySelector('.current').focus({preventScroll:true});
      else {
        showSheet(false);
        question.querySelector('legend').focus({preventScroll:true});
      }
    });
  }
  function draw() {
    const attempt = active(saved);
    const position = questions.indexOf(i);
    jump.value = String(i);
    updateProgress();
    const legend = retry ? `第 ${i + 1} 题 · 错题 ${position + 1} / ${questions.length}` : `第 ${i + 1} / ${length} 题`;
    question.innerHTML = `<fieldset ${attempt.graded ? 'disabled' : ''}><legend tabindex="-1">${legend}</legend>${options[i].map((option, j) => {
      const letter = 'ABCD'[j];
      const state = attempt.graded
        ? (letter === exam.answers[i] ? ' data-state="correct"' : attempt.answers[i] === letter ? ' data-state="wrong"' : '')
        : '';
      return `<label lang="en"${state}><input type="radio" name="listening-answer" value="${letter}" ${attempt.answers[i] === letter ? 'checked' : ''}><span class="cet-letter">${letter}</span><span>${esc(option)}</span></label>`;
    }).join('')}</fieldset>`;
    previous.disabled = position === 0;
    const last = position === questions.length - 1;
    next.textContent = last ? attempt.graded ? '查看结果' : '核对交卷' : '下一题';
    confirm.hidden = true;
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
    question.scrollIntoView({block:'nearest'});
  }
  previous.onclick = () => move(questions[questions.indexOf(i) - 1]);
  next.onclick = () => {
    const target = questions[questions.indexOf(i) + 1];
    if (target !== undefined) move(target);
    else if (active(saved).graded) result.scrollIntoView({block:'start'});
    else showSheet(true);
  };
  jump.onchange = () => move(Number(jump.value));
  question.onchange = event => {
    change(attempt => {
      if (!attempt.graded) {
        attempt.answers[i] = event.target.value;
        attempt.index = i;
      }
    });
    if (active(saved).graded) draw();
    else { confirm.hidden = true; grade.hidden = false; message.textContent = ''; updateProgress(); }
  };
  grade.onclick = () => {
    const missing = questions.find(index => !active(saved).answers[index]);
    if (missing !== undefined) {
      move(missing);
      message.textContent = '请完成本题后交卷。';
    } else {
      grade.hidden = true;
      confirm.hidden = false;
      confirm.querySelector('[data-confirm-grade]').focus();
    }
  };
  confirm.querySelector('[data-cancel-grade]').onclick = () => {
    confirm.hidden = true;
    grade.hidden = false;
    grade.focus();
  };
  confirm.querySelector('[data-confirm-grade]').onclick = () => {
    change(attempt => { attempt.graded = questions.every(index => attempt.answers[index]); });
    if (!active(saved).graded) { draw(); grade.click(); return; }
    audio?.pause();
    draw();
    result.scrollIntoView({block:'nearest'});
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
