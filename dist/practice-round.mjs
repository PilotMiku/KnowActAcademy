import { getBankIndex, isScorable } from './core.mjs';
import { dailyTarget } from './daily-target.mjs';
import { filterPracticeStatus } from './study-planning.mjs';
import { button, esc } from './ui.mjs';

export const METHOD_MIX_MODE = 'method-mix';

export function roundPicker(count, scoped, query) {
  const requested = query.has('batch') ? Number(query.get('batch')) : NaN;
  const size = Number.isSafeInteger(requested) && requested >= 0 ? requested : scoped ? 0 : 10;
  const choices = [5, 10, 20, 0];
  const custom = Number.isSafeInteger(size) && size > 0 && !choices.includes(size);
  return `<div class="round-picker"><label for="round-size">每组题量</label>
    <select id="round-size" class="input">
    ${choices.map(n => `<option value="${n}" ${size === n ? 'selected' : ''}>${n ? n+' 题' : '全部 · 连续练习'}</option>`).join('')}
    <option value="custom" ${custom ? 'selected' : ''}>自定义</option></select>
    <input id="round-custom" class="input" aria-label="自定义题量" type="number" required min="1" max="${Math.max(1,count)}" value="${custom ? Math.min(size,count) : Math.min(10,count)}" ${custom ? '' : 'hidden'}>
    </div>`;
}

// Keep the original draw order across batches, including balanced random draws.
export function splitRound(ids, size, bank, number = 1) {
  if (!Number.isSafeInteger(size) || size <= 0) return { ids };
  const questions = getBankIndex(bank).questions;
  const eligible = ids.filter(id => isScorable(questions.get(id)));
  if (!eligible.length) return { ids };
  return { ids:eligible.slice(0,size), batch:{ number, size, rest:eligible.slice(size) } };
}

export function remainingRoundIds(p, bank, state) {
  if (!p.batch?.rest.length) return [];
  const status = new URLSearchParams(p.setupQuery).get('status');
  const { questions } = getBankIndex(bank);
  const eligible = p.batch.rest.map(id => questions.get(id)).filter(isScorable);
  return filterPracticeStatus(bank, eligible, status, state).map(q => q.id);
}

export function roundReport(p, bank, state) {
  const index = getBankIndex(bank), sections = new Map(), review = [];
  const links = [];
  let elapsed = 0;
  let pending = -1, wrong = 0, unsure = 0, correct = 0, total = 0;
  p.questionIds.forEach((id,i) => {
    const q = index.questions.get(id), r = p.responses[id];
    if (!isScorable(q)) return;
    total++;
    if (!r?.graded || typeof r.correct !== 'boolean') {
      if (pending < 0) pending = i;
      return;
    }
    elapsed += p.questionTimes?.[id] || 0;
    if (r.correct) correct++;
    else wrong++;
    if (r.correct && !r.uncertain) return;
    if (r.correct) unsure++;
    review.push(id);
    const name = index.chapters.get(q.subjectId)?.get(q.chapterId)?.name || q.chapterId;
    if (links.length < 8) {
      const label = r.correct ? '拿不准' : '答错';
      links.push(button(`第 ${i + 1} 题 · ${label}`, 'round-question', `data-index="${i}"`, 'btn small'));
    }
    sections.set(name, (sections.get(name) || 0) + 1);
  });
  const done = correct + wrong;
  const focus = [...sections].sort((a,b) => b[1]-a[1])[0];
  const remaining = pending < 0 ? remainingRoundIds(p, bank, state) : [];
  const next = remaining.length ? Math.min(remaining.length, p.batch.size) : 0;
  const seconds = Math.round(elapsed / 1000);
  const duration = seconds >= 60 ? `${Math.floor(seconds/60)} 分 ${seconds%60} 秒` : `${seconds} 秒`;
  const target = state && pending < 0 && total ? dailyTarget(bank,state) : null;
  const today = target ? `<div class="round-goal"><span>${target.calendar ? '今日计划' : '今日目标'} · ${target.completed} / ${target.goal} 题</span>
    <strong>${target.remaining ? '还差 '+target.remaining+' 题' : target.goal ? '已完成' : '今日无安排'}</strong>
    <progress max="${target.goal || 1}" value="${Math.min(target.completed,target.goal)}" aria-label="今日学习进度"></progress></div>` : '';
  const html = `${today}<p${done && pending < 0 ? ` data-round-accuracy="${Math.round(correct/done*100)}"` : ""}>可评分 ${total} 题 · 已完成 ${done} 题${done ? ' · 正确率 '+Math.round(correct/done*100)+'%' : ''}</p>
    ${seconds ? `<p>已答题用时 ${duration} · 平均每题 ${Math.round(seconds/done)} 秒</p>` : ''}
    <p>答对 ${correct} 题（其中拿不准 ${unsure} 题） · 答错 ${wrong} 题 · 待完成 ${total-done} 题</p>
    ${total < p.questionIds.length ? `<p>另有 ${p.questionIds.length-total} 道仅供查阅，不计入评分。</p>` : ''}
    <p>${pending >= 0 ? '先补完跳过或还没自评的题目。' : focus ? `建议先复习「${esc(focus[0])}」，有 ${focus[1]} 道错题或拿不准的题。` : total ? '本组全部答对，隔天再试试能否独立解出。' : '本组没有可评分题目。'}</p>
    ${links.length ? `<div class="round-questions"><strong>回看解析${review.length > links.length ? ' · 前 8 题' : ''}</strong><div>${links.join('')}</div></div>` : ''}
    ${p.batch && pending < 0 && (!next || remaining.length < p.batch.rest.length) ? `<p class="format-note">${remaining.length < p.batch.rest.length ? '已跳过不再符合条件的题目。' : ''}${!next ? '当前范围已练完。' : ''}</p>` : ''}`;
  const actions = pending >= 0 ? button('继续完成本组','round-pending','','btn primary')
    : (review.length ? button(`巩固 ${review.length} 题`,'round-review','','btn soft') : '') +
      (next ? button(`下一组 · ${next} 题`,'round-next','','btn primary') : '');
  return { pending, review, next, remaining, html, actions };
}

// Use answer-specific prompts only for the verified source version.
export function optionPrompt(q, response, bank) {
  if (response.correct !== false || !bank.managedBundle || (bank.sourceRevision ?? bank.revision) !== 'pdf-210ba6a0e9f763a0') return '';
  switch (q.id) {
    case 's-6b82188494c1-q0001':
      if (response.answer === 'A') return '核对一次项的符号。平方展开得到 $4x$，再加上 $-10x$，合并后是 $-6x$。';
      if (response.answer === 'D') return '先令 $x=0$ 检查常数项。此时 $f(1)=1-5+8=4$。';
      return '把 $2x+1$ 看作整体，分别代入平方项和一次项。';
    case 's-6b82188494c1-q0002':
      return '令 $y=f(x)$，由奇函数的定义写出 $f(-x)=-y$，再对两边取反函数。';
    case 's-6b82188494c1-q0003':
      return '从 $y=f(-x)$ 解出 $x=-f^{-1}(y)$，再与题目给的反函数比较。';
    case 's-6b82188494c1-q0004':
      return '看乘积的符号。$x$ 与 $\\sin x$ 在取相反数时都变号，因此乘积不变。';
    default: return '';
  }
}
