import { esc, icon } from './ui.mjs';
import { bindPlayers, player } from './cet-reader.mjs';
import { examPapers } from './cet.mjs';
import { listeningOptions } from './cet-listening-options.mjs';

import {
  bindListeningAudio, clearListeningAnswers, listeningProgress, listeningURL,
  renderListeningResult, updateListeningProgress, wrongListeningQuestions
} from './cet-listening-progress.mjs';

export function listeningEntry(level) {
  const saved = listeningProgress(level, examPapers[level].answers.length);
  const action = saved.graded ? '查看听力结果' : saved.index || saved.time || saved.answers.some(Boolean) ? '继续听力' : '开始听力';
  const answered = saved.answers.filter(Boolean).length;
  return `<section class="card cet-feature"><div><p class="cet-feature-type">${icon('exam',17)} 真题听力</p>
    <h2>2024 年 12 月 · ${examPapers[level].title}</h2>
    <p class="cet-feature-progress">${answered ? '已答 ' + answered + ' / 25 题' : '25 道选择题'} · ${saved.graded ? '已交卷' : '自动判分'}</p></div>
    <a class="btn primary" href="#/cet?level=${level}&view=listening">${action} ${icon('arrow',16)}</a></section>`;
}

export function mountListening(body, level, entries) {
  const exam = examPapers[level], options = listeningOptions[level], length = options.length;
  const query = new URLSearchParams(location.hash.split('?')[1]);
  let saved = listeningProgress(level, length);
  const wrong = saved.graded ? wrongListeningQuestions(exam.answers, saved.answers) : [];
  const retry = query.get('retry') === '1' && wrong.length > 0;
  const questions = retry ? wrong : options.map((_, i) => i);
  const active = progress => retry ? progress.retry : progress;
  const q = Number(query.get('q')) - 1;
  const start = questions.includes(q) ? q
    : questions.includes(active(saved).index) ? active(saved).index : questions[0];
  const path = './cet-papers/' + level + '/listening.mp3';
  const tracks = entries.filter(e=>e.level===level && e.audio && e.audio!==path)
    .sort((a,b)=>b.date.localeCompare(a.date) || a.name.localeCompare(b.name,'zh'));
  body.innerHTML = `<section class="card cet-listening"><h2>2024 年 12 月 · ${exam.title}${retry ? ' · 错题重做' : ''}</h2>
    ${retry ? `<a class="text-btn" href="${listeningURL(level)}">← 返回整套结果</a>` : ''}
    ${player(exam.title+'听力',path)}
    <div class="cet-question"></div><div class="flex cet-question-actions">
    <button class="btn" type="button" data-prev>上一题</button>
    <label>跳题 <select aria-label="跳到听力题">${questions.map(i=>`<option value="${i}">第 ${i+1} 题</option>`).join('')}</select></label>
    <button class="btn primary" type="button" data-next>下一题</button>
    <button class="btn" type="button" data-grade>交卷判分</button>
    <button class="btn" type="button" data-reset hidden>${retry ? '重新做本组错题' : '重新作答'}</button></div>
    <p class="cet-answer-feedback"></p>
    <div class="cet-results"><p role="status" class="cet-result"></p><div class="cet-review-list"></div></div>
    </section>
    <section class="card"><h2>其他真题录音</h2>${tracks.map(t=>`<details class="cet-other-track"><summary>${esc(t.name.replace(/\.mp3$/i,''))}</summary>${player(t.name,t.audio)}</details>`).join('')}</section>`;
  bindPlayers(body);
  const card = body.querySelector('.cet-listening'), audio = card.querySelector('audio');
  bindListeningAudio(card.querySelector('.cet-player'), level, length);
  const jump = card.querySelector('[aria-label="跳到听力题"]');
  const question = card.querySelector('.cet-question');
  const result = card.querySelector('.cet-results');
  const message = result.querySelector('[role=status]');
  const previous = card.querySelector('[data-prev]'), next = card.querySelector('[data-next]');
  const grade = card.querySelector('[data-grade]'), reset = card.querySelector('[data-reset]');
  const rewind = document.createElement('button');
  rewind.type='button'; rewind.className='btn'; rewind.textContent='回听 10 秒';
  rewind.onclick=()=>{ if (audio.readyState) audio.currentTime=Math.max(0,audio.currentTime-10); };
  card.querySelector('.cet-play').after(rewind);
  let i = start;
  function change(update) {
    saved = updateListeningProgress(level, length, progress => update(active(progress), progress));
  }
  function draw() {
    const attempt = active(saved);
    const position = questions.indexOf(i);
    jump.value = String(i);
    const legend = retry ? `第 ${i+1} 题 · 错题 ${position+1} / ${questions.length}` : `第 ${i+1} / ${length} 题`;
    question.innerHTML = `<fieldset ${attempt.graded?'disabled':''}><legend>${legend}</legend>${options[i].map((option,j)=>{
      const letter = 'ABCD'[j];
      return `<label lang="en"><input type="radio" name="listening-answer" value="${letter}" ${attempt.answers[i]===letter?'checked':''}><span class="cet-letter">${letter}</span><span>${esc(option)}</span></label>`;
    }).join('')}</fieldset>`;
    previous.disabled = position===0;
    next.disabled = position===questions.length-1;
    grade.hidden = attempt.graded;
    reset.hidden = !attempt.graded;
    card.querySelector('.cet-answer-feedback').textContent = attempt.graded ? `本题正确答案 ${exam.answers[i]}。` : '';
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
  previous.onclick = () => move(questions[questions.indexOf(i)-1]);
  next.onclick = () => move(questions[questions.indexOf(i)+1]);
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
    change(attempt => {
      attempt.graded = questions.every(index => attempt.answers[index]);
    });
    const missing = questions.find(index => !active(saved).answers[index]);
    if (missing !== undefined) {
      move(missing);
      message.textContent = '请完成本题后交卷。';
    } else { audio.pause(); draw(); }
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
    question.scrollIntoView({block:'nearest'});
    jump.focus({preventScroll:true});
  });
  for (const track of body.querySelectorAll('.cet-other-track')) track.ontoggle=()=>{ if(!track.open) track.querySelector('audio').pause(); };
  draw();
}
