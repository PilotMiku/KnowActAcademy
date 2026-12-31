import { dailyFocus, focusReason, sprintCount } from './revision-priorities.mjs';
import { dayKey } from './core.mjs';
import { dateNumber, dateFromNumber, revisionSchedule } from './revision-planner.mjs';
import { esc, attr, button, head } from './ui.mjs';
import { preparationTreeHTML } from './preparation-scope.mjs';
import { completionHTML } from './dashboard-tasks.mjs';

export function revisionScopeHTML(bank, subjectId, selected) {
  return preparationTreeHTML(bank, subjectId, selected).replaceAll('data-prepare-chapter', 'data-revision-chapter name="revision-chapter"');
}

export function expiredCalendarHTML(plan) {
  if (!plan || plan.examDate > dayKey()) return '';
  return `<section class="card revision-summary"><div><span class="pill blue">考试日期已到</span>
    <h2>${esc(plan.title)}</h2><p>可以调整日期，继续安排复习。</p></div>
    <a class="btn" href="#/calendar">查看复习日历</a></section>`;
}

function recommendationHTML(summary, bank) {
  const { repeated, mastered, days } = summary;
  const today = days[0];
  const next = days.find(day => day.questionIds.length);
  const focus = dailyFocus(summary, bank, next);
  const label = next === today ? '今天先练' : next ? next.date.slice(5) + ' 先练' : '复习记录';
  return `<section class="card revision-focus">
    <div class="card-head"><h2>${label}</h2><span class="muted">${next ? '按练习顺序' : '计划范围内'}</span></div>
    ${focus.length ? `<ol>${focus.slice(0, 3).map(s => `<li><div><strong>${esc(s.name)}</strong>
      <small>${focusReason(s)}</small></div>
      ${next === today ? button(`练 ${Math.min(s.count, 20)} 题 ›`, 'revision-section',
        `data-section="${attr(s.id)}" aria-label="练习${attr(s.name)}，${Math.min(s.count, 20)} 题"`, 'text-btn') : `<b>${s.count} 题</b>`}</li>`).join('')}</ol>` : ''}
    ${focus.length > 3 ? `<p class="format-note">另有 ${focus.length - 3} 个小节，可在当天安排中查看。</p>` : ''}
    <div class="focus-evidence">
      <details><summary>反复错题 · ${repeated.length}</summary>
        <p>累计答错至少两次，最近仍答错或拿不准。确定答对后移出。</p>
        ${repeated.map(q => button(`<span>${esc(q.label)}</span><b>错 ${q.errors} 次 ›</b>`,
          'show-question-preview', `data-id="${attr(q.id)}"`, 'focus-preview')).join('')}
      </details>
      <details><summary>已掌握的知识点与小节 · ${mastered.length}</summary>
        <p>按知识点标注和小节分别估算。至少 2 题、且该项 80% 以上的题目已隔日巩固，同时没有待巩固题。隔日巩固要求最近两次在不同日期确定答对。</p>
        ${mastered.map(s => `<div><span>${esc(s.name)} · ${s.id ? '小节' : '知识点'}</span><b>${s.stable}/${s.total}</b></div>`).join('')}
      </details>
    </div>
  </section>`;
}

export function preparationCalendarHTML(bank, state) {
  const summary = revisionSchedule(bank, state);
  if (!summary || summary.expired) return `<a class="text-btn calendar-link" href="#/calendar">${summary ? '调整考试日期' : '按考试日期排计划'}</a>`;
  const focus = dailyFocus(summary, bank)[0];
  return `<section class="card revision-summary"><div><span class="pill blue">距考试 ${summary.daysLeft} 天</span>
    <h2>${esc(summary.plan.title)}</h2><p>${focus ? `先练 ${esc(focus.name)} · ${focusReason(focus)} · 今天还需约 ${summary.days[0].minutes} 分钟` : summary.days[0].budget ? '今天暂无待练题' : '今天是休息日'}</p></div>
    <div class="flex">${focus ? button('开始今日安排', 'revision-practice', '', 'btn primary') : ''}
    <a href="#/calendar" class="btn">查看复习计划</a></div></section>`;
}

function sessionActions(summary, today) {
  const sprint = sprintCount(summary);
  const short = sprint < Math.min(20, today.questionIds.length);
  return `<div class="focus-buttons">
      ${button(`开始今日安排 · ${Math.min(20, today.questionIds.length)} 题`, 'revision-practice', '', 'btn primary')}
      ${short ? button(`10 分钟冲刺 · ${sprint} 题`, 'revision-sprint', '', 'btn soft') : ''}
    </div>`;
}

function overviewHTML(bank, summary) {
  const { plan, expired, days, completedToday, dailyCapacity, covered, total, unscheduled } = summary;
  const percent = total ? Math.round(covered / total * 100) : 0;
  const budget = plan.weekendMinutes === undefined ? `每天 ${plan.minutesPerDay} 分钟`
    : `工作日 ${plan.minutesPerDay} 分钟 · 周末 ${plan.weekendMinutes} 分钟`;
  const today = days[0];
  return `<div class="revision-brief">
    <section class="card revision-overview">
      <span class="pill blue">${expired ? '考试日期已到' : `距考试 ${summary.daysLeft} 天`}</span>
      <h2>${esc(plan.title)}</h2>
      <p>${esc(plan.examDate)} 考试 · ${budget}</p>
      ${expired ? '<p>调整日期后可继续复习，学习记录会保留。</p>' : `
        <p>今天约 ${dailyCapacity} 题 · 今天已练 ${completedToday} 道不同题</p>
        ${today.questionIds.length ? `<div class="revision-load"><b>${today.minutes}</b> 分钟 <span>剩余 ${today.reviewIds.length} 道巩固 · ${today.newIds.length} 道新题</span></div>`
          : completionHTML(summary)}`}
      ${!expired && today.questionIds.length ? sessionActions(summary, today) : ''}
      <div class="progress-bar" data-progress-key="revision-coverage" role="progressbar" aria-label="计划范围题库覆盖率" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div>
      <p>已覆盖 ${covered} / ${total} 道可评分题</p>
      ${!expired && unscheduled ? `<p class="notice" role="status">考前可安排 ${summary.remaining - unscheduled} 题，优先保留薄弱题。另有 ${unscheduled} 题未能安排，可调整时间或范围。</p>` : ''}
      ${summary.truncated ? '<p>仅展示未来 730 天的安排。</p>' : ''}
      <details><summary>安排依据</summary><p>每题约 ${summary.secondsPerQuestion} 秒，按最近 100 次有效用时的中位数估计，暂无记录时按 2 分钟。优先练反复错题、其他错题、拿不准的题和到期题，新题按小节轮换，最后一周每天优先集中练三个小节，题量不足时再补充。今日薄弱题最早次日重练。每题只排一次，作答后更新。</p></details>
    </section>
    ${expired ? '' : recommendationHTML(summary, bank)}
  </div>`;
}

function calendarDays(summary, offset) {
  return `<section class="revision-calendar" aria-label="未来复习安排">
    <div class="section-head"><h2>${offset ? '后续安排' : '从今天开始'}</h2></div>
    <div class="revision-days">${summary.days.slice(offset, offset + 14).map(day => `
      <article class="card revision-day ${day.date === summary.today ? 'is-today' : ''}">
        <time datetime="${day.date}">${day.date === summary.today ? '今天' : day.date.slice(5)}
        <small>${'日一二三四五六'[new Date(day.date + 'T12:00:00').getDay()]}</small></time>
        <strong>${day.budget ? `${day.questionIds.length} 题` : '休息日'}</strong>
        <p>${day.budget ? `新题 ${day.newIds.length} · 巩固 ${day.reviewIds.length}` : '不安排练习'}</p>
        <p class="muted">约 ${day.minutes} / ${day.budget} 分钟</p>
        ${button('查看安排', 'revision-day', `data-date="${day.date}"`, 'text-btn')}
      </article>`).join('')}</div>
    <nav class="revision-pagination" aria-label="日历翻页">
      ${offset ? `<a class="btn" href="#/calendar?offset=${offset - 14}">前 14 天</a>` : ''}
      ${offset + 14 < summary.days.length ? `<a class="btn" href="#/calendar?offset=${offset + 14}">后 14 天</a>` : ''}
    </nav></section>`;
}

export function revisionCalendarPage(bank, state, query) {
  const summary = revisionSchedule(bank, state), plan = summary?.plan;
  const subjectId = plan?.subjectId ?? bank.subjects[0]?.id;
  const selected = plan?.chapterIds ?? bank.subjects[0]?.chapters.filter(c => !c.parentId).map(c => c.id) ?? [];
  const today = dayKey(), tomorrow = dateFromNumber(dateNumber(today) + 1);
  const defaultDate = dateFromNumber(dateNumber(today) + 30);
  const rawOffset = Number(query.get('offset'));
  const offset = Math.max(0, Math.min(Math.floor((Math.max(1, summary?.days.length ?? 1) - 1) / 14) * 14,
    Number.isSafeInteger(rawOffset) ? Math.floor(rawOffset / 14) * 14 : 0));
  return `${head('考试复习日历', '根据剩余时间和作答记录，每天更新复习顺序。', '<a class="btn" href="#/prepare">备考模式</a>')}
    ${summary ? overviewHTML(bank, summary) : ''}
    ${summary && !summary.expired ? calendarDays(summary, offset) : ''}
    <details class="card revision-editor" ${!plan || summary.expired ? 'open' : ''}><summary>${plan ? '调整考试日期与复习范围' : '创建复习计划'}</summary><form id="revision-plan-form">
      <div class="revision-fields">
        <div class="field"><label for="revision-exam-date">考试日期</label><input id="revision-exam-date" class="input" type="date" name="examDate" min="${tomorrow}" max="${dateFromNumber(dateNumber(today) + 730)}" required value="${attr(plan && !summary.expired ? plan.examDate : defaultDate)}">${button("设为 7 天后", "revision-week", "", "text-btn")}</div>
        <label class="field">考试科目<select name="subjectId" id="revision-subject">${bank.subjects.map(s => `<option value="${attr(s.id)}" ${s.id === subjectId ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
        <label class="field">每日时间（分钟）<input class="input" type="number" name="minutesPerDay" min="10" max="240" step="1" required value="${plan?.minutesPerDay ?? 30}"></label>
        <div class="field"><label for="revision-title">计划名称</label><input id="revision-title" class="input" name="title" maxlength="80" required value="${attr(plan?.title ?? '我的考试复习')}" autocomplete="off"></div>
        <details class="revision-extra" ${plan?.weekendMinutes !== undefined || plan?.skippedDates?.length ? 'open' : ''}>
          <summary>更多时间设置<span>周末与跳过日期</span></summary>
          <div class="revision-fields">
            <label class="field">周末可用时间（分钟）<input class="input" type="number" name="weekendMinutes" min="0" max="240" step="1" placeholder="默认与工作日相同" value="${attr(plan?.weekendMinutes ?? '')}"></label>
            <div class="field"><label for="revision-skip">跳过的日期</label><input id="revision-skip" class="input" name="skippedDates" placeholder="YYYY-MM-DD，用空格分隔" value="${attr(plan?.skippedDates?.join(' ') ?? '')}"></div>
          </div>
        </details>
      </div>
      <fieldset class="revision-scope"><legend>复习范围（大章包含全部小节）</legend><div id="revision-scope">${revisionScopeHTML(bank, subjectId, selected)}</div></fieldset>
      <div class="revision-confirm">
        <div aria-live="polite">
          <h3>计划预览</h3>
          <p id="revision-budget"></p>
          <p id="revision-scope-summary"></p>
        </div>
        <p id="revision-form-error" role="alert"></p>
        <button class="btn primary" type="submit">${plan ? '保存并重新安排' : '生成复习日历'}</button>
      </div>
      <div class="revision-actions"><p class="format-note">计划自动保存到当前浏览器，并包含在完整备份、进度备份和服务器同步中。</p>
        ${plan ? button('移除复习计划', 'revision-remove', '', 'btn small') : ''}</div>
    </form></details>`;
}
