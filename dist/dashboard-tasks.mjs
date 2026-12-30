import { remainingRoundIds } from './practice-round.mjs';
import { paperPlane } from "./welcome.mjs";
import { icon, esc, attr, button, dropAction } from "./ui.mjs";
import { getBankIndex } from "./core.mjs";
import { currentPreparationPractice, diagnosticProgress, practiceProgress } from "./preparation.mjs";
import { spacedReview } from "./study.mjs";
import { dailyFocus, focusReason } from './revision-priorities.mjs';
import { dailyTarget } from './daily-target.mjs';

export function dailyTasks(bank, state, now = Date.now(), today) {
  const { completed, goal, remaining, calendar } = dailyTarget(bank, state, now, today);
  const exam = state.exams.find(e => e.status === "active" && e.endsAt > now) ?? null;
  const session = currentPreparationPractice(state);
  const preparation = state.preparation ? {
    subjectId: state.preparation.subjectId,
    diagnostic: !diagnosticProgress(state, bank).ready,
    progress: session ? practiceProgress(session, bank) : null,
  } : null;
  const practice = state.practice && !state.practice.preparationId ? {
    progress: practiceProgress(state.practice, bank), mode: state.practice.mode,
  } : null;
  return { completed, goal, remaining, calendar, exam, preparation, practice,
    due: spacedReview(bank, state, now).due.length };
}

export function practiceHref(subjectId) {
  return subjectId ? '#/practice?subject=' + encodeURIComponent(subjectId) : '#/practice';
}

export function dailyTasksHTML(bank, state, stats, now, subjectId) {
  const tasks = dailyTasks(bank, state, now, stats.today);
  const percent = tasks.goal ? Math.min(100, Math.round(tasks.completed / tasks.goal * 100)) : 100;
  const metrics = `<div class="daily-task-metrics">
    <div><b>${tasks.completed}</b><span>今日完成</span></div>
    <div><b>${stats.streak || 0}</b><span>连续天数</span></div>
    <div><b>${stats.minutes || 0}</b><span>累计分钟</span></div>
    <div><b>${stats.accuracy || 0}%</b><span>总正确率</span></div>
  </div>`;
  const items = [];
  if (tasks.exam) items.push(`<article><strong>模拟考试进行中</strong><p>${tasks.exam.questionIds.length} 题，交卷后查看成绩</p><a class="btn primary" href="#/exam/${attr(encodeURIComponent(tasks.exam.id))}">继续模拟考试</a></article>`);
  if (tasks.preparation) {
    const prep = tasks.preparation, progress = prep.progress;
    const name = bank.subjects.find(s => s.id === prep.subjectId)?.name ?? "当前科目";
    const ready = !prep.diagnostic && (!progress || progress.ready);
    items.push(`<article><strong>${esc(name)} · ${prep.diagnostic ? "备考测评" : "备考训练"}</strong><p>${progress ? `本组已完成 ${progress.completed} / ${progress.total} 题` : "已保留备考范围和历史成绩"}</p>${button(ready ? "开始下一组备考" : "继续备考训练", ready ? "next-training" : "resume-preparation", "", tasks.exam ? "btn" : "btn primary")}</article>`);
  }
  if (tasks.practice && !tasks.practice.progress.ready) {
    const progress = tasks.practice.progress;
    const p = state.practice, index = getBankIndex(bank);
    const current = index.questions.get(p.questionIds[p.index]);
    const chapter = current && index.chapters.get(current.subjectId)?.get(current.chapterId);
    items.push(`<article><strong>${chapter ? esc(chapter.name) : '上次练习还没完成'}${p.batch ? ' · 第 '+(p.batch.number ?? 1)+' 组' : ''}</strong><p>已完成 ${progress.completed} / ${progress.total} 题</p>${button("继续章节练习", "resume-practice", "", tasks.exam || tasks.preparation ? "btn" : "btn primary")}</article>`);
  }
  if (tasks.practice?.progress.ready && tasks.practice.progress.total && !state.practice.temporary) {
    const p = state.practice, progress = tasks.practice.progress;
    const remaining = remainingRoundIds(p, bank, state).length;
    items.push(`<article><strong>${p.batch ? '第 '+(p.batch.number ?? 1)+' 组' : '上次练习'}已完成</strong>
      <p>答对 ${progress.correct} / ${progress.total} 题${remaining ? ' · 下一组 '+Math.min(p.batch.size,remaining)+' 题' : ''}</p>
      <div class="flex">${remaining ? button("开始下一组","round-next","","btn primary") : `<a class="btn" data-new-practice href="${practiceHref(subjectId)}">选择练习</a>`}
      ${button("查看总结","round-summary","","btn")}</div></article>`);
  }
  if (state.suspendedPractice) {
    const p = state.suspendedPractice;
    items.push(`<article><strong>暂停的练习</strong><p>停在第 ${p.index + 1} / ${p.questionIds.length} 题</p>${button("返回原练习", "resume-suspended-practice", "", "btn")}</article>`);
  }
  if (tasks.calendar) {
    const day = tasks.calendar.days[0];
    const first = dailyFocus(tasks.calendar, bank)[0];
    items.push(`<article><strong>今日复习日历</strong>${first ? `
      <p>先练 ${esc(first.name)} · ${focusReason(first)}</p>
      <p>新题 ${day.newIds.length} 道 · 巩固 ${day.reviewIds.length} 道 · 预计还需 ${day.minutes} 分钟</p>
      ${button('开始今日安排', 'revision-practice', '', items.length ? 'btn' : 'btn primary')}`
      : completionHTML(tasks.calendar)}</article>`);
  } else if (tasks.due) {
    items.push(`<article><strong>待复习 ${tasks.due} 题</strong><p>先巩固快忘记的题，再练新题</p>${button("复习到期题", "start-spaced", "", items.length ? "btn" : "btn primary")}</article>`);
  }
  if (!items.length)
    items.push(`<article class="start-today">${dropAction("开始学习", practiceHref(subjectId), "btn primary")}<span class="sr-only" role="status"></span><a class="text-btn" href="#/calendar">制定复习日历</a></article>`);
  const heading = tasks.calendar && !tasks.calendar.dailyCapacity
    ? tasks.calendar.days[0].budget ? '今天时间较短' : '今天是休息日'
    : tasks.remaining ? `还差 <em>${tasks.remaining}</em> 题` : '今日目标已完成';
  const label = tasks.calendar ? `${esc(tasks.calendar.plan.title)} · 距考试 ${tasks.calendar.daysLeft} 天` : '今日目标';
  const detail = tasks.calendar
    ? `计划范围已练 ${tasks.completed} 道不同题 · 今日安排 ${tasks.goal} 道 · 今日可用 ${tasks.calendar.days[0].budget} 分钟`
    : `今日有效作答 ${tasks.completed} 题次 · 目标 ${tasks.goal} 题`;
  const edit = tasks.calendar ? '<a class="text-btn" href="#/calendar">查看复习计划</a>'
    : button('调整目标', 'goal', 'aria-label="调整每日目标"', 'text-btn');
  return `<section class="card daily-tasks" aria-label="今日学习安排">
    <div class="daily-task-head">
      <div class="daily-task-label">${icon('target',17)} ${label}${edit}</div>
      <h2>${heading}</h2>
      <p>${detail}</p>
      <div class="goal-flight" aria-hidden="true">${paperPlane()}</div>
    </div>
    <div class="progress-bar" data-progress-key="daily-goal" role="progressbar" aria-label="每日目标题量" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div>
    <div class="daily-task-items">${items.join("")}</div>
    ${stats.total ? metrics : ''}
  </section>`;
}

export function completionHTML(summary) {
  if (!summary.days[0]?.budget) return '<p>今天不安排训练。</p>';
  if (!summary.dailyCapacity) return '<p>可用时间不足一题，建议增加时间。</p>';
  const next = summary.nextReviewAt ? new Date(summary.nextReviewAt).toLocaleDateString('zh-CN', { month:'numeric', day:'numeric' }) : null;
  return `<p class="daily-complete" role="status"><span aria-hidden="true">✓</span> 今天的安排已完成${next ? `，下一次已知复习在 ${next}` : '，可以稍作休息。新题完成后会生成后续复习安排。'}</p>`;
}
