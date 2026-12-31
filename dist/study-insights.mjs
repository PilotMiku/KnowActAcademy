import { sprintCount } from './revision-priorities.mjs';
import { dayKey } from './core.mjs';
import { getAttemptIndex } from './attempt-index.mjs';
import { esc } from './ui.mjs';

export function weeklyReport(bank, state, now = Date.now()) {
  const start = new Date(now);
  start.setDate(start.getDate()-6);
  start.setHours(0,0,0,0);
  const rows = getAttemptIndex(state,bank).answered.filter(a => a.at >= start.getTime() && a.at <= now);
  const questions = new Map();
  for (const row of rows) {
    const history = questions.get(row.questionId) ?? [];
    history.push(row);
    questions.set(row.questionId,history);
  }
  let repeated = 0, stable = 0;
  const ids = new Set();
  for (const history of questions.values()) {
    history.sort((a,b) => a.at-b.at);
    const last = history.at(-1), previous = history.at(-2);
    if (history.filter(a => !a.correct).length >= 2) repeated++;
    if (!last.correct || last.uncertain) ids.add(last.questionId);
    else if (previous?.correct && !previous.uncertain && dayKey(previous.at) !== dayKey(last.at)) stable++;
  }
  return { practiced:questions.size, stable, repeated, review:ids.size, ids };
}

export function insightsHTML(bank,state,summary) {
  const week = weeklyReport(bank,state);
  const report = week.practiced ? `<section class="card weekly-report"><h2>近七天学习周报</h2>
    <p>练过 ${week.practiced} 道不同的题，隔日巩固 ${week.stable} 道，反复答错 ${week.repeated} 道。</p>
    <p>${week.review ? `其中 ${week.review} 道最近答错或拿不准，建议先复习这些题。` : '最近一次作答都答对了，可以按间隔复习安排继续巩固。'}</p>
    ${week.review ? '<a class="btn small" href="#/practice?status=weekly&batch=10">练习本周薄弱题</a>' : '<a class="btn small" href="#/spaced">查看复习安排</a>'}</section>` : '';
  if (!summary.sections.length) return report;
  return report + `<section class="card mastery-map"><h2>小节练习记录</h2>
    <p class="format-note">点选小节开始练习。待巩固包含最近答错或拿不准的题，隔日巩固按连续两次在不同日期确定答对计算。</p>
    ${bank.subjects.map(subject => {
      const sections = summary.sections.filter(row => row.subjectId === subject.id && row.total);
      if (!sections.length) return '';
      const chapters = subject.chapters.filter(c=>!c.parentId).map(chapter=>{
        const rows = sections.filter(s=>s.parentId===chapter.id);
        if (!rows.length) return '';
        return `<h3>${esc(chapter.name)}（已练 ${rows.filter(s=>s.covered).length}/${rows.length} 小节）</h3>
          ${rows.map(row => {
            const stage = !row.covered ? '未练' : row.review ? '待巩固' : row.stable === row.total ? '已巩固' : '练习中';
            const query = new URLSearchParams({subject:row.subjectId,chapter:row.chapterId,batch:10});
            if (row.review) query.set('status','fragile');
            return `<a href="#/practice?${esc(query)}" data-stage="${stage}"><strong>${esc(row.name)}</strong>
              <span>${stage}${row.review ? ' '+row.review+' 题' : ''} · 已练 ${row.covered}/${row.total} · 隔日巩固 ${row.stable}</span></a>`;
          }).join('')}`;
      }).join('');
      return `<details name="section-report">
        <summary>${esc(subject.name)} · 已练 ${sections.filter(row=>row.covered).length} / ${sections.length} 小节</summary>
        <div>${chapters}</div>
      </details>`;
    }).join('')}</section>`;
}

// A short session is always a prefix of today's ranked plan.
export function sprintIds(bank, state, summary) {
  const count = summary && sprintCount(summary);
  return summary?.days[0]?.questionIds.slice(0, count) ?? [];
}
