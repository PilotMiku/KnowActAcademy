import { xigaiIcon } from './xigai-icons.mjs';
import { insightsHTML } from './study-insights.mjs';
import { getAttemptIndex } from "./attempt-index.mjs";
import { stats, dayKey, getBankIndex, isScorable } from "./core.mjs";
import { questionCounts, questionCountDescription } from "./question-counts.mjs";
import { learningSummary } from './learning-summary.mjs';
import { compactDashboard, switchDashboardCourse, weakSectionsHTML } from './dashboard-view.mjs';
import { icon, esc, attr, button, head } from "./ui.mjs";

// Read current data at render time, including after imports and server restores.
export function createOverviewPages({ getBank, getState, getKnowledge, getFilters, subject, qById, getGuideHTML = () => "" }) {
  function heatmap() {
    const state = getState();
    const counts = getAttemptIndex(state, getBank()).days;
    const end = new Date();
    end.setDate(end.getDate() + ((7 - end.getDay()) % 7));
    let cells = "";
    for (let i = 104; i >= 0; i--) {
      const d = new Date(end);
      d.setDate(d.getDate() - i);
      const count = counts.get(dayKey(d))?.total ?? 0;
      const future = d.getTime() > Date.now() + 86400000;
      const level =
        count >= 20 ? 4 : count >= 10 ? 3 : count >= 3 ? 2 : count ? 1 : 0;
      cells += `<span class="heat-cell ${level ? "l" + level : ""}" title="${dayKey(d)} · ${count} 题" ${future ? 'style="opacity:.25"' : ""}></span>`;
    }
    return `<div class="heatmap" role="img" aria-label="近十五周学习记录">${cells}</div><div class="heat-footer"><span>每一小格，都算数</span><span class="legend">少 <i></i><i></i><i></i> 多</span></div>`;
  }
  function dashboardCourse(subjectId = getFilters().subjectId) {
    const activeSubject = subject(subjectId) ?? getBank().subjects[0];
    return { activeSubject, selectedId: activeSubject?.id === subjectId ? subjectId : "", chapters:chapterCards(activeSubject?.id, 3) };
  }

  function switchCourse(root) {
    const { activeSubject, selectedId, chapters } = dashboardCourse();
    return switchDashboardCourse(root, activeSubject, chapters, selectedId);
  }

  function dashboard(subjectId) {
    const bank = getBank(), state = getState(), knowledge = getKnowledge();
    const now = Date.now(), s = stats(state, now, bank);
    return compactDashboard({ bank, state, knowledge, now, stats:s, guide:getGuideHTML(), ...dashboardCourse(subjectId) });
  }

  function chapterCards(subjectId = "", limit = Infinity) {
    const bank = getBank(), state = getState();
    const index = getBankIndex(bank);
    const practiced = getAttemptIndex(state, bank).latest;
    const recency = new Map();
    for (const [id, attempt] of practiced) {
      const q = index.questions.get(id), chapter = index.chapters.get(q.subjectId)?.get(q.chapterId);
      const key = q.subjectId + ':' + (chapter?.parentId || chapter?.id);
      recency.set(key, Math.max(recency.get(key) || 0, attempt.at));
    }
    return `<div class="chapter-grid">${bank.subjects
      .filter((s) => !subjectId || s.id === subjectId)
      .flatMap((s) =>
        s.chapters
          .filter((c) => !c.parentId)
          .map((c, displayIndex) => ({ ...c, displayIndex }))
          .sort((a,b) => (recency.get(s.id+':'+b.id)||0)-(recency.get(s.id+':'+a.id)||0))
          .slice(0,limit)
          .map((c) => {
            const i = c.displayIndex;
            const xigai = s.id === 'xigai';
            const glyph = xigai ? xigaiIcon(c.id) : (s.id === "linear" ? ["|A|", "A", "r", "λ", "Q"] : ["ƒ", "∂", "f′", "∫", "∑", "→", "∇"])[i % (s.id === "linear" ? 5 : 7)];
            const number = xigai ? i : i + 1;
            const label = number ? 'CHAPTER ' + String(number).padStart(2, '0') : 'INTRODUCTION';
            const questions = index.chapterQuestions.get(s.id).get(c.id);
            const eligible = questions.filter(isScorable);
            const done = eligible.filter((q) => practiced.has(q.id)).length;
            const children = s.chapters.filter((ch) => ch.parentId === c.id);
            const progress = xigai ? `已练 ${done} 题 · 未练 ${eligible.length - done} 题`
              : `${children.length} 个小节 · 已练 ${done} 题`;
            const href = `#/practice?subject=${encodeURIComponent(s.id)}&chapter=${encodeURIComponent(c.id)}`;
            return `<section class="card chapter-card chapter-color-${i % 4}"><div class="chapter-card-head"><span class="chapter-glyph">${glyph}</span><span class="pill" title="${attr(questionCountDescription(questions))}">${questionCounts(questions).total} 题</span></div><a href="${href}" class="chapter-title"><span>${label}</span><h3>${esc(c.name.replace(/^第\d+章\s*/, ""))}</h3></a><p class="chapter-description">${progress}</p><div class="progress-bar"><span style="width:${eligible.length ? (done / eligible.length) * 100 : 0}%"></span></div><a class="chapter-link" href="${href}">进入章节 ${icon("arrow", 15)}</a></section>`;
          }),
      )
      .join("")}</div>`;
  }

  function statsPage() {
    const bank = getBank(), state = getState();
    const s = stats(state, Date.now(), bank);
    const summary = learningSummary(bank, state);
    const daily = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      daily.push({
        date: dayKey(d),
        count: getAttemptIndex(state, bank).days.get(dayKey(d))?.total ?? 0,
        label: i === 0 ? "今天" : `${d.getMonth() + 1}/${d.getDate()}`,
      });
    }
    const max = Math.max(5, ...daily.map((d) => d.count));
    const compact = globalThis.matchMedia?.('(max-width:700px)').matches;
    const weeklyCount = daily.reduce((sum, day) => sum + day.count, 0);
    const trend = `<section class="card activity-card">
      <div class="card-head"><h2>近七天练习</h2><span class="muted">${daily[0].label} 至今天 · ${weeklyCount} 题次</span></div>
      <div class="chart" role="img" aria-label="${daily.map(d => d.label + ' ' + d.count + ' 题次').join('，')}">
        ${daily.map(d => `<div class="bar-column">
          <span class="bar-value">${d.count}</span>
          <div class="bar" style="height:${Math.max(2, (d.count / max) * 100)}%"></div>
          <span>${d.label}</span>
        </div>`).join("")}
      </div>
    </section>`;
    const subjects = summary.subjects.map((row,i) => `<details class="subject-learning-row" name="subject-report" ${!compact && !i ? 'open' : ''}>
      <summary>${esc(row.name)}<span>已练 ${row.covered} / ${row.total} 题</span></summary>
      <div class="subject-learning-metrics">
        <span>题库覆盖 <b>${row.coverage}%</b><small>同一道题重复练习只计一次</small></span>
        <span>最近作答正确率 <b>${row.accuracy === null ? '—' : row.accuracy+'%'}</b><small>每题取最近一次，答对 ${row.correct} / ${row.covered} 题</small></span>
        <span>隔日巩固 <b>${row.stable} 题</b><small>最近两次确定答对分属不同日期</small></span>
      </div>
    </details>`).join('');
    return `<div class="learning-statistics">
      ${head("学习统计", "")}
      <div class="stat-cards">
        <div class="card big-stat"><p>累计作答</p><b>${s.total}</b><small>已判分或自评的题次</small></div>
        <div class="card big-stat"><p>作答正确率</p><b>${s.total ? s.accuracy + '%' : '—'}</b><small>${s.total ? `答对 ${s.correct} / ${s.total} 次` : '暂无作答记录'}</small></div>
      </div>
      <div class="stats-focus">${trend}${weakSectionsHTML(summary)}</div>
      <details class="card study-footprint">
        <summary>学习足迹<span>连续 ${s.streak} 天 · 累计活跃 ${s.activeDays} 天</span></summary>
        <p class="format-note">近十五周的每日练习量</p>${heatmap()}
      </details>
      <section class="card subject-breakdown"><h2>科目学习情况</h2>${subjects}</section>
      ${insightsHTML(bank,state,summary)}
    </div>`;
  }

  return { dashboard, switchCourse, statsPage };
}
