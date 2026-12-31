import { draftTimeKey } from './peer-cet.mjs';
import { fetchJSON } from './resources.mjs';
import { formatCetPage } from './cet-format.mjs';
import { player, reader, bindPlayers } from './cet-reader.mjs';
import {
  bindListeningAudio, clearListeningAnswers, listeningProgress,
  renderListeningResult, updateListeningProgress
} from './cet-listening-progress.mjs';
import { toast } from './feedback.mjs';
import { transcriptHTML, followTranscript } from './cet-transcript.mjs';
const sets = {
  cet4: {
    title: '四级 · 校园生活', file: 'library',
    transcript: 'The university library will open an hour later than usual on Friday because staff need to replace the lights. Students who only want to return books can still use the box beside the east entrance. The repair work will finish before noon.',
    questions: [
      ['Why will the library open late?', ['The staff are attending a meeting.', 'The lights need replacing.', 'New books are arriving.', 'The east entrance is closed.'], 1, '开馆延迟的原因是工作人员要更换灯具。'],
      ['How can students return books before the library opens?', ['Visit the main desk.', 'Wait until noon.', 'Use the box near the east entrance.', 'Leave them in a classroom.'], 2, '录音提到东入口旁的还书箱仍然可用。']
    ],
    prompt: 'How can college students make better use of their time? Give an example from campus life.', words: '120–180',
    online: 'https://cet4.koolearn.com/20230621/892001.html', onlineTitle: '大学生的时间安排',
    source: 'Benjamin Franklin · The Way to Wealth', url: 'https://www.gutenberg.org/files/43855/old/43855-h/43855-h.htm',
    model: [
      'At college, an empty hour between classes can disappear surprisingly quickly. I used to spend that hour looking at my phone and then complain that I had no time to read. What helped me was giving just one of those hours a clear purpose.',
      'Every Tuesday, I now meet a classmate at the library after lunch. We each bring a book and read for half an hour. Before leaving, we tell each other about one idea we would like to remember. Knowing that my friend is waiting makes it easier to keep the appointment.',
      'There is still room in my week for games and long conversations. Planning a small part of my day simply gives me a choice about where my time goes. A reading habit that once seemed impossible now fits between lunch and my next lecture.'
    ]
  },
  cet6: {
    title: '六级 · 研究与论证', file: 'survey',
    transcript: 'A research team found that students who cycled to class reported higher levels of concentration. Before recommending cycling to everyone, the team examined an important detail. Most cyclists lived close to campus and slept longer than students who took the bus. The researchers therefore plan to compare students with similar sleep schedules in their next study.',
    questions: [
      ['Why did the researchers hesitate to recommend cycling?', ['Cyclists refused to answer the survey.', 'Bus routes had recently changed.', 'Cyclists attended fewer classes.', 'Sleep differences might explain the finding.'], 3, '骑车组也睡得更久，单凭这次调查难以判断专注力差异来自哪一个因素。'],
      ['What will the next study do?', ['Compare students with similar sleep schedules.', 'Ask every student to cycle.', 'Measure the distance between bus stops.', 'Exclude students who live near campus.'], 0, '下一步会比较睡眠安排相近的学生，减少睡眠差异的影响。']
    ],
    prompt: 'Discuss how university students can combine reading with practical experience to improve their judgment.', words: '150–200',
    online: 'https://cq.xdf.cn/dxks/cet/201506/148211416_7.html', onlineTitle: '用实践检验知识',
    source: 'Francis Bacon · Of Studies', url: 'https://en.wikisource.org/wiki/The_Essays_of_Francis_Bacon/L_Of_Studies',
    model: [
      'A book can give a student a reason to expect something to happen. Experience gives that expectation a demanding test. University courses are particularly valuable when students have time to move between the two and explain why their first predictions sometimes fail.',
      'Consider a student who reads that shorter queues make public services easier to use. She might suggest opening another desk at the campus clinic. After spending a morning there, however, she may discover that most visitors are waiting for directions, while the nurse at the existing desk has time to spare. A sign at the entrance would cost less and might solve the actual problem. Reading gave her a question worth asking. Observation helped her choose an answer that suited the people involved.',
      'Students can develop this habit by writing down a prediction before a placement and revisiting it afterwards. Recording the difference forces them to identify which assumptions held and which need revision. Over time, that small discipline makes both their reading and their practical decisions more thoughtful.'
    ]
  }
};

export const examPapers = {
  cet4: { title: '四级第一套', date: '2024.12', set: '1',
    paper: './cet-content/451a0a9470c043cd6e54.json',
    analysis: './cet-content/f7bb689ec7f373f756a0.json',
    answers: 'DACBDABBCDBDAACBCACADCDAB' },
  cet6: { title: '六级第二套', date: '2024.12', set: '2',
    paper: './cet-content/8f92a3530cdb47948105.json',
    analysis: './cet-content/7f83bc156ee56d87281f.json',
    answers: 'ACABDCDBABBDCCADCBACBADDA' }
};

function examHTML(id) {
  const exam = examPapers[id];
  const path = './cet-papers/' + id;
  return `<section class="card" data-activity="paper"><h2>2024 年 12 月 · ${exam.title}</h2>
    ${reader('阅读真题试卷', exam.paper, true)}
    <h3>真题听力</h3>${player('真题配套听力', path+'/listening.mp3')}
    <details><summary>听力答题卡（25 题）</summary><p>对照试卷 Part II 选择答案，再交卷查看正确题数。</p>
    <form id="exam-sheet"><div class="answer-grid">${Array.from(exam.answers, (_, i) =>
      `<label class="cet-answer-cell"><span>${i + 1}</span><select required name="q${i}" aria-label="第 ${i + 1} 题"><option value="">—</option>${['A','B','C','D'].map(letter => `<option>${letter}</option>`).join('')}</select></label>`).join('')}</div>
    <button class="btn primary" type="submit">提交听力答案</button> <button class="btn" type="reset">重新作答</button>
    <div class="cet-results"><p role="status" class="cet-result"></p><div class="cet-review-list"></div></div></form></details>
    ${reader('阅读作文范文、听力原文与解析', exam.analysis, true)}
    <small><a href="https://github.com/0609x/CET46-Resources/tree/0739f9810cc5884c4b0f7d2804343725296f1e94">资料来源 · CET46-Resources</a></small></section>`;
}

function bindExamSheet(form, level, key) {
  const result = form.querySelector('.cet-results');
  const audio = form.closest('section').querySelector('.cet-player');
  const setId = examPapers[level].paper.split('/').pop().replace(/\.json$/, '');
  bindListeningAudio(audio, level, key.length, setId);
  const questions = [...key].map((_, i) => i);
  const choices = questions.map(i => form.elements['q' + i]);
  function show(saved) {
    choices.forEach((field, i) => {
      field.value = saved.answers[i];
      field.disabled = saved.graded;
    });
    form.querySelector('[type=submit]').hidden = saved.graded;
    if (saved.graded) renderListeningResult(result, level, key, saved, questions, false, setId);
    else {
      result.querySelector('[role=status]').textContent = '';
      result.querySelector('.cet-review-list').replaceChildren();
    }
  }
  const saved = listeningProgress(level, key.length, setId);
  show(saved);
  form.closest('details').open = saved.answers.some(Boolean);
  form.onchange = event => {
    const i = choices.indexOf(event.target);
    if (i === -1) return;
    show(updateListeningProgress(level, key.length, progress => {
      if (!progress.graded) progress.answers[i] = event.target.value;
    }, setId));
  };
  form.onreset = event => {
    event.preventDefault();
    show(updateListeningProgress(level, key.length, progress => {
      clearListeningAnswers(progress);
      clearListeningAnswers(progress.retry);
    }, setId));
  };
  form.onsubmit = event => {
    event.preventDefault();
    const current = updateListeningProgress(level, key.length, progress => {
      progress.graded = progress.answers.every(Boolean);
    }, setId);
    audio.querySelector('audio').pause();
    show(current);
  };
}

// The two featured papers have the full Part IV on a single page. Reuse
// the reader and keep the complete document links available if loading fails.
async function loadTranslation(host, paper) {
  if (host.dataset.ready) return;
  host.dataset.ready = 'true';
  host.textContent = '正在读取翻译真题…';
  try {
    const pages = await fetchJSON(paper);
    const heading = /Part\s*IV\s+Translation/i;
    const text = pages.find(page => heading.test(page.text))?.text;
    if (!text) throw new Error('缺少翻译题');
    host.innerHTML = formatCetPage(text.slice(text.search(heading)));
  } catch {
    delete host.dataset.ready;
    host.innerHTML = '<p role="alert">题目暂时无法显示，可打开完整试卷查看。</p><button class="btn" type="button">重试</button>';
    host.querySelector('button').onclick = () => loadTranslation(host, paper);
  }
}

export function mountPractice(panel, id) {
  const set = sets[id];
  const activities = [['paper','真题听力'],['listen','模拟听力'],['write','写作'],['translate','翻译']];
  const locationKey = new URL('./', location.href).pathname + ':' + id;
  const activityKey = 'zhixing-cet-activity:' + locationKey;
  panel.innerHTML = `<div class="cet-workbench">
    <nav class="cet-activity-list" aria-label="练习目录">${activities.map(([key,label]) =>
      `<button type="button" class="btn" data-open-activity="${key}">${label}</button>`).join('')}</nav>
    ${examHTML(id)}<section class="card" data-activity="listen"><h2>${set.title}</h2><p>原创模拟 · 合成语音。听完短文后作答，每题 1 分。</p>
    ${player('英语听力短文', './assets/cet/'+set.file+'.wav')}
    <div class="cet-loop-controls ui-card"><span class="ui-chip">A-B 复听</span>
      <button class="ui-btn small" type="button" data-practice-a>设 A</button>
      <span class="cet-loop-range">未设置</span>
      <button class="ui-btn small" type="button" data-practice-b>设 B</button>
      <button class="ui-btn small" type="button" data-practice-clear>清除</button></div>
    <form class="cet-question">${set.questions.map(([stem, options], i) => `<fieldset><legend><span class="cet-question-index">${i + 1}</span><span lang="en">${stem}</span></legend>${options.map((option, j) => `<label lang="en"><input required name="q${i}" type="radio" value="${j}"><span class="cet-letter">${String.fromCharCode(65+j)}</span><span>${option}</span></label>`).join('')}<p data-feedback hidden></p></fieldset>`).join('')}
    <button class="btn primary">提交判分</button> <button class="btn" type="reset">重新作答</button><p role="status"></p></form>
    <details class="cet-transcript"><summary>听力原文 · 逐句定位</summary>
      <p class="cet-transcript-note">位置按文本长度估算，仅供跟读参考。</p>
      <div class="cet-transcript-body">${transcriptHTML([set.transcript.split(/(?<=[.!?])\s+/)])}</div></details></section>
    <section class="card" data-activity="write"><h2>写作练习</h2><p lang="en">${set.prompt}</p><label for="draft">我的作文（建议 ${set.words} 词）</label><textarea id="draft" lang="en" rows="7"></textarea>
    <details><summary>查看参考范文</summary><article>${set.model.map(p => `<p lang="en">${p}</p>`).join('')}</article><p>本站练习范文，立意参考 <a href="${set.url}">${set.source}</a>。</p><p>同主题网络范文：<a href="${set.online}">新东方 · ${set.onlineTitle}</a></p></details></section>
    <section class="card" data-activity="translate">
      <h2>2024 年 12 月 · ${examPapers[id].title}</h2>
      <div class="cet-translation cet-prose"></div>
      ${reader('阅读完整试卷', examPapers[id].paper, true)}
      ${reader('阅读参考译文与解析', examPapers[id].analysis, true)}
    </section></div>`;
  const buttons = panel.querySelectorAll('[data-open-activity]');
  function selectActivity(key) {
    if (key === 'translate') loadTranslation(panel.querySelector('.cet-translation'), examPapers[id].paper);
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.openActivity === key));
    for (const section of panel.querySelectorAll('[data-activity]')) {
      section.hidden = section.dataset.activity !== key;
      if (section.hidden) section.querySelector('audio')?.pause();
    }
  }
  for (const button of buttons) button.onclick = () => {
    const key = button.dataset.openActivity;
    panel.closest('.cet-section').querySelector('[data-mini-close]')?.click();
    selectActivity(key);
    try { sessionStorage.setItem(activityKey, key); } catch {}
  };
  let current;
  try { current = sessionStorage.getItem(activityKey); } catch {}
  selectActivity(activities.some(([key]) => key === current) ? current : 'paper');
  bindPlayers(panel);
  const practiceAudio = panel.querySelector('.cet-loop-controls')?.closest('section')?.querySelector('audio');
  if (practiceAudio) {
    let loopA = null, loopB = null;
    const range = panel.querySelector('.cet-loop-range');
    const stamp = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
    const refresh = () => { range.textContent = loopA === null || loopB === null ? '未设置' : `${stamp(loopA)} → ${stamp(loopB)}`; };
    panel.querySelector('[data-practice-a]').onclick = () => { loopA = practiceAudio.currentTime; if (loopB !== null && loopB <= loopA) loopB = null; refresh(); toast('已设置 A 点'); };
    panel.querySelector('[data-practice-b]').onclick = () => {
      if (loopA === null) { toast('请先设置 A 点'); return; }
      if (practiceAudio.currentTime <= loopA) { toast('B 点需要在 A 点之后', 'danger'); return; }
      loopB = practiceAudio.currentTime; refresh(); toast('已设置 B 点，将循环这一段');
    };
    panel.querySelector('[data-practice-clear]').onclick = () => { loopA = loopB = null; refresh(); };
    practiceAudio.addEventListener('timeupdate', () => {
      if (loopA !== null && loopB !== null && practiceAudio.currentTime >= loopB) practiceAudio.currentTime = loopA;
    });
    const transcriptBody = panel.querySelector('.cet-transcript-body');
    followTranscript(practiceAudio,transcriptBody);
    transcriptBody.onclick = event => {
      const button = event.target.closest('[data-transcript-at]');
      if (!button) return;
      if (!Number.isFinite(practiceAudio.duration)) { toast('音频尚未加载完成，请稍后再试。'); return; }
      practiceAudio.currentTime = Number(button.dataset.transcriptAt) * practiceAudio.duration;
      practiceAudio.play().catch(() => {});
    };
  }
  const draft = panel.querySelector('textarea');
  const key = 'zhixing-cet-draft:' + new URL('./', location.href).pathname + ':' + id;
  try { draft.value = localStorage.getItem(key) ?? localStorage.getItem('zhixing-cet-draft:' + new URL('./index.html', location.href).pathname + ':' + id) ?? localStorage.getItem('zhixing-cet-draft:' + new URL('./cet.html', location.href).pathname + ':' + id) ?? ''; } catch {}
  draft.oninput = () => { try { localStorage.setItem(key, draft.value); localStorage.setItem(draftTimeKey(id), String(Date.now())); } catch {} };
  bindExamSheet(panel.querySelector('#exam-sheet'), id, examPapers[id].answers);
  const form = panel.querySelector('form:not(#exam-sheet)');
  const feedback = form.querySelectorAll('[data-feedback]');
  function clearResult() {
    feedback.forEach(p => { p.hidden = true; });
    for (const label of form.querySelectorAll('label[data-state]')) delete label.dataset.state;
    form.querySelector('[role=status]').textContent = '';
  }
  form.onchange = clearResult;
  form.onreset = clearResult;
  form.onsubmit = event => {
    event.preventDefault();
    let score = 0;
    set.questions.forEach(([, options, answer, explanation], i) => {
      const field = form.elements['q' + i];
      const correct = field.value === String(answer);
      if (correct) score++;
      const fieldset = form.querySelector(`input[name="q${i}"]`)?.closest('fieldset');
      for (const label of fieldset ? fieldset.querySelectorAll('label') : []) {
        const value = Number(label.querySelector('input').value);
        if (value === answer) label.dataset.state = 'correct';
        else if (value === Number(field.value)) label.dataset.state = 'wrong';
        else delete label.dataset.state;
      }
      feedback[i].textContent = (correct ? '答对了。' : '正确答案为 ' + String.fromCharCode(65 + answer) + '（' + options[answer] + '）。') + explanation;
      feedback[i].hidden = false;
    });
    form.querySelector('[role=status]').textContent = `听力得分 ${score} / ${set.questions.length}`;
  };
}
