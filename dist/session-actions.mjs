import { roundReport, METHOD_MIX_MODE } from './practice-round.mjs';
import { shuffle, filterQuestions, isScorable, getBankIndex } from "./core.mjs";
import { preparationQuestions, createPreparation, diagnosticProgress, restoreDiagnostic,
  createTraining, practiceProgress, currentPreparationPractice } from "./preparation.mjs";
import { practicePool, balancedSample, reviewBatchSize } from "./study-planning.mjs";
import { spacedReview, archivePreparation } from "./study.mjs";
import { pauseExamQuestion, resumeExamQuestion } from "./exam-timing.mjs";
import { pausePracticeQuestion } from "./practice-timing.mjs";
import { button } from "./ui.mjs";

const actions = new Set(["round-summary", "start-practice", "prepare-select-all", "prepare-select-none", "begin-preparation", "concept-details", "start-spaced", "spaced-one", "resume-preparation", "complete-preparation", "finish-preparation", "next-training", "start-collection", "practice-one", "resume-practice", "exit-practice", "choose-practice-again", "answer-option", "submit-answer", "self-grade", "navigate-question", "next-question", "finish-practice"]);

// Own practice/preparation transitions; persistence and navigation stay explicit.
export function createSessionActions({ getBank, getState, getFilters, route, subject, collectionPageQuestions,
  startPractice, suspendCurrentPractice, persist, go, toast, render, returnToPractice, isPreparationPractice, preparationSelection,
  updatePreparationSelection, showConceptDetails, currentQuestion, currentExam,
  updateSelectedOptions, updateExamProgress, tickExam, submitPractice, openDialog }) {
  return async (action, el) => {
    if (!actions.has(action)) return false;
    const bank = getBank(), state = getState();
    switch (action) {
      case "start-practice": {
        const filters = getFilters();
        if (el.dataset.mode === "random" && !filters.chapterId && !filters.chapters?.length) return true;
        const list = practicePool(bank, filters, state);
        const ids = (
          el.dataset.mode === "random"
            ? (route().query.get("distribution") === "balanced" ? balancedSample(bank, list, list.length) : shuffle(list))
            : list
        ).map((q) => q.id);
        await startPractice(ids, el.dataset.mode);
        break;
      }
      case "prepare-select-all":
      case "prepare-select-none": {
        const roots = new Set(subject(document.querySelector("#prepare-subject").value).chapters.filter((c) => !c.parentId).map((c) => c.id));
        for (const input of document.querySelectorAll("[data-prepare-chapter]"))
          input.checked = action === "prepare-select-all" && roots.has(input.value);
        updatePreparationSelection();
        break;
      }
      case "begin-preparation": {
        const created = createPreparation(bank, preparationSelection());
        suspendCurrentPractice();
        archivePreparation(state);
        state.preparation = created.preparation;
        state.practice = created.practice;
        await persist();
        go("/prepare?session=1");
        break;
      }
      case "concept-details":
        showConceptDetails(el.dataset.name);
        break;
      case "start-spaced": {
        const scope = route().page === "dashboard" ? bank.questions
          : el.dataset.scope === "preparation" && state.preparation
            ? preparationQuestions(bank, state.preparation) : filterQuestions(bank, getFilters(), state);
        const allowed = new Set(scope.map((q) => q.id));
        const ids = spacedReview(bank, state).due.filter((item) => allowed.has(item.questionId)).slice(0, reviewBatchSize(state, Number(route().query.get("reviewMinutes")))).map((item) => item.questionId);
        if (!ids.length) { toast("当前范围没有到期题目"); return true; }
        await startPractice(ids, "spaced");
        break;
      }
      case "spaced-one":
        await startPractice([el.dataset.id], "spaced");
        break;
      case "resume-preparation": {
        if (!state.preparation) return true;
        if (state.practice?.preparationId !== state.preparation.id) {
          const saved = currentPreparationPractice(state);
          if (!saved && diagnosticProgress(state, bank).ready) {
            go("/prepare");
            return true;
          }
          suspendCurrentPractice();
          state.practice = saved ? structuredClone(saved) : restoreDiagnostic(state, bank);
          state.practice.questionStartedAt = null;
          await persist();
        }
        go("/prepare?session=1" + (practiceProgress(state.practice, bank).ready ? "&summary=1" : ""));
        break;
      }
      case "complete-preparation": {
        const p = state.practice;
        pausePracticeQuestion(p);
        const i = p.questionIds.findIndex((id) => isScorable(getBankIndex(bank).questions.get(id)) && typeof p.responses[id]?.correct !== "boolean");
        p.index = Math.max(0, i);
        p.updatedAt = Date.now();
        p.questionStartedAt = null;
        await persist();
        go("/prepare?session=1");
        break;
      }
      case "next-training": {
        const active = currentPreparationPractice(state);
        if (active && !practiceProgress(active, bank).ready) {
          toast("请先完成本组题目，解答题需完成自评");
          return true;
        }
        suspendCurrentPractice();
        state.practice = createTraining(bank, state);
        state.preparation.round = state.practice.round;
        await persist();
        go("/prepare?session=1");
        break;
      }
      case "start-collection": {
        const mode = el.dataset.mode;
        await startPractice(collectionPageQuestions(mode).map(q => q.id), mode);
        break;
      }
      case "practice-one":
        await startPractice([el.dataset.id], "sequential", true);
        break;
      case "resume-practice":
        go(isPreparationPractice() ? "/prepare?session=1" : "/practice?session=1");
        break;
      case "exit-practice":
      case "choose-practice-again":
        if (!isPreparationPractice() && state.practice?.mode !== "spaced" && returnToPractice) returnToPractice();
        else go(isPreparationPractice() ? "/prepare" : state.practice?.mode === "spaced" ? "/spaced" : "/practice");
        break;
      case "answer-option": {
        const q = currentQuestion(),
          exam = currentExam();
        if (!q) return true;
        if (exam && (exam.status !== "active" || Date.now() >= exam.endsAt)) {
          await tickExam();
          return true;
        }
        const target = exam
          ? exam.answers
          : (state.practice.responses[q.id] ??= {
              answer: q.type === "multiple" ? [] : "",
              graded: false,
            });
        if (!exam && target.graded) return true;
        const value = el.dataset.value;
        const old = exam ? target[q.id] : target.answer;
        const answer =
          q.type === "multiple"
            ? Array.isArray(old) && old.includes(value)
              ? old.filter((v) => v !== value)
              : [...(Array.isArray(old) ? old : []), value]
            : value;
        if (exam) target[q.id] = answer;
        else {
          target.answer = answer;
          state.practice.updatedAt = Date.now();
        }
        updateSelectedOptions(answer);
        if (exam) updateExamProgress(exam);
        await persist();
        break;
      }
      case "submit-answer":
        await submitPractice();
        break;
      case "self-grade":
        await submitPractice(el.dataset.correct === "true");
        break;
      case "navigate-question": {
        const target = currentExam() ?? state.practice;
        if (!target) return true;
        const i = Number(el.dataset.index);
        if (!Number.isSafeInteger(i) || i < 0 || i >= target.questionIds.length) return true;
        if (i === target.index) return true;
        if (currentExam()) pauseExamQuestion(target);
        else pausePracticeQuestion(target);
        target.index = i;
        if (currentExam()) resumeExamQuestion(target);
        else {
          target.questionStartedAt = null;
          target.updatedAt = Date.now();
        }
        await persist();
        render();
        break;
      }
      case "round-summary":
      case "finish-preparation":
      case "next-question": {
        const p = state.practice;
        if (!p) return true;
        const summary = action === "round-summary";
        const fromHome = summary && route().page === 'dashboard';
        if (summary && (isPreparationPractice(p) || !practiceProgress(p,bank).ready ||
            (!fromHome && (route().page !== 'practice' || !route().query.has('session'))))) return true;
        if (action === "finish-preparation" && (!isPreparationPractice(p) || !practiceProgress(p, bank).ready)) return true;
        if (!summary && action !== "finish-preparation" && p.index < p.questionIds.length - 1) {
          pausePracticeQuestion(p);
          p.index++;
          p.updatedAt = Date.now();
          p.questionStartedAt = null;
          await persist();
          render();
        } else {
          if (isPreparationPractice(p)) {
            go("/prepare?session=1&summary=1");
            break;
          }
          const report = roundReport(p, bank, state);
          const chooseAgain = ["random", METHOD_MIX_MODE].includes(p.mode) ? button("返回章节选择", "choose-practice-again") : "";
          openDialog(
            p.batch ? `第 ${p.batch.number ?? 1} 组练习总结` : "本组练习总结", `<div class="round-report">${report.html}</div>`,
            fromHome ? report.actions + button("关闭总结","close-dialog") :
            `${report.actions}${button("继续查看", "close-dialog")}${chooseAgain}${state.suspendedPractice && p.temporary ? button("返回原练习", "resume-suspended-practice", "", "btn primary") : button("回到学习台", "finish-practice", "", report.pending >= 0 || report.next ? "btn" : "btn primary")}`,
          );
        }
        break;
      }
      case "finish-practice":
        go("/");
        break;
    }
    return true;
  };
}
