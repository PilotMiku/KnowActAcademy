import { isScorable } from "./core.mjs";
import { celebrate } from './interface-motion.mjs';
import { animateFeedback } from './study-motion.mjs';
import { supplementalAnalysis } from './supplemental-analysis.mjs';

export function feedbackHTML(q, response, { mode = "practice", mistake = null, aids = '', followup = '', methodFeedback = '' }, { icon, attr, button }) {
  const supplement = supplementalAnalysis(q);
  const aiAnswer = q.answerOrigin === 'ai' || q.source?.answerOrigin === 'ai';
  const analysisTitle = supplement ? supplement.status === 'unresolved' ? '题目核对说明 · 本站整理' : '补充解析 · 本站整理' : aiAnswer ? 'AI 参考推导（非原书签发答案）' : '思路与解析';
  const answerTitle = aiAnswer ? 'AI 参考答案（非原书签发）：' : '参考答案：';
  const analysis = supplement?.body || q.analysis || '这道题暂无解析。';
  if (!isScorable(q)) return `<section class="result-box"><div class="result-summary"><div class="result-label">仅供查阅 · 本题不计分</div><div class="answer-line">原资料标注答案（待核实）：<span data-rich="${attr(Array.isArray(q.answer) ? q.answer.join("、") : q.answer)}"></span></div></div><div class="analysis"><b>${analysisTitle}</b><div class="rich" data-rich="${attr(analysis)}"></div></div><div class="result-footer"></div></section>`;
  const preparing = ["prepare-diagnostic", "prepare-training"].includes(mode);
  const label = preparing && response.selfAssessment ? "已按不会做加入错题本"
    : response.correct === null ? "对照参考答案，自评本次作答"
    : response.correct ? mode === "exam" ? response.uncertain ? "本题答对，但标记为拿不准" : "本题回答正确" : preparing ? response.uncertain ? "本次答对但不确定 · 已掌握，后续优先抽测" : "本次答对 · 已掌握"
      : response.uncertain ? "这次答对但不确定，建议再练一次" : '<span>本次答对了<span class="tool-long">，记得继续巩固</span></span>' : '<span>本次答错了<span class="tool-long">，把思路再理一遍</span></span>';
  let selfActions = "";
  if (preparing && response.selfAssessment)
    selfActions = button("撤销自评", "undo-preparation-incorrect", "", "btn small soft");
  else if (preparing && response.correct === true)
    selfActions = button("其实不会做", "mark-preparation-incorrect", 'title="撤销掌握，按错题加入错题本"', "btn small soft");
  return `<section class="result-box ${response.correct === false ? "wrong" : response.correct === true ? "correct" : ""}">
    <div class="result-summary"><div class="result-label">${icon(response.correct === false ? "mistake" : response.correct === null ? "info" : "check", 16)} ${label}</div>
    <div class="answer-line">${answerTitle}<span class="rich" data-rich="${attr(Array.isArray(q.answer) ? q.answer.join(q.type === "multiple" ? "、" : " / ") : q.answer)}"></span></div></div>
    <div class="self-assessment-actions"${selfActions ? "" : " hidden"}>${selfActions}</div>
    <div class="analysis"><b>${analysisTitle}</b><div class="rich" data-rich="${attr(analysis)}"></div></div>${methodFeedback}${aids}
    <div class="result-footer">${followup}${q.type === "solution" && response.correct === null ? `<div class="flex self-grade-actions" style="margin-top:18px">${button("本次答对", "self-grade", 'data-correct="true"', "btn small")}${button("本次答错", "self-grade", 'data-correct="false"', "btn small soft")}</div>` : ""}${!preparing && mistake && !mistake.resolved ? `<div style="margin-top:14px">${button(`${icon("check", 12)} 标记已掌握`, "resolve-mistake", `data-id="${attr(q.id)}"`, "text-btn")}</div>` : ""}</div>
  </section>`;
}

export function patchPracticeAnswer({ root, question: q, practice, response, feedback, status, questionStatus, progress, renderRich }) {
  const main = root.querySelector(".question-main");
  if (main?.dataset.practiceId !== practice.id || main.dataset.questionId !== q.id) return false;
  const answers = new Set(Array.isArray(q.answer) ? q.answer : [String(q.answer)]);
  const selected = new Set(Array.isArray(response.answer) ? response.answer : [String(response.answer)]);
  for (const option of main.querySelectorAll(".option")) {
    option.disabled = true;
    option.classList.remove("selected", "correct", "wrong");
    if (isScorable(q) && answers.has(option.dataset.value)) option.classList.add("correct");
    else if (selected.has(option.dataset.value) && response.correct === false) option.classList.add("wrong");
  }
  const uncertainty = root.querySelector(".uncertain-control");
  if (uncertainty) uncertainty.disabled = true;
  const input = main.querySelector("[data-answer-text]");
  if (input) input.disabled = true;
  const template = document.createElement("template");
  template.innerHTML = feedback;
  const existing = main.querySelector(".result-box"), replacement = template.content.firstElementChild;
  const previousGrade = existing?.dataset.graded;
  if (existing) {
    existing.className = replacement.className;
    const label = existing.querySelector(".result-label");
    label.innerHTML = replacement.querySelector(".result-label").innerHTML;
    animateFeedback(label);
    existing.querySelector(".self-assessment-actions")?.replaceWith(replacement.querySelector(".self-assessment-actions"));
    existing.querySelector(".result-footer").innerHTML = replacement.querySelector(".result-footer").innerHTML;
  } else {
    main.querySelector('.preparation-question-status, .practice-question-aids').before(replacement);
    renderRich(replacement);
    animateFeedback(replacement);
  }
  const result = existing ?? replacement;
  if (typeof response.correct === "boolean" && isScorable(q)) {
    result.dataset.graded = response.correct;
    if (response.correct && previousGrade !== "true" && !response.selfAssessment)
      celebrate(main.querySelector('.option.correct[aria-pressed="true"]') ?? result.querySelector('.result-label'));
  }
  main.querySelector('[data-action="submit-answer"]')?.remove();
  const next = main.querySelector('[data-action="next-question"]');
  next.classList.add("primary");
  const finishedEarly = practice.batch && progress?.ready && practice.index < practice.questionIds.length - 1;
  if (finishedEarly) next.dataset.action = 'round-summary';
  next.querySelector('[data-next-label]').textContent = finishedEarly ? '查看总结'
    : practice.index === practice.questionIds.length - 1 ? "完成本组" : "下一题";
  const completed = progress?.completed ?? practice.questionIds.filter((id) => typeof practice.responses[id]?.correct === "boolean").length;
  const total = progress?.total ?? practice.questionIds.length;
  const nav = root.querySelector(".question-nav");
  if (nav) {
    nav.querySelector(".card-head .muted").textContent = `${completed}/${total}`;
    nav.querySelector(".progress-bar").setAttribute("aria-valuenow", String(total ? completed / total * 100 : 0));
    nav.querySelector(".progress-bar>span").style.width = `${total ? completed / total * 100 : 0}%`;
    const current = nav.querySelector(".index-btn.current");
    current?.classList.remove("correct", "wrong", "answered");
    current?.classList.add(response.correct === true ? "correct" : response.correct === false ? "wrong" : "answered");
    if (current?.querySelector(".nav-state")) current.querySelector(".nav-state").textContent = response.correct === true ? "✓" : response.correct === false ? "×" : "?";
  }
  if (status && root.querySelector(".preparation-live")) {
    template.innerHTML = status;
    const fresh = template.content.firstElementChild;
    const live = root.querySelector(".session-preparation") ?? root.querySelector(".preparation-live");
    for (const field of fresh.querySelectorAll("[data-live-field]")) {
      const target = [...live.querySelectorAll("[data-live-field]")].find((el) => el.dataset.liveField === field.dataset.liveField);
      if (target) target.textContent = field.textContent;
    }
    const bars = [...live.querySelectorAll("[role=progressbar]")];
    fresh.querySelectorAll("[role=progressbar]").forEach((bar, i) => {
      if (!bars[i]) return;
      bars[i].setAttribute("aria-valuenow", bar.getAttribute("aria-valuenow"));
      bars[i].querySelector("span").style.width = bar.querySelector("span").style.width;
    });
  }
  if (questionStatus) main.querySelector(".preparation-question-status").outerHTML = questionStatus;
  return true;
}
