const rates = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const fallback = new Map();

function storageKey(level, setId = '') {
  return 'zhixing-cet-listening:' + new URL('./', location.href).pathname + ':' + (setId || level);
}

function answersOf(value, length) {
  return Array.from({length}, (_, i) => /^[A-D]$/.test(value?.[i]) ? value[i] : '');
}

function indexOf(value, length) {
  return Number.isInteger(value) && value >= 0 && value < length ? value : 0;
}

export function listeningProgress(level, length, setId = '') {
  const key = storageKey(level, setId);
  let data = fallback.get(key);
  if (!data) {
    try { data = JSON.parse(localStorage.getItem(key)); } catch {}
  }
  const answers = answersOf(data?.answers, length);
  const retry = data?.retry;
  return {
    index: indexOf(data?.index, length),
    answers,
    time: Number.isFinite(data?.time) ? Math.max(0, data.time) : 0,
    rate: rates.includes(data?.rate) ? data.rate : 1,
    graded: data?.graded === true && answers.every(Boolean),
    retry: {
      index: indexOf(retry?.index, length),
      answers: answersOf(retry?.answers, length),
      graded: retry?.graded === true
    }
  };
}

export function updateListeningProgress(level, length, change, setId = '') {
  const key = storageKey(level, setId);
  const next = listeningProgress(level, length, setId);
  change(next);
  next.updatedAt = Date.now();
  next.level = level;
  try {
    localStorage.setItem(key, JSON.stringify(next));
    fallback.delete(key);
  } catch { fallback.set(key, next); }
  return next;
}

export function wrongListeningQuestions(key, answers, questions = [...key].map((_, i) => i)) {
  return questions.filter(i => answers[i] !== key[i]);
}

export function clearListeningAnswers(result) {
  result.answers.fill('');
  result.graded = false;
  result.index = 0;
}

export function listeningURL(level, params = {}) {
  return '#/cet?' + new URLSearchParams({level, view:'listening', ...params});
}

export function renderListeningResult(root, level, key, saved, questions, retry = false, setId = '') {
  const route = { set:setId, ...(retry ? {retry:'1'} : {}) };
  const wrong = wrongListeningQuestions(key, saved.answers, questions);
  const status = root.querySelector('[role=status]');
  const details = root.querySelector('.cet-review-list');
  status.textContent = retry
    ? `错题重做答对 ${questions.length - wrong.length} / ${questions.length} 题。`
    : `听力答对 ${questions.length - wrong.length} / ${questions.length} 题。`;
  details.innerHTML = wrong.length ? `<h3>${retry ? '仍需复习' : '错题回顾'}（${wrong.length} 题）</h3>
    <ul>${wrong.map(i => `<li><a class="text-btn" href="${listeningURL(level, {...route, q:i+1})}" data-review-question="${i}">第 ${i+1} 题</a><span class="cet-answer-compare">你的答案 <b class="cet-mark-wrong">${saved.answers[i] || '未答'}</b> · 正确答案 <b class="cet-mark-correct">${key[i]}</b></span></li>`).join('')}</ul>
    ${retry ? '' : `<a class="btn primary" href="${listeningURL(level,{...route, retry:'1'})}">只重做错题</a>`}` : '<p>全部答对。</p>';
}

export function bindListeningAudio(box, level, length, setId = '') {
  const audio = box.querySelector('audio'), speed = box.querySelector('select');
  const saved = listeningProgress(level, length, setId);
  speed.value = String(saved.rate);
  audio.defaultPlaybackRate = audio.playbackRate = saved.rate;
  audio.addEventListener('loadedmetadata', () => {
    const {time} = listeningProgress(level, length, setId);
    if (time && time < audio.duration) audio.currentTime = time;
  }, {once:true});

  let lastTime = saved.time;
  const storeTime = () => {
    if (!box.isConnected || !audio.readyState || audio.seeking || audio.currentTime === lastTime) return;
    lastTime = audio.currentTime;
    updateListeningProgress(level, length, progress => { progress.time = lastTime; }, setId);
  };
  audio.addEventListener('timeupdate', () => {
    if (Math.abs(audio.currentTime - lastTime) >= 1) storeTime();
  });
  audio.addEventListener('pause', storeTime);
  audio.addEventListener('seeked', storeTime);
  speed.addEventListener('change', () => {
    updateListeningProgress(level, length, progress => { progress.rate = Number(speed.value); }, setId);
  });
}
