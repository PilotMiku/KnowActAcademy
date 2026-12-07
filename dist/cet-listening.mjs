import { esc, icon } from './ui.mjs';
import { bindPlayers, player } from './cet-reader.mjs';
import { examPapers } from './cet.mjs';
import { listeningOptions } from './cet-listening-options.mjs';

function storageKey(level) {
  return 'zhixing-cet-listening:' + new URL('./',location.href).pathname + ':2024-12:' + level;
}

function progress(level) {
  let data;
  try { data = JSON.parse(localStorage.getItem(storageKey(level))); } catch {}
  return {
    index: Number.isInteger(data?.index) && data.index >= 0 && data.index < 25 ? data.index : 0,
    answers: Array.from({length:25}, (_,i) => /^[A-D]$/.test(data?.answers?.[i]) ? data.answers[i] : ''),
    time: Number.isFinite(data?.time) ? Math.max(0,data.time) : 0,
    rate: [0.5,0.75,1,1.25,1.5,1.75,2].includes(data?.rate) ? data.rate : 1,
    graded: data?.graded === true
  };
}

export function listeningEntry(level) {
  const saved = progress(level);
  const action = saved.index || saved.time || saved.answers.some(Boolean) ? '继续听力' : '开始听力';
  const answered = saved.answers.filter(Boolean).length;
  return `<section class="card cet-feature"><div><p class="cet-feature-type">${icon('exam',17)} 真题听力</p>
    <h2>2024 年 12 月 · ${examPapers[level].title}</h2>
    <p class="cet-feature-progress">${answered ? '已答 ' + answered + ' / 25 题' : '25 道选择题'} · ${saved.graded ? '已交卷' : '自动判分'}</p></div>
    <a class="btn primary" href="#/cet?level=${level}&view=listening">${action} ${icon('arrow',16)}</a></section>`;
}

export function mountListening(body, level, entries) {
  const exam = examPapers[level], options = listeningOptions[level], saved = progress(level);
  const path = './cet-papers/' + level + '/listening.mp3';
  const tracks = entries.filter(e=>e.level===level && e.audio && e.audio!==path)
    .sort((a,b)=>b.date.localeCompare(a.date) || a.name.localeCompare(b.name,'zh'));
  body.innerHTML = `<section class="card cet-listening"><h2>2024 年 12 月 · ${exam.title}</h2>
    ${player(exam.title+'听力',path)}
    <div class="cet-question"></div><div class="flex cet-question-actions">
    <button class="btn" data-prev>上一题</button><label>跳题 <select aria-label="跳到听力题">${options.map((_,i)=>`<option value="${i}">第 ${i+1} 题</option>`).join('')}</select></label>
    <button class="btn primary" data-next>下一题</button><button class="btn" data-grade>交卷判分</button></div>
    <p role="status" class="cet-result"></p></section>
    <section class="card"><h2>其他真题录音</h2>${tracks.map(t=>`<details class="cet-other-track"><summary>${esc(t.name.replace(/\.mp3$/i,''))}</summary>${player(t.name,t.audio)}</details>`).join('')}</section>`;
  bindPlayers(body);
  const card = body.querySelector('.cet-listening'), audio = card.querySelector('audio');
  const rate = card.querySelector('.cet-player select'), jump = card.querySelector('[aria-label="跳到听力题"]');
  const letters = 'ABCD', result = card.querySelector('.cet-result');
  const save = () => { try { localStorage.setItem(storageKey(level),JSON.stringify(saved)); } catch {} };
  rate.value = String(saved.rate);
  audio.defaultPlaybackRate = audio.playbackRate = saved.rate;
  audio.addEventListener('loadedmetadata',()=>{ if (saved.time) audio.currentTime = Math.min(saved.time,audio.duration); },{once:true});
  rate.addEventListener('change',()=>{ saved.rate = Number(rate.value); save(); });
  audio.addEventListener('timeupdate',()=>{ if (!audio.seeking && audio.readyState && Math.abs(audio.currentTime-saved.time)>=1) { saved.time=audio.currentTime; save(); } });
  const rewind = document.createElement('button');
  rewind.type='button'; rewind.className='btn'; rewind.textContent='回听 10 秒';
  rewind.onclick=()=>{ if (audio.readyState) audio.currentTime=Math.max(0,audio.currentTime-10); };
  card.querySelector('.cet-play').after(rewind);
  function draw() {
    const i = saved.index;
    jump.value = String(i);
    card.querySelector('.cet-question').innerHTML = `<fieldset><legend>第 ${i+1} / 25 题</legend>${options[i].map((option,j)=>
      `<label lang="en"><input type="radio" name="listening-answer" value="${letters[j]}" ${saved.answers[i]===letters[j]?'checked':''}><span class="cet-letter">${letters[j]}</span><span>${esc(option)}</span></label>`).join('')}</fieldset>`;
    card.querySelector('[data-prev]').disabled = i===0;
    card.querySelector('[data-next]').disabled = i===24;
    if (saved.graded) {
      const score=saved.answers.filter((a,j)=>a===exam.answers[j]).length;
      result.textContent=`全卷答对 ${score} / 25 题。本题正确答案 ${exam.answers[i]}。`;
    } else result.textContent='';
  }
  function move(i) { saved.index=i; save(); draw(); }
  card.querySelector('[data-prev]').onclick=()=>move(saved.index-1);
  card.querySelector('[data-next]').onclick=()=>move(saved.index+1);
  jump.onchange=()=>move(Number(jump.value));
  card.querySelector('.cet-question').onchange=event=>{
    saved.answers[saved.index]=event.target.value; saved.graded=false; result.textContent=''; save();
  };
  card.querySelector('[data-grade]').onclick=()=>{
    const missing=saved.answers.indexOf('');
    if(missing!==-1){ move(missing); result.textContent='请完成本题后交卷。'; return; }
    saved.graded=true; save(); draw();
  };
  for (const track of body.querySelectorAll('.cet-other-track')) track.ontoggle=()=>{ if(!track.open) track.querySelector('audio').pause(); };
  draw();
}
