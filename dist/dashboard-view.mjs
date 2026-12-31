import { expiredCalendarHTML } from './revision-planner-view.mjs';
import { getBankIndex } from './core.mjs';
import { questionCounts, questionCountDescription } from './question-counts.mjs';
import { dailyTasksHTML, practiceHref } from './dashboard-tasks.mjs';
import { guidePracticeHref } from './learning-guide.mjs';
import { knowledgeGroups } from './knowledge.mjs';
import { icon, esc, button } from './ui.mjs';

const SUBJECT_SYMBOLS = { calculus: '∫', linear: 'A', chemistry: 'C', probability: 'P' };
function subjectSymbol(subject) {
  return subject.symbol || SUBJECT_SYMBOLS[subject.id] || subject.name?.slice(0, 1) || '•';
}

function courseHref(subject) {
  return '#/?subject=' + encodeURIComponent(subject.id);
}

function courseTabs(bank, knowledge, activeSubject) {
  const index = getBankIndex(bank);
  const math = bank.subjects.map(subject => {
    const active = subject.id === activeSubject?.id;
    const total = questionCounts(index.subjectQuestions.get(subject.id)).total;
    return `<a href="${courseHref(subject)}" class="course-tab ${active ? 'active' : ''}" ${active ? 'aria-current="true"' : ''}>
      <span class="course-symbol" aria-hidden="true">${esc(subjectSymbol(subject))}</span>
      <span><b>${esc(subject.name)}</b><small>${total.toLocaleString()} 题 · ${subject.chapters.filter(c => !c.parentId).length} 章</small></span>
      ${icon(active ? 'check' : 'chevron',16)}</a>`;
  }).join('');
  return `<nav class="course-tabs" aria-label="选择学习科目">
    ${math}
    <a href="#/cet" class="course-tab"><span class="course-symbol" aria-hidden="true">En</span><span><b>英语四六级</b><small>真题与听力</small></span>${icon('arrow',16)}</a>
    <a href="#/knowledge" class="course-tab knowledge-entry"><span class="course-symbol">${icon('book',22)}</span><span><b>学习资料</b><small>${knowledgeGroups(knowledge).length} 类 · ${knowledge.articles.length} 份资料</small></span>${icon('arrow',16)}</a>
  </nav>`;
}

function chapterHeading(subject) {
  return `<h2>${esc(subject?.name || '章节')} <small>最近学习与推荐章节</small></h2><a href="#/practice?subject=${encodeURIComponent(subject?.id || '')}&view=chapters" class="text-btn">全部章节 ${icon('arrow',15)}</a>`;
}

// Keep the tab strip, focus, daily task and expanded details connected.
export function switchDashboardCourse(root, subject, chapters, selectedId) {
  const tabs = root.querySelector('.course-tabs');
  const heading = root.querySelector('.dashboard-chapters');
  const grid = root.querySelector('.dashboard-chapters + .chapter-grid');
  if (!tabs || !heading || !grid || !subject) return false;
  const active = tabs.querySelector('.course-tab.active');
  const next = [...tabs.querySelectorAll('a')].find(link => link.hash === courseHref(subject));
  if (!active || !next) return false;
  const practice = root.querySelector('[data-guide-practice]');
  if (practice) practice.href = guidePracticeHref(selectedId);
  const start = root.querySelector('.start-today .drop-action, [data-new-practice]');
  if (start) start.href = practiceHref(selectedId);
  if (active === next) return true;
  grid.closest('main').removeAttribute('data-enter');
  active.classList.remove('active');
  active.removeAttribute('aria-current');
  next.classList.add('active');
  next.setAttribute('aria-current', 'true');
  active.querySelector('svg').outerHTML = icon('chevron', 16);
  next.querySelector('svg').outerHTML = icon('check', 16);
  heading.innerHTML = chapterHeading(subject);
  grid.outerHTML = chapters;
  return true;
}

export function compactDashboard({ bank, state, knowledge, activeSubject, selectedId, now, stats, guide, chapters }) {
  const recentId = state.readingHistory?.[0]?.id || Object.keys(state.knowledgePositions || {}).at(-1);
  const reading = knowledge.articles.find(a => a.id === recentId);
  const date = new Date(now).toLocaleDateString('zh-CN', {month:'long',day:'numeric',weekday:'long'});
  return `<header class="local-hero dashboard-heading"><h1>学习概览</h1>
    <time>${date}</time></header>
    <div class="dashboard-start">${dailyTasksHTML(bank, state, stats, now, selectedId)}${guide}</div>
    ${courseTabs(bank, knowledge, activeSubject)}
    ${expiredCalendarHTML(state.revisionPlan)}
    ${reading ? `<section class="card reading-resume"><div><span class="pill blue">最近阅读</span><h2>${esc(reading.title)}</h2><p>接着上次保存的位置阅读。</p></div><a class="btn" href="#/knowledge/${encodeURIComponent(reading.id)}">继续阅读</a></section>` : ''}
    <div class="section-head dashboard-chapters" aria-live="polite">${chapterHeading(activeSubject)}</div>
    ${chapters}
    <div class="dashboard-links"><a class="btn" href="#/review">错题回顾</a><a class="btn" href="#/favorites">我的收藏</a><a class="btn" href="#/reference">数学章节速查</a><a class="btn" href="#/stats">学习统计</a><a class="btn" href="#/gpa">GPA 计算器</a><a class="btn" href="#/data">备份与离线</a>${button('学习指南', 'open-guide', '', 'btn')}</div>
    <details class="card overview-details"><summary>题库与累计学习数据</summary><section class="local-stat-strip">${[['book',questionCounts(bank.questions).total.toLocaleString(),'题目记录（含补充）'],['folder',bank.subjects.reduce((n,s)=>n+s.chapters.filter(c=>!c.parentId).length,0),'已接入章节'],['target',stats.today,'今日完成'],['chart',stats.total?stats.accuracy+'%':'—','累计正确率']].map(([i,v,l])=>`<div>${icon(i,22)}<span><b>${v}</b><small>${l}</small></span></div>`).join('')}</section><p class="format-note question-count-note">${esc(questionCountDescription(bank.questions))}</p></details>`;
}

export function weakSectionsHTML(summary) {
  const link = row => `<article>
    <div><strong>${esc(row.name)}</strong><p>待巩固 ${row.review} 题 · 已覆盖 ${row.covered} / ${row.total} 题</p></div>
    <a class="btn small" href="#/practice?subject=${encodeURIComponent(row.subjectId)}&chapter=${encodeURIComponent(row.chapterId)}&status=fragile&batch=10">针对练习</a>
  </article>`;
  const [first, ...rest] = summary.weak;
  const practiced = summary.subjects.some(row => row.covered);
  return `<section class="card weak-sections">
    <h2>${first ? '优先巩固的小节' : '下一步'}</h2>
    ${first ? link(first) : practiced
      ? '<p>暂无需要优先巩固的小节，可按复习安排回顾做过的题。</p><a class="btn small" href="#/spaced">查看复习安排</a>'
      : '<p>开始练习后，这里会列出答错或拿不准的小节。</p><a class="btn small primary" href="#/practice">开始学习</a>'}
    ${rest.length ? `<details><summary>另有 ${rest.length} 个小节待巩固</summary>${rest.map(link).join('')}</details>` : ''}
  </section>`;
}
