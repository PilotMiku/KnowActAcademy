import { finalExamsLink } from './final-exams.mjs';
import { favoriteButton } from './favorite-button.mjs';
import { getBankIndex, hasResponse, isScorable } from "./core.mjs";
import { examChapterSummary, examResultSummary, examInsights, examReviewFilter, examReviewFilters, examReviewIds } from "./exam-view.mjs";
import { questionNotesHTML } from "./question-notes.mjs";
import { icon, esc, attr, button, head, empty } from "./ui.mjs";

export function createExamPages({ getBank, getState, subject, qById, shortDate, bankNotice,
  currentExam, currentQuestion, questionToolbar, sourceInfo, answerInput, questionNavigation, resultBox, names }) {
  function recentTemplateButton() {
    const recent = getState().examTemplates?.reduce((latest, template) =>
      !latest || template.updatedAt > latest.updatedAt ? template : latest, null);
    return recent ? button(`沿用 · ${esc(recent.name)}（${recent.count} 题）`, 'reuse-exam-template', `data-template="${attr(recent.id)}"`, 'btn small') : '';
  }
  function examsPage() {
    const state = getState(), bank = getBank();
    const active = state.exams.find((e) => e.status === "active");
    const create = button(`${icon("plus", 15)} 新建模拟考试`, "create-exam", "", "btn primary glass-action");
    return `${head("模拟考试", "按章节组卷，限时作答后查看成绩与错题。")}${bankNotice()}
      <div class="final-exam-links final-exam-entry" role="group" aria-label="考试方式">${finalExamsLink()}${create}<span class="exam-recent-template">${active ? '' : recentTemplateButton()}</span></div>
      ${active ? `<div class="notice">${icon("clock", 18)}<div><strong>有一场考试正在进行</strong><p>答案已保存，计时会继续。</p></div><a href="#/exam/${encodeURIComponent(active.id)}" class="btn small">继续考试 ${icon("arrow", 13)}</a></div>` : ""}<div class="section-head"><h2>考试记录</h2><span class="muted" style="font-size:11px">${state.exams.length} 场</span></div>${
      state.exams.length
        ? `<div class="stack">${[...state.exams]
            .reverse()
            .map(
              (e, i) =>
                `<article class="card exam-card"><div class="exam-score ${e.status === "active" ? "active" : ""}">${e.status === "active" ? icon("clock", 28) : examResultSummary(bank, e).score ?? "—"}<small>${e.status === "active" ? "进行中" : "得分 / 100"}</small></div><div class="grow"><h3 style="font-size:13px">${examScope(e)}模拟考试</h3><p class="subtitle" style="font-size:10px">${shortDate(e.startedAt)} · ${e.questionIds.length} 题 · ${e.minutes} 分钟</p></div><a class="btn small" href="#/exam/${encodeURIComponent(e.id)}">${e.status === "active" ? "继续考试" : "查看报告"} ${icon("arrow", 12)}</a></article>`,
            )
            .join("")}</div>`
        : `<p class="exam-record-empty">暂无考试记录，交卷后可在这里查看报告。</p>`
    }`;
  }
  function examScope(e) {
    const bank = getBank();
    const s = subject(e.subjectId);
    const selected = Array.isArray(e.chapters) ? e.chapters
      : e.chapterId ? [{ subjectId: e.subjectId, chapterId: e.chapterId }] : [];
    const chapters = selected.map((selection) => {
      const name = getBankIndex(bank).chapters.get(selection.subjectId)?.get(selection.chapterId)?.name;
      return name ? `${s ? "" : `${subject(selection.subjectId)?.name ?? ""} `}${name}` : "";
    }).filter(Boolean);
    return esc([s?.name ?? "综合", chapters.join("、")].filter(Boolean).join(" · "));
  }
  function timeRemaining(e) {
    const total = Math.max(0, Math.ceil((e.endsAt - Date.now()) / 1000));
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  }
  function examStatus(exam) {
    const unanswered = exam.questionIds.filter(id => !hasResponse(qById(id), exam.answers[id])).length;
    return `<span class="exam-status"><span>剩余时间</span><strong class="timer" role="timer" aria-label="剩余时间" data-timer="${attr(exam.id)}">${timeRemaining(exam)}</strong><span data-exam-pending>未答 ${unanswered}</span></span>`;
  }
  function examPage(query) {
    const e = currentExam();
    if (!e)
      return `<section class="card">${empty("没有找到这场考试", "可以返回考试记录查看其他试卷。", `<a class="btn primary" href="#/exams">考试记录</a>`)}</section>`;
    if (e.status === "submitted") return examReport(e, query);
    const q = currentQuestion();
    if (!q) return empty("题目不可用", "请恢复考试对应的题库。");
    return `${head("模拟考试", `${examScope(e)} · ${e.questionIds.length} 题 · ${e.minutes} 分钟`, `<a href="#/exams" class="btn">${icon("back", 13)} 考试记录</a>`)}${questionToolbar()}<div class="question-layout"><section class="card question-main" data-source-format="${attr(q.source?.format || 'native')}"><div class="question-top"><span class="pill blue">${names[q.type]}</span><span class="muted" style="font-size:11px">第 ${e.index + 1} / ${e.questionIds.length} 题</span></div>${sourceInfo(q)}<div class="question-title rich" data-rich="${attr(q.stem)}"></div>${q.source && q.subjectId !== "xigai" ? `<p class="pdf-reading-note">${q.source.format === "html" ? "可调整字号；长公式可左右滑动，原图可放大查看" : "长公式可左右滑动查看"}</p>` : ""}${answerInput(q, e.answers[q.id] ?? (q.type === "multiple" ? [] : ""), !isScorable(q))}<div class="question-actions">${button(`${icon("back", 13)} 上一题`, "navigate-question", `data-index="${e.index - 1}" ${e.index === 0 ? "disabled" : ""}`, "btn")}<span class="grow"></span>${e.index < e.questionIds.length - 1 ? button(`下一题 ${icon("arrow", 13)}`, "navigate-question", `data-index="${e.index + 1}"`, "btn primary") : button("提交试卷", "submit-exam", "", "btn coral")}</div></section>${questionNavigation(e, true)}</div>`;
  }
  function examReport(e, query) {
    const bank = getBank(), state = getState();
    const outcome = examResultSummary(bank, e);
    const filter = examReviewFilter(query);
    const ids = new Set(examReviewIds(bank, e, filter));
    const filters = examReviewFilters.map(([key, label]) =>
      `<a class="btn small ${key === filter ? "primary" : ""}" href="#/exam/${encodeURIComponent(e.id)}?review=${key}" ${key === filter ? 'aria-current="page"' : ""}>${label} · ${examReviewIds(bank, e, key).length}</a>`).join("");
    const retry = filter !== "all" && ids.size ? button("练习筛选结果", "practice-exam-filter",
      `data-id="${attr(e.id)}" data-filter="${filter}"`, "btn small primary") : "";
    const wrong = e.questionIds
      .filter((id) => e.results[id] === false)
      .map(qById)
      .filter(isScorable);
    return `${head("考试报告", `${shortDate(e.startedAt)} · ${e.questionIds.length} 题`, `<a href="#/exams" class="btn">${icon("back", 13)} 考试记录</a>`)}
      <div class="exam-overview">
      <section class="card score-hero"><span class="pill green">${e.timedOut ? "时间到，已自动交卷" : "本次考试已完成"}</span><div class="score">${outcome.score ?? "—"}<span style="font-size:19px"> 分</span></div><p>${examScope(e)}模拟考试</p><div class="score-meta"><span><b>${outcome.correct}/${outcome.total}</b>答对题目</span><span><b>${Math.min(e.minutes, Math.max(1, Math.ceil((e.submittedAt - e.startedAt) / 60000)))}</b>用时 / 分钟</span><span><b>${wrong.length}</b>待巩固题目</span></div>${outcome.excluded ? `<p class="format-note">${outcome.excluded} 道题待核实，仅供查阅，已从评分和章节统计中排除。</p>` : ""}</section>
      <nav class="exam-filters" aria-label="筛选试题">${filters}</nav>
      ${examInsights(bank, e, { esc, attr, button })}
      </div>
      ${examChapterSummary(bank, e, { esc })}
      <div class="section-head" id="exam-review-start" tabindex="-1">
        <h2>${filter === 'all' ? '逐题回顾' : examReviewFilters.find(([key]) => key === filter)[1]} · ${ids.size} 题</h2>
        ${retry || '<span class="muted">本次错题已进入错题本</span>'}
      </div>${ids.size ? "" : '<p class="format-note">当前筛选没有题目。</p>'}<div class="stack">${e.questionIds
      .map((id, i) => {
        if (!ids.has(id)) return "";
        const q = qById(id);
        if (!q) return "";
        return `<section class="card question-main" data-source-format="${attr(q.source?.format || 'native')}"><div class="question-top"><span class="pill ${e.results[id] ? "green" : "coral"}">第 ${i + 1} 题 · ${!isScorable(q) ? "仅供查阅" : e.results[id] ? "正确" : "待巩固"}</span>${favoriteButton(id, state.favorites.includes(id))}</div>${sourceInfo(q)}<div class="question-title rich" data-rich="${attr(q.stem)}"></div>${q.source && q.subjectId !== "xigai" ? `<p class="pdf-reading-note">${q.source.format === "html" ? "可调整字号；长公式可左右滑动，原图可放大查看" : "长公式可左右滑动查看"}</p>` : ""}<p class="answer-line">你的答案：${esc(hasResponse(q, e.answers[id]) ? Array.isArray(e.answers[id]) ? e.answers[id].join("、") : e.answers[id] : "未作答")}${e.uncertainIds?.includes(id) ? " · 曾标记拿不准" : ""}${e.questionTimes ? ` · 本题用时 ${Math.round((e.questionTimes[id] ?? 0) / 1000)} 秒` : ""}</p>${resultBox(q, { correct: e.results[id], graded: true, uncertain: e.uncertainIds?.includes(id) }, { mode: "exam" })}${questionNotesHTML(id, state, { esc, attr })}</section>`;
      })
      .join("")}</div>`;
  }

  return { examsPage, examPage, timeRemaining, examStatus, recentTemplateButton };
}
