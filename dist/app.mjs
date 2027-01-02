import { installApp } from './app-install.mjs';
import { changeTheme, showCompletion, afterPaint } from './interface-motion.mjs';
import { skeleton } from './feedback.mjs';
import { createPageResources } from './page-resources.mjs';
import { sprintIds } from './study-insights.mjs';
import { METHOD_MIX_MODE, optionPrompt, splitRound, roundReport } from './practice-round.mjs';
let studyAids, aidsRequest, mathReady = false;
const studyAidPages = new Set(['practice', 'prepare', 'exam', 'reference']);
import { createFinalExamsPage } from './final-exams.mjs';
import { createLinearPractice } from './linear-practice.mjs';
import { createStudyFullscreen } from './study-fullscreen.mjs';
import { aboutPage, accountPage, rememberTool, backupTabs, practiceToolbar, selectStudyPage, studySidebar, studyTabs } from './study-navigation.mjs';
import { createNavigationGlass, installNavigationFeedback } from './navigation-glass.mjs';
import { favoriteButton, updateFavoriteButton } from './favorite-button.mjs';
import { createPagePositions } from './list-position.mjs';
import { createOfflineManager } from './offline-client.mjs';
import { offlinePage, offlineEstimate, formatBytes, offlineProgressDisplay } from './offline-view.mjs';
import { installDisclosureMotion, toggleMenuMotion } from './disclosure-motion.mjs';
import { entryPreferences, rememberEntry, resumeRoute, guideHTML, changeLesson } from "./learning-guide.mjs";
import { questionGuidance, difficultyLabels, difficultyBadge, difficultyDetails, difficultyCategory, normalizeQuestionFeedback, normalizeQuestionAnnotations } from './question-guidance.mjs';
import { normalizeRevisionPlan, revisionSchedule, dateNumber, dateFromNumber } from './revision-planner.mjs';
import { preparationCalendarHTML, revisionCalendarPage, revisionScopeHTML } from './revision-planner-view.mjs';
import { renderStudyLayout, reducedMotion, animateFeedback } from './study-motion.mjs';
import { installQuestionGestures } from './question-gestures.mjs';
import { sessionNavigationHTML, updateSessionNavigation, pendingQuestionIndices, nextPendingIndex, nextPracticeSection } from './session-navigation.mjs';
import { imageViewerHTML, updateImageZoom, selectQuestionImage, toggleFormulaOriginal } from './question-images.mjs';
import { supplementalAnalysis } from './supplemental-analysis.mjs';
import { similarFreshQuestions, rootChapter } from "./study-planning.mjs";
import { examReviewFilter, examReviewIds } from "./exam-view.mjs";
import { drawExam, normalizeExamTemplates } from './exam-design.mjs';
import { syncPreparationTree, changeScope, selectedSections } from "./preparation-scope.mjs";
import { practiceChapters, clearPracticeChapters, createPracticeScope } from "./practice-scope.mjs";
import { icon, brandIcon, esc, attr, button, head, empty } from "./ui.mjs";
import { renderMath, renderRich } from "./rich-content.mjs";
import { createReadingController } from "./knowledge-reading.mjs";
import { createOverviewPages } from "./overview-pages.mjs";
import { createCollectionPages } from "./collection-pages.mjs";
import { createExamPages } from "./exam-pages.mjs";
import { createSessionActions } from "./session-actions.mjs";
import { createSyncClient, PROGRESS_FORMAT } from "./sync.mjs";
import {
  BANK_FORMAT,
  BACKUP_FORMAT,
  emptyBank,
  emptyState,
  normalizeBank,
  judge,
  isScorable,
  hasResponse,
  shuffle,
  filterQuestions,
  getBankIndex,
  examQuestions,
  createPractice,
  recordAttempt,
  createExam,
  finishExam,
  dayKey,
  stats,
  validateBackup,
  textOnly,
} from "./core.mjs";
import { takeInvite } from "./peer-invite.mjs";
import { readCet, checkCet, applyCet } from "./peer-cet.mjs";
import { openStorage, saveStorage, lastSync, onStorageConflict, storageConflicted, storageVersion, StorageConflictError } from "./storage.mjs";
import { createRestoreGuard } from "./restore-guard.mjs";
import {
  preparationQuestions, diagnosticProgress,
  preparationProfile, trainingCount, practiceProgress,
  currentPreparationPractice,
  preparationMetrics, syncPreparationMistakes, markPreparationIncorrect, undoPreparationIncorrect,
} from "./preparation.mjs";
import { getConceptIndex } from "./concepts.mjs";
import { practicePool } from "./study-planning.mjs";
import { applyPreferences, applyGlassTint, defaultStudySettings } from "./preferences.mjs";
import { supportsRevision } from './question-aliases.mjs';
import { displaySettingsHTML } from "./preferences-view.mjs";
import { questionNotesHTML, installQuestionNotes } from "./question-notes.mjs";
import { dailyWelcome, leaveWelcome, mountWelcome, catalogProgress, cancelWelcomeExit, enterStudy } from "./welcome.mjs";
import { createSaveScheduler } from "./save-scheduler.mjs";
import { fetchJSON, loadMath } from "./resources.mjs";
import { createBackup, MAX_BACKUP_BYTES, PROGRESS_BACKUP_FORMAT } from "./backup-codec.mjs";
import { loadedQuestion, loadQuestionContent, materializeBank, prefetchNextQuestions } from "./question-content.mjs";
import { pauseExamQuestion, resumeExamQuestion } from "./exam-timing.mjs";
import { pausePracticeQuestion, resumePracticeQuestion } from "./practice-timing.mjs";
import { feedbackHTML, patchPracticeAnswer } from "./question-view.mjs";
import { spacedReview, learningProgress } from "./study.mjs";
import { reviewCard, conceptPanel, trendPanel, learningProgressCard, preparationStatusCard } from "./study-view.mjs";
import {
  emptyKnowledge,
  normalizeKnowledgeRecords,
  knowledgePage,
} from "./knowledge.mjs";

installDisclosureMotion();

let knowledge = { ...emptyKnowledge(), loading: true };
const sync = createSyncClient();
let pendingInvite = takeInvite();
const offline = createOfflineManager(kind => {
  if (kind === 'progress') {
    const progress = document.querySelector('#offline-progress');
    if (progress && offline.state.progress) {
      const display = offlineProgressDisplay(offline.state.progress);
      progress.querySelector('progress').value = display.percent;
      progress.querySelector('label').textContent = display.label;
    }
  } else if (route().page === 'offline' && storageReady) render();
});
function updateNetworkBanner() { document.querySelector('#offline-banner').hidden = navigator.onLine; }
window.addEventListener('online',updateNetworkBanner); window.addEventListener('offline',updateNetworkBanner); updateNetworkBanner();
let configuredAPI = "";
async function loadConfig() {
  try {
    return String((await fetchJSON("./config.json", { timeout: 3000 })).apiBase || "");
  } catch { /* Optional backend configuration never blocks local study. */ }
  return "";
}

let readingRequest;
function ensureKnowledge() {
  if (!knowledge.loading) return;
  readingRequest ??= loadKnowledge().then(notes => {
    // The dashboard already uses the lightweight article index. Replacing
    // its header on search completion would detach the dialog's focus target.
    const needsIndex = !knowledge.articles.length;
    knowledge = notes;
    const page = route().page;
    // When both resources are in flight, the last one to finish draws the reader.
    if (storageReady && ((page === 'knowledge' && mathReady) || (page === 'dashboard' && needsIndex))) render();
  });
}
async function loadKnowledge() {
  try {
    const data = await fetchJSON("./data/knowledge.json");
    if (!Array.isArray(data.articles) || !data.sources)
      throw new Error("知识点数据格式不完整");
    return data;
  } catch (error) {
    return { ...emptyKnowledge(), error: error.message };
  }
}

let bankError = null;
let bank = emptyBank(),
  state = emptyState(),
  storageReady = false,
  saving = Promise.resolve(),
  mobileOpen = false;
let toastTimer,
  timerInterval,
  fileMode = "bank",
  pendingImport = null,
  autoSubmitting = false,
  sessionTransitionPending = false;
let displayedExam = null;
let displayedPractice = null;
let localEditVersion = 0;
let dialogGeneration = 0;
const restoreGuard = createRestoreGuard(() => ({ bank, state, version: storageVersion(),
  edits: localEditVersion, conflict: storageConflicted(), drafts: deferredSaves.pending,
  hash: location.hash, dialog: dialogGeneration }));
const app = document.querySelector("#app"),
  dialog = document.querySelector("#dialog");
const pagePositions = createPagePositions(app);
const updateNavigationGlass = createNavigationGlass();
const updateNavigationFeedback = installNavigationFeedback(app);
const studyFullscreen = createStudyFullscreen(app, () => state.studySettings.fullscreen);
installQuestionGestures(app, {
  getSession: () => !dialog.open && !storageConflicted() && !sessionTransitionPending &&
    document.body.dataset.studyActivity === 'question' && document.querySelector('.question-main')
    ? currentExam() ?? state.practice : null,
  navigate: index => invokeAction('navigate-question', { dataset:{ index:String(index) } }),
});
const names = {
  single: "单选题",
  multiple: "多选题",
  boolean: "判断题",
  fill: "填空题",
  solution: "解答题",
};
const sessionTransitions = new Set([
  "revision-sprint", "revision-section", "round-summary", "round-question", "round-next", "round-review", "round-pending", "start-practice", "start-practice-from-scope", "start-method-mix", "next-practice-section", "start-collection", "review-chapter", "practice-one", "begin-preparation",
  "next-training", "resume-preparation", "start-spaced", "spaced-one",
  "begin-exam", "navigate-question", "next-pending-question", "next-question", "complete-preparation", "finish-preparation",
  'practice-selected', 'practice-exam-weak', 'revision-practice', 'practice-exam-filter', 'practice-similar', 'resume-suspended-practice',
]);
const routes = {
  welcome: "起始页",
  dashboard: "学习概览",
  cet: "英语四六级",
  account: "我的",
  practice: "题库练习",
  prepare: "备考模式",
  spaced: "间隔复习",
  exams: "模拟考试",
  "final-exams": "历年期末真题",
  "linear-practice": "线代随机练习",
  exam: "模拟考试",
  review: "错题本",
  favorites: "我的收藏",
  stats: "学习统计",
  gpa: "GPA 计算器",
  library: "题库管理",
  knowledge: "学习资料",
  about: '关于',
  quality: '题目质量与纠错',
  ai: 'AI 学习助手',
  data: '备份与离线',
  reference: '数学章节速查',
  calendar: '考试复习日历',
  offline: '备份与离线',
};
function parseRoute(hash) {
  const [path, query = ""] = (hash.slice(1) || "/").split("?");
  return {
    parts: path.split("/").filter(Boolean),
    query: new URLSearchParams(query),
    page: path === "/" ? "dashboard" : path.split("/")[1],
  };
}
function route() {
  return parseRoute(dailyWelcome ? '#/welcome' : location.hash);
}
function go(path) {
  dialog.close();
  mobileOpen = false;
  if (!path.startsWith("/welcome")) rememberEntry();
  if (location.hash === `#${path}`) render();
  else location.hash = path;
}
function subject(id) {
  return getBankIndex(bank).subjects.get(id);
}
function chapter(q) {
  return (
    getBankIndex(bank).chapters.get(q.subjectId)?.get(q.chapterId)?.name ??
    q.chapterId
  );
}
function qById(id) {
  return loadedQuestion(bank, id) ?? getBankIndex(bank).questions.get(id);
}
function shortDate(at) {
  return new Date(at).toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
function toast(message) {
  clearTimeout(toastTimer);
  const el = document.querySelector("#toast");
  el.textContent = message;
  el.classList.add("show");
  toastTimer = setTimeout(() => el.classList.remove("show"), 3500);
}
let saveSequence = 0, saveMessage = "准备保存", saveFailed = false;
function setSaveState(message, failed = false) {
  saveMessage = message; saveFailed = failed;
  const label = document.querySelector('[data-save-message]');
  if (label) label.textContent = message;
  const indicator = document.querySelector('.save-indicator');
  if (indicator) indicator.dataset.failed = String(failed);
  const retry = document.querySelector('[data-action="retry-save"]');
  if (retry) retry.hidden = !failed;
}
function scheduleSave() {
  setSaveState("等待保存…"); deferredSaves.schedule();
}
function persist(options) {
  localEditVersion++;
  const sequence = ++saveSequence;
  setSaveState("正在保存…");
  readingController.capture(false);
  deferredSaves.cancel();
  if (!storageReady) {
    setSaveState("当前无法保存", true);
    return Promise.reject(new Error("当前浏览器无法保存学习数据"));
  }
  const practiceRunning = Number.isFinite(displayedPractice?.questionStartedAt);
  const examRunning = Number.isFinite(displayedExam?.questionStartedAt);
  pausePracticeQuestion(displayedPractice);
  pauseExamQuestion(displayedExam);
  // Passive saves (e.g. leaving the page) must not win a sync conflict.
  if (state.preparation && state.practice?.preparationId === state.preparation.id)
    state.preparation.session = structuredClone(state.practice);
  try { saving = saveStorage(bank, state, options); }
  catch (error) { saving = Promise.reject(error); }
  if (!document.hidden && !storageConflicted()) {
    if (practiceRunning) resumePracticeQuestion(displayedPractice);
    if (examRunning) resumeExamQuestion(displayedExam);
  }
  saving.catch((error) => {
    if (sequence !== saveSequence) return;
    setSaveState("保存失败，请重试或导出备份", true);
    for (const status of document.querySelectorAll("[data-note-status]")) status.textContent = "尚未保存，请先导出此页备份";
    if (!(error instanceof StorageConflictError)) toast("保存失败，请检查浏览器可用空间，并导出备份");
  });
  saving.then(() => {
    if (sequence !== saveSequence) return;
    setSaveState(deferredSaves.pending ? "等待保存…" : "已保存到此浏览器");
    if (!deferredSaves.pending)
      for (const status of document.querySelectorAll("[data-note-status]")) status.textContent = "已保存";
  }, () => {});
  return saving;
}
const deferredSaves = createSaveScheduler(() => persist(), () => toast("保存失败，请导出备份"));
const readingController = createReadingController({ getState: () => state,
  canSave: () => storageReady && !storageConflicted(),
  schedule: () => scheduleSave(), toast });
installQuestionNotes({ getState: () => state, getQuestion: qById,
  save: () => persist(), schedule: () => scheduleSave() });
onStorageConflict(() => {
  restoreGuard.cancel();
  pausePracticeQuestion(displayedPractice);
  pauseExamQuestion(displayedExam);
  deferredSaves.cancel();
  clearInterval(timerInterval);
  dialog.close();
  app.inert = true;
  document.querySelector("#storage-conflict").hidden = false;
  document.querySelector("#export-stale-progress").hidden = bank.managedBundle === false || !bank.revision?.startsWith('pdf-');
});
document.querySelector("#reload-latest").addEventListener("click", () => location.reload());
document.querySelector("#export-stale-page").addEventListener("click", async () => {
  try { await downloadBackup(`知行学习-此页备份-${dayKey()}.json`); } catch (error) { toast(error.message); }
});
document.querySelector("#export-stale-progress").addEventListener("click", async () => {
  try { await downloadBackup(`知行学习-此页进度备份-${dayKey()}.json`, true); } catch (error) { toast(error.message); }
});
function bankNotice() {
  return !bank.questions.length
    ? `<div class="notice">${icon("info", 17)}<div><strong>题库准备中，学习空间已就绪</strong><p>导入 NeuMathe 原题后，题目、答案与解析将按原始数据展示。</p></div><a class="btn small" href="#/library">去导入 ${icon("arrow", 12)}</a></div>`
    : "";
}
function getFilters({ page, query } = route()) {
  const chapters = page === "practice" ? practiceChapters(bank, query) : undefined;
  return {
    subjectId: query.get("subject") ?? "",
    chapterId: chapters ? "" : query.get("chapter") ?? "",
    chapters,
    type: query.get("type") ?? "",
    search: query.get("q") ?? "",
    status: query.get("status") ?? "",
    difficulty: query.get('difficulty') ?? '',
    concept: query.get('concept') ?? '',
    reason: query.get('reason') ?? '',
    notes: query.get('notes') === '1',
    repeated: query.get('repeated') === '1',
  };
}
function filtersHTML(filters, search = true, mode = "all") {
  const selectedSubjects = mode === "advanced" ? [] : bank.subjects.filter(
    (s) => !filters.subjectId || s.id === filters.subjectId,
  );
  const chapterLabel = '<label for="chapter-filter">章节</label>';
  const chapterCaption = mode === "basic" ? `<div class="practice-chapter-caption">${chapterLabel}${button("多选章节", "choose-practice-chapters", `aria-haspopup="dialog" ${selectedSubjects.some(s => s.chapters.length) ? "" : "disabled"}`, "text-btn")}</div>` : chapterLabel;
  const subjectField = `<div class="field"><label for="subject-filter">科目</label><select id="subject-filter" data-filter="subject"><option value="">全部科目</option>${bank.subjects.map((s) => `<option value="${attr(s.id)}" ${s.id === filters.subjectId ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></div>`;
  if (mode === "subject") return subjectField;
  const basic = `${mode === "collection" ? "" : subjectField}<div class="field">${chapterCaption}<select id="chapter-filter" data-filter="chapter"><option value="">全部章节</option>${filters.chapters ? '<option disabled selected>多选范围</option>' : ""}${selectedSubjects.map((s) => `<optgroup label="${attr(s.name)}">${s.chapters.map((c) => `<option value="${attr(c.id)}" ${c.id === filters.chapterId ? "selected" : ""}>${c.parentId ? "　↳ " : ""}${esc(c.name)}</option>`).join("")}</optgroup>`).join("")}</select></div>`;
  if (mode === "basic") return `<div class="filter-bar practice-filters">${basic}</div>`;
  const availableTypes = new Set(bank.questions.map(q => q.type));
  const advanced = `<div class="field"><label for="type-filter">题型</label><select id="type-filter" data-filter="type"><option value="">全部题型</option>${Object.entries(names).filter(([id]) => availableTypes.has(id) || filters.type === id)
    .map(
      ([k, v]) =>
        `<option value="${k}" ${filters.type === k ? "selected" : ""}>${v}</option>`,
    )
    .join(
      "",
    )}</select></div>${search ? `<div class="field"><label for="question-search">关键词</label><input class="input" id="question-search" type="search" data-filter="q" value="${attr(filters.search)}" placeholder="搜索题干或标签"></div>` : ""}`;
  return mode === "advanced" ? `<div class="practice-advanced-fields">${advanced}</div>` : `<div class="card filter-bar">${basic}${advanced}</div>`;
}
function questionDisplayControls() {
  return button(`${icon("target", 15)} ${state.studySettings.focus ? "退出专注" : "专注模式"}`, "toggle-focus", `aria-pressed="${state.studySettings.focus}"`, "btn small") +
    button("快捷键", "shortcut-help", "", "btn small") +
    button(`${icon("settings", 15)} 学习显示设置`, "display-settings", "", "btn small");
}
function questionUncertainty(uncertain, locked) {
  return button(uncertain ? "? 已标记拿不准" : "? 这题拿不准", "toggle-uncertain", `aria-pressed="${!!uncertain}" ${locked ? "disabled" : ""}`, "btn small uncertain-control");
}
function questionToolbar() {
  const q = currentQuestion(), exam = currentExam();
  if (!q) return "";
  return `<div class="question-toolbar">${questionDisplayControls()}${questionUncertainty(exam?.uncertainIds?.includes(q.id), !isScorable(q))}</div>`;
}
let practiceOptionsOpen = false, practiceProgressOpen = false;
function preparationSelection() {
  const query = route().query;
  const subjectId = subject(query.get("subject"))?.id ?? state.preparation?.subjectId ?? bank.subjects[0]?.id ?? "";
  return { subjectId, roundPolicy: query.get("roundPolicy") ?? state.preparation?.roundPolicy ?? "adaptive", chapterIds: query.has("scope") ? query.getAll("chapter")
    : state.preparation?.subjectId === subjectId ? state.preparation.chapterIds
    : (subject(subjectId)?.chapters.filter((c) => !c.parentId).map((c) => c.id) ?? []) };
}
function revisionAvailability(form) {
  return {
    minutesPerDay: Number(form.elements.minutesPerDay.value),
    weekendMinutes: form.elements.weekendMinutes.value === '' ? undefined : Number(form.elements.weekendMinutes.value),
    skippedDates: form.elements.skippedDates.value.trim().split(/[\s,，、]+/).filter(Boolean),
  };
}
function updateRevisionScope(input, syncTree = true) {
  const form = document.querySelector('#revision-plan-form');
  if (!form) return;
  const subjectId = form.elements.subjectId.value, chapters = subject(subjectId).chapters;
  let selected = [...form.querySelectorAll('[data-revision-chapter]:checked:not(:disabled)')].map(el => el.value);
  if (input) selected = changeScope(chapters, selected, input.value, input.checked);
  if (syncTree) syncPreparationTree(form, chapters, selected, 'data-revision-chapter');
  const label = form.querySelector('#revision-scope-summary');
  const budget = form.querySelector('#revision-budget');
  form.querySelector('#revision-form-error').textContent = '';
  budget.textContent = '';
  try {
    const now = Date.now();
    const summary = revisionSchedule(bank, { ...state, revisionPlan: {
      title:'预览', subjectId, chapterIds:selected, examDate:form.elements.examDate.value,
      ...revisionAvailability(form), createdAt:now, updatedAt:now,
    } });
    if (summary.expired || summary.truncated) {
      label.textContent = '请选择未来 1 至 730 天内的考试日期';
      return;
    }
    const minutes = summary.days.reduce((sum, day) => sum + day.budget, 0);
    const sections = selectedSections(chapters, selected);
    budget.textContent = `${summary.daysLeft} 天 · ${minutes} 分钟 · ${sections} 小节`;
    label.textContent = `已选 ${summary.total} 道可评分题 · 今天约 ${summary.dailyCapacity} 道${summary.unscheduled ? ` · ${summary.unscheduled} 道未排入` : ''}`;
  } catch {
    if (!selected.length) label.textContent = '请选择至少一个大章或小节。';
    else if (!form.elements.minutesPerDay.validity.valid) label.textContent = '每日时间应为 10 到 240 的整数。';
    else if (!form.elements.weekendMinutes.validity.valid) label.textContent = '周末时间应为 0 到 240 的整数。';
    else label.textContent = '请检查考试日期和跳过的日期，使用 YYYY-MM-DD 格式。';
  }
}
function preparationTopics() {
  const profile = preparationProfile(bank, state);
  const topics = profile.topics;
  return `<section class="card preparation-topics"><h2>复习重点</h2><p class="subtitle">每组结束后，根据各小节与题型的答题结果调整出题频率。</p>${topics.length ? `<div class="preparation-topic-list">${topics.slice(0, 8).map((t) => `<div class="preparation-topic"><div><strong>${esc(getBankIndex(bank).chapters.get(t.subjectId)?.get(t.chapterId)?.name)}</strong><small>${names[t.type]} · 已答 ${t.answered} 次 · 答对 ${t.correct} 次</small></div><span class="pill ${t.priority > 1.15 ? "blue" : t.priority < 0.85 ? "green" : ""}">${t.priority > 1.15 ? "加强训练" : t.priority < 0.85 ? "减少频率" : "常规巩固"}</span></div>`).join("")}</div>` : `<p class="muted">完成测评后，这里会显示你的复习重点。</p>`}<p class="format-note">其他知识点仍有机会抽中，同组题目不重复；已答对的题至少隔一组或隔日再抽查，兼顾新题、错题与不同小节。</p></section>${conceptPanel(profile.concepts, { esc, attr, button })}`;
}
function preparationPage() {
  if (route().query.has("session") && state.practice?.preparationId === state.preparation?.id && state.preparation)
    return practiceSession();
  const selection = preparationSelection();
  const questions = preparationQuestions(bank, selection);
  const prep = state.preparation;
  const diagnostic = diagnosticProgress(state, bank);
  const active = currentPreparationPractice(state);
  const unfinished = active && !practiceProgress(active, bank).ready;
  const nextCount = prep ? trainingCount(bank, prep, state) : 0;
  const scope = prep ? prep.chapterIds.map((id) => getBankIndex(bank).chapters.get(prep.subjectId)?.get(id)?.name).filter(Boolean).join("、") : "";
  const calendar = preparationCalendarHTML(bank, state);
  const activePlan = state.revisionPlan?.examDate > dayKey();
  return `${head("备考模式", "按考试日期安排每日训练，或先测评再强化薄弱项。")}
    ${activePlan ? calendar : ""}
    ${prep ? `<details class="preparation-dashboard" open>
      <summary>备考看板 · 本组进度 ${currentPreparationMetrics().round.completed} / ${currentPreparationMetrics().round.total}</summary>
      ${preparationStatus()}</details><section class="card preparation-current"><div><span class="pill blue">当前备考 · ${esc(subject(prep.subjectId)?.name)}</span><h2>${diagnostic.ready ? "测评完成，开始专项巩固" : `测评进度 ${diagnostic.completed} / ${diagnostic.total}`}</h2><p>${esc(scope)}</p><p class="muted">${diagnostic.ready ? `已开启 ${prep.round} 组加权训练。${!nextCount && !unfinished ? "当前范围已通过，先学习其他范围或次日再抽查。" : "每场少量抽查，首次答对后不再逐题重刷。"}` : "请完成全部测评题，解答题对照答案自评后计入。"}</p></div><div class="flex">${unfinished || !diagnostic.ready ? button("继续备考", "resume-preparation", "", "btn primary") : button(nextCount ? `开始加权训练 · ${nextCount} 题` : "本场暂无待练题", "next-training", nextCount ? "" : "disabled", "btn primary")}${active && !unfinished ? button("查看本组结果", "resume-preparation") : ""}</div></section>${preparationReviewCard()}${preparationTopics()}` : ""}
    ${prep || state.preparationHistory.length ? trendPanel(bank, state, route().query.get("plan"), { esc, attr }) : ""}
    ${pages.prepare.preparationSetupHTML(bank, state, selection, questions.length, learningProgressCard(learningProgress(questions, state)), activePlan ? "" : calendar)}`;
}
function preparationReviewCard() {
  const review = spacedReview(bank, state);
  const allowed = new Set(preparationQuestions(bank, state.preparation).map((q) => q.id));
  return reviewCard({ schedule: new Map([...review.schedule].filter(([id]) => allowed.has(id))),
    due: review.due.filter((item) => allowed.has(item.questionId)),
    upcoming: review.upcoming.filter((item) => allowed.has(item.questionId)),
  }, { button, icon }, { inPreparation: true });
}
function spacedReviewPage() {
  const allowed = new Set(filterQuestions(bank, getFilters(), state).map((q) => q.id));
  const all = spacedReview(bank, state);
  const review = { schedule: new Map([...all.schedule].filter(([id]) => allowed.has(id))),
    due: all.due.filter((item) => allowed.has(item.questionId)),
    upcoming: all.upcoming.filter((item) => allowed.has(item.questionId)) };
  const rows = (items, due) => items.map((item) => {
    const q = qById(item.questionId);
    return `<article class="collection-item spaced-item"><div class="grow"><div class="collection-stem">${esc(q.sourceLabel || textOnly(q.stem))}</div><div class="collection-meta"><span>${esc(subject(q.subjectId)?.name)} · ${esc(chapter(q))}</span><span>${due ? "已到期" : "下次复习"}：${shortDate(item.dueAt)}</span><span>当前间隔 ${item.intervalDays} 天</span></div></div>${button("复习这题", "spaced-one", `data-id="${attr(q.id)}"`, "btn small")}</article>`;
  }).join("");
  const filters = getFilters();
  const filtered = Object.values(filters).some(Boolean);
  const compact = matchMedia('(max-width:700px)').matches;
  const showFilters = all.schedule.size || filtered;
  return `<div class="spaced-review">
    ${head("间隔复习", "提前重复答对不会跳过复习阶段。")}
    ${reviewCard(review, { button, icon }, { filtered })}
    ${showFilters ? `<details class="spaced-filters" ${filtered || (!compact && review.due.length) ? 'open' : ''}>
      <summary>筛选复习范围</summary>${filtersHTML(filters)}
    </details>` : ''}
    <div class="spaced-columns">
      ${review.due.length ? `<section class="card spaced-due">
        <div class="study-section-head"><h2>已到期 · ${review.due.length}</h2><p class="subtitle">优先显示最早到期的 30 道题，开始时按所选时长估算题量。</p></div>
        ${rows(review.due.slice(0, 30), true)}
      </section>` : ''}
      ${review.upcoming.length ? `<section class="card spaced-upcoming">
        <div class="study-section-head"><h2>即将到期 · ${review.upcoming.length}</h2><p class="subtitle">按复习时间显示前 20 道题。</p></div>
        ${rows(review.upcoming.slice(0, 20), false)}
      </section>` : ''}
    </div>
  </div>`;
}
function showConceptDetails(name) {
  const concept = getConceptIndex(bank, state.questionAnnotations).concepts.get(name);
  if (!concept) return;
  const prep = state.preparation;
  const chapters = [...concept.chapters.values()];
  const chapterIds = [...new Set([...(prep?.chapterIds ?? []), ...chapters.filter((c) => c.subjectId === prep?.subjectId).map((c) => c.chapterId)])];
  const query = prep ? new URLSearchParams({ subject: prep.subjectId, scope: "custom" }) : null;
  for (const id of chapterIds) query?.append("chapter", id);
  openDialog(esc(concept.name), `<p class="subtitle">关联来自章节标题或显式知识点标签，可查看各章题目。扩大备考范围后，开始新测评即可训练新增章节。</p><div class="concept-chapter-list">${chapters.map((c) => `<a href="#/practice?subject=${encodeURIComponent(c.subjectId)}&chapter=${encodeURIComponent(c.chapterId)}"><span>${esc(subject(c.subjectId)?.name)} · ${esc(c.name)}</span><small>${c.count} 题 ${icon("arrow", 12)}</small></a>`).join("")}</div>`, `${button("关闭", "close-dialog")}${prep ? `<a class="btn primary" href="#/prepare?${attr(query.toString())}">将同科目关联章节加入待选范围</a>` : ""}`);
}
function updatePreparationSelection(changed = null) {
  const subjectId = document.querySelector("#prepare-subject").value;
  const chapters = subject(subjectId).chapters;
  const selected = changed ? changeScope(chapters, preparationSelection().chapterIds, changed.value, changed.checked)
    : [...document.querySelectorAll('[data-prepare-chapter]:checked:not(:disabled)')].map(input => input.value);
  const query = new URLSearchParams({ subject: subjectId, scope: "custom" });
  query.set("roundPolicy", document.querySelector("#prepare-round-policy").value);
  for (const id of selected) query.append("chapter", id);
  history.replaceState(null, "", "#/prepare?" + query);
  pagePositions.queryChanged();
  syncPreparationTree(app, chapters, selected);
  const questions = preparationQuestions(bank, preparationSelection());
  document.querySelector("#prepare-availability").textContent = pages.prepare.preparationAvailability(questions.length, chapters, selected);
  document.querySelector("#prepare-learning-progress").innerHTML = learningProgressCard(learningProgress(questions, state));
  const start = document.querySelector('[data-action="begin-preparation"]');
  start.textContent = pages.prepare.preparationLabel(questions.length);
  start.disabled = !questions.length;
}
function isPreparationPractice(p = state.practice) {
  return p?.mode === "prepare-diagnostic" || p?.mode === "prepare-training";
}
let preparationMetricsCache;
function currentPreparationMetrics() {
  const practice = currentPreparationPractice(state);
  const cached = preparationMetricsCache;
  if (!cached || cached.bank !== bank || cached.state !== state || cached.attempts !== state.attempts ||
    cached.count !== state.attempts.length || cached.preparation !== state.preparation || cached.practice !== practice)
    preparationMetricsCache = { bank, state, attempts: state.attempts, count: state.attempts.length,
      preparation: state.preparation, practice, metrics: preparationMetrics(bank, state) };
  return preparationMetricsCache.metrics;
}
function preparationStatus(inSession = false) {
  if (!state.preparation) return "";
  const metrics = currentPreparationMetrics();
  const card = preparationStatusCard(metrics);
  if (!inSession) return card;
  return `<details class="session-preparation"><summary><span>本组进度 <strong data-live-field="session-count">${metrics.round.completed} / ${metrics.round.total}</strong></span><span>备考看板</span></summary>${card}</details>`;
}
function preparationQuestionStatus(id) {
  if (!isScorable(qById(id))) return '<p class="preparation-question-status">仅供查阅 · 不计掌握度</p>';
  const result = currentPreparationMetrics().questions.get(id);
  const audit = state.practice?.auditQuestionIds?.includes(id);
  const label = result?.mastered ? "已掌握" : result?.wrongCount ? "待巩固" : "尚未掌握";
  const hint = result?.mastered ? result.uncertain ? "后续优先抽测；不会做可改记为错题" : "后续少量间隔抽测；不会做可改记为错题" : "答对即掌握，答错加入错题本";
  return `<p class="preparation-question-status"><span class="pill ${result?.mastered ? "green" : "blue"}" data-preparation-question-status>${audit ? "随机抽查 · " : ""}${label}</span><small>${hint}</small></p>`;
}
function preparationRoundSummary() {
  const p = state.practice;
  const progress = practiceProgress(p, bank);
  const nextCount = state.preparation ? trainingCount(bank, state.preparation, state) : 0;
  return `<section class="card preparation-summary"><span class="pill blue">${p.mode === "spaced" ? "到期复习" : p.mode === "prepare-diagnostic" ? "备考测评" : `加权训练 · 第 ${p.round} 组`}</span><h2 ${progress.ready && progress.completed ? `data-round-accuracy="${Math.round(progress.correct / progress.completed * 100)}"` : ''}>${progress.ready ? "本组已完成" : "还有题目待完成"}</h2><p>共 ${progress.total} 题，已完成 ${progress.completed} 题，答对 ${progress.correct} 题${progress.completed ? `，正确率 ${Math.round(progress.correct / progress.completed * 100)}%` : ""}。</p><p class="muted">${progress.ready ? nextCount ? "已更新复习重点，下一组优先新题和待巩固题，穿插少量间隔抽查。" : "本场没有需要立即重刷的题，先学习其他范围或次日再抽查。" : "跳过的题目不会按错题计入。请先补完；解答题需选择自评结果。"}</p><div class="flex">${progress.ready ? button(nextCount ? "下一组加权训练" : "本场暂无待练题", "next-training", nextCount ? "" : "disabled", "btn primary") : button("继续完成本组", "complete-preparation", "", "btn primary")}<a href="#/prepare" class="btn">查看备考计划</a></div></section>${preparationStatus()}${preparationTopics()}${trendPanel(bank, state, state.preparation?.id, { esc, attr })}`;
}

function optionHTML(q, response, graded = false, correct = null) {
  const selected = Array.isArray(response) ? response : [response];
  const answers = Array.isArray(q.answer) ? q.answer : [q.answer];
  return `<div class="options">${q.options
    .map((o) => {
      let style = selected.includes(o.id) ? "selected" : "";
      if (graded && isScorable(q)) {
        if (answers.includes(o.id)) style = "correct";
        else if (selected.includes(o.id) && correct === false) style = "wrong";
      }
      return `<button class="option ${style}" data-action="answer-option" data-value="${attr(o.id)}" ${graded ? "disabled" : ""} aria-pressed="${selected.includes(o.id)}"><span class="option-key">${q.type === "boolean" ? (o.id === "true" ? "√" : "×") : esc(o.id)}</span><span class="rich" data-rich="${attr(o.text)}"></span></button>`;
    })
    .join("")}</div>`;
}
function updateSelectedOptions(answer) {
  practiceTutor?.refresh();
  const selected = new Set(Array.isArray(answer) ? answer : [answer]);
  for (const option of app.querySelectorAll('[data-action="answer-option"]')) {
    const pressed = selected.has(option.dataset.value);
    option.classList.toggle("selected", pressed);
    option.setAttribute("aria-pressed", String(pressed));
  }
}
function updateExamProgress(exam) {
  const nav = app.querySelector(".question-nav");
  if (!nav) return;
  const completed = exam.questionIds.filter((id) => hasResponse(qById(id), exam.answers[id])).length;
  const pending = app.querySelector('[data-exam-pending]');
  if (pending) pending.textContent = `未答 ${exam.questionIds.length - completed}`;
  const currentId = exam.questionIds[exam.index];
  nav.querySelector(".card-head .muted").textContent = `${completed}/${exam.questionIds.length}`;
  nav.querySelector('.progress-bar').setAttribute('aria-valuenow', String(completed / exam.questionIds.length * 100));
  nav.querySelector(".progress-bar > span").style.width = `${completed / exam.questionIds.length * 100}%`;
  nav.querySelector(".index-btn.current")?.classList.toggle("answered", hasResponse(qById(currentId), exam.answers[currentId]));
  updateSessionNavigation(app, exam, bank, true);
}
function updateMenu() {
  const menu = app.querySelector('.local-nav');
  if (menu) menu.inert = matchMedia('(max-width:1100px)').matches && !mobileOpen;
  if (!mobileOpen) pagePositions.rememberSidebar();
  toggleMenuMotion(menu, mobileOpen);
  if (mobileOpen) pagePositions.restoreSidebar();
  const control = app.querySelector('[data-action="toggle-menu"]');
  control?.setAttribute('aria-expanded', String(mobileOpen));
  control?.setAttribute('aria-label', mobileOpen ? '收起导航' : '打开导航');
}
function closeMenu(restoreFocus = false) {
  if (!mobileOpen) return;
  mobileOpen = false;
  updateMenu();
  if (restoreFocus) app.querySelector('[data-action="toggle-menu"]')?.focus({ preventScroll:true });
}
function updateTheme() {
  const theme = applyPreferences(state);
  const control = app.querySelector('[data-action="toggle-theme"]');
  if (control) control.innerHTML = icon(theme === "dark" ? "sun" : "moon", 19);
  const focus = app.querySelector('[data-action="toggle-focus"]');
  if (focus) {
    focus.setAttribute("aria-pressed", String(state.studySettings.focus));
    focus.innerHTML = `${icon("target", 15)} ${state.studySettings.focus ? "退出专注" : "专注模式"}`;
  }
}
function answerInput(q, response, graded) {
  if (["single", "multiple", "boolean"].includes(q.type))
    return optionHTML(q, response, graded, currentResponse()?.correct);
  return `<label class="field"><span>${q.type === "solution" ? "写下你的解题过程" : "你的答案"}</span><textarea class="input blank-answer" data-answer-text ${graded ? "disabled" : ""} placeholder="${q.type === "solution" ? "先独立思考，再对照参考解析。支持输入 LaTeX。" : "填写答案；多个可接受形式由题库定义。"}">${esc(response ?? "")}</textarea></label>`;
}
function currentExam() {
  const r = route();
  return r.page === "exam"
    ? state.exams.find((e) => e.id === r.parts[1])
    : null;
}
function currentQuestion() {
  const e = currentExam();
  const p = e ?? state.practice;
  if (!p) return null;
  return qById(p.questionIds[p.index ?? 0]);
}
function currentResponse() {
  const q = currentQuestion();
  return q ? state.practice?.responses[q.id] : null;
}
function questionImageTools(q) {
  return /<img\b/i.test(q.stem + q.options.map(option => option.text).join(''))
    ? button(`${icon('search', 14)} 放大题图`, 'view-question-images', '', 'text-btn') : '';
}
function questionNotice(q) {
  return isScorable(q) ? "" : '<p class="notice" role="note">此题原件缺损或答案待核实，仅供查阅，不计分、不计掌握度，也不安排复习。</p>';
}
function questionKnowledgeButton(q) {
  return studyAids.questionLearningCards(q, bank, state).length ? button('知识卡片', 'question-learning', `data-id="${attr(q.id)}"`, 'text-btn') : '';
}
function questionDetails(q, extraTools = '', rating = '') {
  const guide = questionGuidance(q, state.questionAnnotations);
  const supplement = supplementalAnalysis(q);
  const analysisNote = supplement?.status === 'verified' ? '原资料未附解析，已补充解题说明。'
    : supplement?.status === 'review' ? '已补充推导；原题或选项有疑点，本题仅供查阅。'
      : supplement?.status === 'partial' ? '已补充现存题干的推导；选项缺损，仍待核对。'
        : '原资料未提供可用解析，已列入题目质量清单。';
  const extras = `${q.analysisMissing ? `<p class="format-note">${analysisNote}</p>` : ''}<div class="question-editorial">${rating}${guide.concepts.map(name => `<a class="pill" href="#/practice?concept=${encodeURIComponent(name)}">${esc(name)}</a>`).join('')}${extraTools}${button('学习标注', 'question-annotation', `data-id="${attr(q.id)}"`, 'text-btn')}${button(state.questionFeedback[q.id] ? '纠错记录' : '题目纠错', 'question-feedback', `data-id="${attr(q.id)}"`, 'text-btn')}</div>`;
  const source = q.source?.documentId && q.sourceLabel ? `<p class="source-info">${esc(q.sourceLabel)}</p>` : '';
  return source + extras;
}
function sourceInfo(q) {
  const aids = currentExam()?.status !== 'active';
  return questionNotice(q) + questionDetails(q, (aids ? questionKnowledgeButton(q) : '') + questionImageTools(q),
    aids ? difficultyDetails(q, state.questionAnnotations) : difficultyBadge(q, state.questionAnnotations)) +
    (aids ? studyAids.questionHintsHTML(q, state) : '');
}
let practiceTutor, panelReturn, toolDraft;
const desktopPractice = () => matchMedia('(min-width:1100px)').matches;
function rememberPracticePanel() {
  if (!displayedPractice || !desktopPractice()) return;
  const action = practiceTutor ? 'open-tutor' : document.getElementById('learning-panel').hidden ? null : 'question-learning';
  panelReturn = action ? {sessionId:displayedPractice.id, action} : null;
}
function restorePracticePanel(practice) {
  if (!panelReturn || !practice || !desktopPractice()) return;
  const {sessionId, action} = panelReturn;
  panelReturn = null;
  if (practice.id !== sessionId || practiceTutor || !document.getElementById('learning-panel').hidden) return;
  const trigger = app.querySelector(`.practice-question [data-action="${action}"]`);
  if (trigger) invokeAction(action,trigger);
}
function practiceAIAvailable() {
  return route().page === 'practice' && !state.exams.some(e=>e.status==='active' && e.endsAt>Date.now());
}
function tutorEntry(q,place) {
  if (!q || !practiceAIAvailable()) return '';
  const nav = place==='nav';
  return button(icon('sparkle',nav?18:16)+(nav?' AI 学习助手 '+icon('chevron',14):' 问 AI'),'open-tutor',
    `data-id="${attr(q.id)}" aria-controls="practice-tutor" aria-expanded="false"`,
    place==='tools'?'text-btn':'tutor-entry tutor-entry-'+place);
}
function practiceSource(q) {
  const guide = questionGuidance(q);
  return {
    question:q,key:JSON.stringify([bank.revision,q.id,q.stem]),subject:subject(q.subjectId)?.name,chapter:chapter(q),
    concepts:guide.concepts || [],stars:guide.stars,
    cards:!!app.querySelector('.practice-question [data-action="question-learning"]'),
    readResponse() {
      const answer = state.practice?.responses[q.id]?.answer;
      return {
        answer:Array.isArray(answer)?answer.join('、'):answer || '',
        similar:!!app.querySelector('.practice-question [data-action="practice-similar"]'),
      };
    },
  };
}
function closePracticeTutor(restoreFocus=false) {
  if (!practiceTutor) return;
  const text = app.querySelector('#practice-tutor .ai-compose textarea')?.value;
  const id = app.querySelector('#practice-tutor')?.dataset.questionId;
  toolDraft = text && id ? {session:practiceTutor.sessionId, id, text} : null;
  practiceTutor.close(restoreFocus);
  practiceTutor = null;
  updateNavigationFeedback();
}
function syncPracticeTutor(practice,question) {
  if (!practiceTutor) return;
  const layout = app.querySelector('.question-layout');
  if (!layout || !practice || practiceTutor.sessionId !== practice.id || !practiceAIAvailable()) {
    closePracticeTutor();
    return;
  }
  return practiceTutor.sync(layout,question,practice.index);
}
function practiceQuestionAids(q, response, mixed) {
  return `<div class="practice-question-aids">
    <div class="practice-question-tools">${isScorable(q) ? questionUncertainty(response.uncertain, response.graded) : ''}${questionImageTools(q)}
      ${tutorEntry(q,'tools')}
    </div>
    <div class="practice-study-tools">
      ${mixed ? '' : studyAids.questionHintsHTML(q, state)}
      ${mixed ? '' : questionKnowledgeButton(q)}
      ${questionNotesHTML(q.id, state, { esc, attr })}
    </div>
    <details class="practice-question-more"><summary>更多</summary>
      ${mixed ? '' : questionDetails(q)}<div class="practice-question-tools">${questionDisplayControls()}</div>
    </details>
  </div>`;
}
function resultBox(q, r, { mode = "practice" } = {}) {
  const mixed = mode === METHOD_MIX_MODE;
  const source = mixed ? `<details class="related-learning"><summary>原题来源与学习资料</summary>${sourceInfo(q)}</details>` : '';
  const guide = !mixed && isScorable(q) && (r.correct === false || r.uncertain) ? questionGuidance(q,state.questionAnnotations) : null;
  const prompt = guide && (optionPrompt(q,r,bank) || guide.method);
  const method = prompt ? `<p class="method-mix-feedback"><strong>解题切入点</strong> <span data-rich="${attr(prompt)}"></span></p>` : '';
  return feedbackHTML(q, r, { mode,
    mistake: state.mistakes[q.id], aids: source + studyAids.learningCardsHTML(q, bank, state),
    methodFeedback: mixed ? studyAids.methodMixFeedback(q, bank, state.questionAnnotations) : method,
    followup: !mixed && (r.correct === false || (r.correct === true && r.uncertain)) && similarFreshQuestions(bank, state, q).length
      ? button("练同类新题（最多 3 题）", "practice-similar", `data-id="${attr(q.id)}"`, "btn small") : "" }, { icon, attr, button });
}
function refreshGradedPractice(p, q) {
  const response = p.responses[q.id];
  const submittedWithFocus = document.activeElement?.matches('[data-action="submit-answer"],[data-action="self-grade"]');
  const selfAssessmentFocused = document.activeElement?.matches('[data-action="mark-preparation-incorrect"],[data-action="undo-preparation-incorrect"]');
  if (!patchPracticeAnswer({ root: app, question: q, practice: p, response,
    feedback: resultBox(q, response, { mode: p.mode }),
    status: isPreparationPractice(p) ? preparationStatus(true) : "",
    questionStatus: isPreparationPractice(p) ? preparationQuestionStatus(q.id) : "", progress: practiceProgress(p, bank), renderRich })) {
    if (currentQuestion()?.id === q.id && route().query.has("session")) render();
  }
  const finishGroup = app.querySelector('[data-action="finish-preparation"]');
  const wasHidden = finishGroup?.hidden;
  updateSessionNavigation(app, p, bank);
  practiceTutor?.refresh();
  if (wasHidden && !finishGroup.hidden) animateFeedback(finishGroup);
  requestAnimationFrame(() => {
    if (currentQuestion()?.id !== q.id || !route().query.has("session")) return;
    const label = app.querySelector('.result-box .result-label');
    const announcement = document.querySelector('#answer-announcement');
    announcement.textContent = '';
    requestAnimationFrame(() => { if (currentQuestion()?.id === q.id) announcement.textContent = label?.textContent ?? ''; });
    if (submittedWithFocus) (app.querySelector('[data-action="self-grade"]') ?? app.querySelector('.question-actions [data-action="next-question"],.question-actions [data-action="round-summary"]'))?.focus({ preventScroll: true });
    if (selfAssessmentFocused) (app.querySelector('[data-action="undo-preparation-incorrect"],[data-action="mark-preparation-incorrect"]') ?? app.querySelector('[data-action="next-question"]'))?.focus({ preventScroll: true });
    if (matchMedia('(max-width:600px)').matches)
      label?.closest('.result-summary')?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'instant' : 'smooth' });
  });
}
function questionNavigation(p, exam = false) {
  const completed = exam
    ? Object.keys(p.answers).filter((id) =>
        hasResponse(qById(id), p.answers[id]),
      ).length
    : practiceProgress(p, bank).completed;
  const total = exam ? p.questionIds.length : practiceProgress(p, bank).total;
  const navStart = Math.floor(p.index / 40) * 40;
  return `<aside class="card question-nav" id="question-navigation" aria-labelledby="question-navigation-title"><div class="card-head"><h3 id="question-navigation-title" tabindex="-1">题目导航</h3><span class="muted" style="font-size:10px">${completed}/${total}</span></div>${exam ? '' : tutorEntry(currentQuestion(),'nav')}${total < p.questionIds.length ? `<p class="format-note">进度仅统计可评分题，另有 ${p.questionIds.length-total} 题仅供查阅。</p>` : ''}${exam ? '' : button('返回当前题', 'show-practice-question', 'aria-controls="practice-question-title"', 'text-btn return-to-question')}<div class="progress-bar" data-progress-key="session-${attr(p.id)}" role="progressbar" aria-label="本组完成进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${total ? completed / total * 100 : 0}"><span style="width:${total ? completed / total * 100 : 0}%"></span></div><div class="question-index">${p.questionIds
    .slice(navStart, navStart + 40)
    .map((id, localIndex) => {
      const i = navStart + localIndex;
      const r = exam ? null : p.responses[id];
      const cls = exam
        ? hasResponse(qById(id), p.answers[id])
          ? "answered"
          : ""
        : r?.graded
          ? r.correct === true
            ? "correct"
            : r.correct === false
              ? "wrong"
              : "answered"
          : "";
      return button(
        `${i + 1}<span class="nav-state" aria-hidden="true">${exam ? p.uncertainIds?.includes(id) ? "?" : "" : r?.correct === true ? "✓" : r?.correct === false ? "×" : r?.graded ? "?" : ""}</span>`,
        "navigate-question",
        `data-index="${i}" aria-label="第 ${i + 1} 题" ${i === p.index ? 'aria-current="step"' : ''}`,
        "index-btn " + cls + (i === p.index ? " current" : ""),
      );
    })
    .join(
      "",
    )}</div>${p.questionIds.length > 40 ? `<div class="flex nav-pages">${button("上一组", "navigate-question", `data-index="${Math.max(0, navStart - 40)}" ${navStart === 0 ? "disabled" : ""}`, "btn small")}${button("下一组", "navigate-question", `data-index="${navStart + 40}" ${navStart + 40 >= p.questionIds.length ? "disabled" : ""}`, "btn small")}</div><small class="muted">${navStart + 1}–${Math.min(navStart + 40, p.questionIds.length)} / ${p.questionIds.length}</small>` : ""}${sessionNavigationHTML(p, bank, exam)}<p class="navigator-note">${exam ? "答案会自动保存在当前浏览器。交卷后查看结果与解析。" : "答完一题，再前进一步。练习进度会自动保存。"}</p>${exam ? `<div style="border-top:1px solid var(--line);padding-top:17px;margin-top:19px">${button("提交试卷", "submit-exam", "", "btn coral")}</div>` : ""}</aside>`;
}
function practiceSession() {
  const p = state.practice;
  if (isPreparationPractice(p) && route().query.has("summary")) return preparationRoundSummary();
  const q = currentQuestion();
  if (!q)
    return `<section class="card">${empty("这组练习已不可用", "题库可能发生了变化，请重新选择练习。", button("选择练习", "exit-practice", "", "btn primary"))}</section>`;
  const r = p.responses[q.id] ?? {
    answer: q.type === "multiple" ? [] : "",
    graded: false,
  };
  const mixed = p.mode === METHOD_MIX_MODE;
  const title = mixed ? studyAids.METHOD_MIX_TITLE : p.mode === "prepare-training" ? `加权训练 · 第 ${p.round} 组` : ({
    calendar: "日历练习", similar: "同类新题", spaced: "到期复习", "prepare-diagnostic": "备考测评", random: "随机练习",
    review: "错题回顾", favorites: "收藏练习",
  })[p.mode] ?? "章节练习";
  const scopeChapter = mixed ? chapter({ ...q, chapterId: JSON.parse(rootChapter(bank, q))[1] }) : chapter(q);
  const preparing = isPreparationPractice(p);
  const lastQuestion = p.index === p.questionIds.length - 1;
  const nextLabel = lastQuestion ? "完成本组" : r.graded ? "下一题" : "跳过";
  const submitLabel = !isScorable(q) ? "查看参考（不计分）" : q.type === "solution" ? "查看参考答案" : "确认答案";
  return `<header class="page-head practice-session-heading">
    <div><h1>${title}${p.batch ? ` · 第 ${p.batch.number ?? 1} 组` : ''}</h1><p class="subtitle">${esc(subject(q.subjectId)?.name)} · ${esc(scopeChapter)}</p>
      ${state.suspendedPractice ? button(icon('back',14) + " 返回原练习", "resume-suspended-practice", "", "text-btn practice-return") : ""}</div>
    ${tutorEntry(q,'heading')}
  </header>${preparing ? preparationStatus(true) : ""}
  <div class="question-layout practice-question-layout">
    <section class="card question-main practice-question" data-source-format="${attr(q.source?.format || 'native')}" data-practice-id="${attr(p.id)}" data-question-id="${attr(q.id)}">
      <div class="question-top">
        <div class="practice-question-meta"><span class="pill green">${names[q.type]}</span>${mixed ? '' : difficultyDetails(q, state.questionAnnotations)}</div>
        ${favoriteButton(q.id, state.favorites.includes(q.id))}
      </div>
      ${questionNotice(q)}${mixed ? '<p class="method-mix-prompt">先判断本题考查什么，再选方法作答。</p>' : ''}
      <div id="practice-question-title" class="question-title rich" tabindex="-1" data-rich="${attr(q.stem)}"></div>
      ${answerInput(q, r.answer, r.graded || !isScorable(q))}
      ${r.graded ? resultBox(q, r, { mode: p.mode }) : ""}
      ${preparing ? preparationQuestionStatus(q.id) : ""}
      ${practiceQuestionAids(q, r, mixed)}
      <div class="question-actions">
        ${button(`${icon("back", 13)} 上一题`, "navigate-question", `data-index="${p.index - 1}" ${p.index === 0 ? "disabled" : ""}`, "btn")}
        <span class="grow"></span>${!r.graded ? button(submitLabel, "submit-answer", "", "btn primary") : ""}
        ${button(`<span data-next-label>${nextLabel}</span> ${icon("arrow", 13)}`, "next-question", "", r.graded ? "btn primary" : "btn")}
      </div>
    </section>${questionNavigation(p)}
  </div>${q.type === "fill" ? '<p class="shortcut-hint">填空题按题库答案及可接受答案匹配；等价数学表达式请以原题配置为准。</p>' : ''}`;
}
function requireBundledBank() {
  if (bank.managedBundle === false || !bank.revision?.startsWith("pdf-"))
    throw new Error("自定义题库请通过导出和恢复完整备份跨设备迁移");
  if (state.exams.some((exam) => exam.status === "active"))
    throw new Error("请先完成正在进行的考试，再同步学习进度");
}
const { pages, loadPage } = createPageResources({
  getBank: () => bank, getState: () => state, route, sync, getConfiguredAPI: () => configuredAPI,
  dialog, openDialog, shortDate, lastSync, toast, go,
});
// Capture this before go() records entry. A direct link should never
// launch the tutorial when the reader eventually visits the dashboard.
let firstDashboard = !entryPreferences().entered && ['welcome', 'dashboard'].includes(parseRoute(location.hash).page);
const { dashboard, switchCourse, statsPage } = createOverviewPages({
  getGuideHTML: () => {
    if (entryPreferences().guideDismissed || state.attempts.length || state.practice || state.preparation || state.exams.length) return "";
    return guideHTML({ tutorial:firstDashboard, subjectId:getFilters().subjectId });
  },
  getBank: () => bank, getState: () => state, getKnowledge: () => knowledge, getFilters, subject, qById,
});
const { collectionRow, collectionPage, collectionPageQuestions, selectedCollection, selectCollection, selectCollectionPage, updateCollectionSelection } = createCollectionPages({
  getBank: () => bank, getState: () => state, getFilters, route, subject, chapter, filtersHTML, names,
});
const { examsPage, examPage, timeRemaining, examStatus, recentTemplateButton } = createExamPages({
  getBank: () => bank, getState: () => state, subject, qById, shortDate, bankNotice,
  currentExam, currentQuestion, questionToolbar, sourceInfo, answerInput, questionNavigation, resultBox, names,
});
const practiceScope = createPracticeScope({
  getBank: () => bank, getFilters, getQuery: () => route().query,
  getPool: filters => practicePool(bank, filters, state),
  startPractice, dialog, openDialog, go,
});
const sessionActions = createSessionActions({
  returnToPractice: () => {
    const setupQuery = state.practice?.setupQuery;
    if (typeof setupQuery === "string" && practiceReturn?.id !== state.practice.id) {
      const query = new URLSearchParams(setupQuery);
      query.delete("session");
      go("/practice" + (query.size ? "?" + query : ""));
    } else if (practiceReturn) {
      pendingPracticeScroll = practiceReturn;
      go(practiceReturn.hash.slice(1));
    } else go("/practice");
  },
  getBank: () => bank, getState: () => state, getFilters, route, subject, collectionPageQuestions,
  startPractice, suspendCurrentPractice, persist, go, toast, render, isPreparationPractice, preparationSelection,
  updatePreparationSelection, showConceptDetails, currentQuestion, currentExam,
  updateSelectedOptions, updateExamProgress, tickExam, submitPractice, openDialog,
});

const finalExams = createFinalExamsPage(() => { if (route().page === 'final-exams') render(); });
const linearPractice = createLinearPractice({ render, isActive: () => route().page === 'linear-practice' });
linearPractice.install(app);
let renderPending = false;
let lastView = "";
let preparedPage;

function prepareMarkup(hash, markup) {
  const template = document.createElement('template');
  template.innerHTML = markup;
  return { hash, content:template.content, bank, state, knowledge, version:localEditVersion };
}

// The catalog and saved progress already start loading on the welcome page.
// Build the overview off-screen once, while the action button is running.
export async function prepareHome(shell) {
  const hash = dailyWelcome ? location.hash || '#' + resumeRoute(state, Date.now(), bank) : '#/';
  if (hash !== '#/') {
    const { page } = parseRoute(hash);
    await Promise.all([afterPaint(), loadPage(page),
      studyAidPages.has(page) && !studyAids && loadStudyAids(), pageNeedsMath(page) && prepareMath()]);
    return { hash };
  }
  // This image is a CSS background, so parsing the detached markup alone
  // would leave the first request until after the page switch.
  const artwork = new Image();
  artwork.src = new URL('./assets/flight.svg', import.meta.url).href;
  await afterPaint();
  if (bankError || !shell.isConnected || !shell.hasAttribute('data-leaving')) return;
  return prepareMarkup('#/', dashboard(''));
}

export function enterHome(home) {
  const hash = home?.hash || '#/';
  leaveWelcome();
  if (home?.content) preparedPage = home;
  go(hash.slice(1));
  if (pendingInvite !== null) requestAnimationFrame(openPendingInvite);
}

function loadStudyAids() {
  return aidsRequest ??= import('./study-aids.mjs').then(module => { studyAids = module; })
    .catch(error => { aidsRequest = null; throw error; });
}

function prepareMath() {
  return loadMath().catch(() => toast('公式组件暂时无法加载，将显示原文'))
    .finally(() => { mathReady = true; });
}

function enterPractice(link) {
  const hash = link.hash;
  const target = { page:'practice', query:new URLSearchParams(hash.split('?')[1]) };
  return enterStudy(link.closest('.start-today'), async shell => {
    await Promise.all([afterPaint(), loadPage('practice'), !studyAids && loadStudyAids(), !mathReady && prepareMath()]);
    if (!shell.isConnected || !shell.hasAttribute('data-leaving')) return;
    return prepareMarkup(hash, pageContent(target));
  }, prepared => {
    if (!prepared) return;
    preparedPage = prepared;
    go(hash.slice(1));
  }).catch(() => toast('练习内容暂时无法加载，请检查网络后重试'));
}

let contentLoad = null;
let prefetchBank = null;
function prepareQuestionView(ids) {
  const key = JSON.stringify(ids), currentBank = bank;
  if (contentLoad && (contentLoad.bank !== bank || contentLoad.key !== key)) {
    contentLoad.controller.abort(); contentLoad = null;
  }
  if (!bank.contentCatalog || !ids.length || ids.some(id => !getBankIndex(bank).questions.has(id)) || ids.every(id => loadedQuestion(bank, id))) return "";
  if (!contentLoad) {
    const pending = { bank, key, controller: new AbortController(), error: null };
    contentLoad = pending;
    loadQuestionContent(bank, ids, undefined, { signal: pending.controller.signal }).then(() => {
      if (contentLoad === pending && bank === currentBank) { contentLoad = null; render(); }
    }).catch(error => {
      if (contentLoad === pending && error.name !== 'AbortError') { pending.error = error; render(); }
    });
  }
  return contentLoad?.error
    ? `<section class="card question-placeholder" role="alert"><h2>题目暂时无法加载</h2><p>${esc(contentLoad.error.message)}</p>${button("重新加载题目", "retry-content", "", "btn primary")}<a class="btn" href="#/practice">返回题库</a><a class="btn" href="#/offline">检查离线章节</a></section>`
    : '<section class="card question-placeholder" role="status" aria-busy="true"><p>正在加载题目…</p><div class="question-loading-lines" aria-hidden="true"><span></span><span></span><span></span></div><a class="text-btn" href="#/practice">返回题库</a></section>';
}
function pageContent(r, countWrong) {
  switch (r.page) {
    case 'cet': return pages.cet.cetPage(r.query);
    case 'dashboard': return dashboard();
    case 'about': return aboutPage();
    case 'account': return accountPage(countWrong, state, bank);
    case 'practice':
      if (r.query.has('session') && state.practice) return practiceSession();
      return pages.practice.practiceSetupHTML({ bank, state, filters:getFilters(r), query:r.query, studyAids,
        filtersHTML, collectionRow, practiceOptionsOpen, practiceProgressOpen,
        shownRows:pagePositions.practiceListSize() });
    case 'prepare': return preparationPage();
    case 'spaced': return spacedReviewPage();
    case 'knowledge': return knowledgePage(knowledge, state, r, { esc, attr, icon, button, head }, pagePositions.destination('#/knowledge'));
    case 'review':
    case 'favorites': return collectionPage(r.page);
    case 'exams': return examsPage();
    case 'final-exams': return finalExams.page(r);
    case 'linear-practice': return linearPractice.page();
    case 'exam': return examPage(r.query);
    case 'stats': return statsPage();
    case 'gpa': return pages.gpa.gpaPage();
    case 'ai': return '<section class="tutor-page" aria-label="AI 学习助手"></section>';
    case 'data':
    case 'offline': return head(routes.data) + backupTabs(r.page) +
      (r.page === 'offline' ? offlinePage(offline, bank) : pages.library.dataPage());
    case 'calendar': return revisionCalendarPage(bank, state, r.query);
    case 'quality': return pages.quality.qualityPage();
    case 'reference': return studyAids.referencePage(bank, r.query, state.sectionSelfChecks);
    default: return pages.library.libraryPage();
  }
}

function hasBackupTabs(page) {
  return ['data', 'offline'].includes(page) && !!app.querySelector('.backup-tabs');
}

// Keep the mobile bars usable while the math, reading or English modules arrive.
function renderRoute(r, oldHash) {
  if (preparedPage?.hash === location.hash) return render();
  const {page,query} = r;
  const tabs = app.querySelector('.local-tabs');
  if (!tabs || !matchMedia('(max-width:1100px)').matches || !routes[page] ||
      ['welcome','exam','linear-practice'].includes(page) || query.has('session') || query.has('summary') ||
      hasBackupTabs(page) ||
      oldHash.split('?')[0] === location.hash.split('?')[0]) return render();
  pagePositions.leave();
  const main = app.querySelector('.local-main');
  const title = routes[page];
  const hash = location.hash;
  document.title = title + ' · 知行学习';
  app.querySelector('.local-view-title').textContent = title;
  selectStudyPage(app,page);
  main.removeAttribute('data-enter');
  main.setAttribute('aria-busy','true');
  main.innerHTML = `<div class="route-loading" role="status"><strong>${esc(title)}</strong>${skeleton(3)}</div>`;
  const pending = main.firstElementChild;
  window.scrollTo({top:0,behavior:'instant'});
  updateMenu();
  updateNavigationFeedback(true);
  afterPaint().then(() => {
    if (pending.isConnected && hash === location.hash) render();
  });
}

function pageNeedsMath(page) {
  return !mathReady && !['welcome','dashboard','cet','account','about','data','offline','stats','gpa','calendar'].includes(page);
}

function render() {
  if (renderPending) return;
  renderPending = true;
  queueMicrotask(() => {
    renderPending = false;
    pagePositions.capture();
    const page = route().page;
    const switching = app.querySelector('.route-loading');
    const needsAids = studyAidPages.has(page) && !studyAids;
    const needsMath = pageNeedsMath(page);
    if (switching && page === 'knowledge' && knowledge.loading) {
      ensureKnowledge();
      if (!needsMath) return;
    }
    const pageRequest = storageReady && loadPage(page);
    if (storageReady && (pageRequest || needsAids || needsMath)) {
      const stillCurrent = () => (!switching || switching.isConnected) && route().page === page;
      if (!switching && !hasBackupTabs(page)) app.innerHTML = `<main class="boot" role="status"><div>正在准备学习内容…${skeleton(3)}</div></main>`;
      Promise.all([pageRequest, needsAids && loadStudyAids(), needsMath && prepareMath()]).then(() => {
        if (stillCurrent()) render();
      }, () => {
        if (stillCurrent()) app.innerHTML = '<main class="boot" role="alert"><p>学习内容暂时无法加载。</p><a href="#/">回到学习概览</a><button class="btn" onclick="location.reload()">重新加载</button></main>';
      });
      return;
    }
    draw();
  });
}
let unmountPracticeList, unmountTutor;
function draw() {
  unmountTutor?.();
  unmountTutor = undefined;
  unmountPracticeList?.();
  unmountPracticeList = undefined;
  readingController.detach();
  clearInterval(timerInterval);
  if (storageReady) applyPreferences(state);
  const r = route();
  const page = routes[r.page] ? r.page : "dashboard";
  const prepared = preparedPage;
  preparedPage = null;
  const practice = ["practice", "prepare"].includes(page) && r.query.has("session") && !r.query.has("summary") ? state.practice : null;
  if (displayedPractice && displayedPractice !== practice) {
    pausePracticeQuestion(displayedPractice);
    persist();
  }
  displayedPractice = practice;
  if (practice && !document.hidden && !storageConflicted()) resumePracticeQuestion(practice);
  const exam = currentExam();
  const activeSession = exam?.status === 'active' ? exam : practice;
  studyFullscreen.setAvailable(page !== 'welcome', !!activeSession || page === 'linear-practice');
  if (prefetchBank && (prefetchBank !== bank || !activeSession)) {
    prefetchNextQuestions(prefetchBank, null);
    prefetchBank = null;
  }
  if (displayedExam && displayedExam !== exam) { pauseExamQuestion(displayedExam); persist(); }
  displayedExam = exam?.status === "active" ? exam : null;
  if (displayedExam && !document.hidden && !storageConflicted()) resumeExamQuestion(displayedExam);
  document.body.dataset.studyActivity = (practice || exam?.status === "active") ? "question" : "overview";
  if (page === "welcome") {
    mountWelcome(app);
    updateNavigationGlass(app);
    updateNavigationFeedback();
    watchActiveExams();
    return;
  }
  if (!storageReady) {
    app.innerHTML = '<main id="main" class="boot"><span class="boot-mark">∑</span><p role="status">正在准备学习空间…</p></main>';
    return;
  }
  if (page === 'knowledge') ensureKnowledge();
  if (bankError && !['about','knowledge','cet','gpa','ai','final-exams','linear-practice'].includes(page)) {
    app.innerHTML = `<main id="main" class="boot"><span class="boot-mark">∑</span><h1>题库加载失败</h1>
      <p>请检查网络连接后重试。仍可先阅读资料或练习英语。</p>
      <div class="flex"><button class="btn primary" onclick="location.reload()">重新加载题库</button>
      <a class="btn" href="#/knowledge">学习资料</a><a class="btn" href="#/cet">英语四六级</a></div></main>`;
    return;
  }
  const ids = page === 'exam' && exam ? exam.status === 'submitted' ? examReviewIds(bank, exam, examReviewFilter(r.query)) : [exam.questionIds[exam.index]]
    : practice ? [practice.questionIds[practice.index]] : [];
  let contentNotice = prepareQuestionView(ids);
  const contentPending = !!contentNotice;
  if (contentNotice && activeSession) contentNotice = `<div class="question-layout">${contentNotice}${questionNavigation(activeSession, !!exam)}</div>`;
  if (contentNotice) { pausePracticeQuestion(displayedPractice); pauseExamQuestion(displayedExam); }
  const view = `${location.hash}:${state.practice?.id}:${state.practice?.index}:${exam?.id}:${exam?.index}:${exam?.status}`;
  const backupSwitch = hasBackupTabs(page) && !app.querySelector('.backup-tabs a.active[href="#/' + page + '"]');
  const entering = view !== lastView && !backupSwitch;
  const navOrder = [...app.querySelectorAll('.local-nav a')].map(link => link.hash);
  const navFrom = navOrder.indexOf(app.querySelector('.local-nav a.active')?.hash);
  const navTo = navOrder.indexOf(location.hash.split('?')[0]);
  lastView = view;
  const countWrong = Object.values(state.mistakes).filter(
    (m) => !m.resolved,
  ).length;
  rememberTool(page);
  const toolbarTitle = practice ? "章节练习" : routes[page];
  const brand = `<a class="local-brand" href="#/welcome" aria-label="知行学习 欢迎页">${brandIcon(document.documentElement.dataset.theme)}<strong>知行学习</strong></a>`;
  const toolbar = practiceToolbar(practice, displayedExam, toolbarTitle, displayedExam ? examStatus(displayedExam) : "");
  const utilityActions = button(icon("search", 19), "search", 'aria-label="搜索题目与知识点"', "icon-btn navigation-control toolbar-search") +
    button(icon("settings", 19), "display-settings", 'aria-label="学习显示设置"', "icon-btn navigation-control");
  const theme = button(icon(document.body.classList.contains("dark") ? "sun" : "moon", 19), "toggle-theme", 'aria-label="切换明暗主题"', "icon-btn navigation-control");
  const menu = button(icon("menu", 20), "toggle-menu",
    `aria-label="${mobileOpen ? "收起导航" : "打开导航"}" aria-controls="primary-navigation" aria-expanded="${mobileOpen}"`, "icon-btn navigation-control local-menu");
  const reuse = prepared && location.hash === prepared.hash && prepared.bank === bank && prepared.state === state &&
    prepared.knowledge === knowledge && prepared.version === localEditVersion;
  const content = reuse ? '' : contentNotice || pageContent({ ...r, page }, countWrong);
  const markup = `<div class="local-shell"><header class="local-header"><div class="local-navbar">${brand}${toolbar}<div class="local-header-actions">${studyFullscreen.control()}<div class="local-utility-actions">${utilityActions}</div>${theme}${menu}</div></div></header>${studySidebar(page, countWrong, mobileOpen)}<main id="main" class="local-main" tabindex="-1">${content}<div class="save-indicator" data-failed="${saveFailed}"><span data-save-message role="status" aria-live="polite">${esc(saveMessage)}</span>${button("重试保存", "retry-save", saveFailed ? "" : "hidden", "btn small")}</div>${page === 'account' ? '' : `<footer class="footer"><a href="#/welcome" aria-label="查看起始页">知行学习 · 练习与知识复习</a><a href="#/ai">AI 学习助手</a><a href="#/data">备份与离线</a><a href="#/quality">题目质量与纠错</a>${page === 'dashboard' ? '' : button("学习指南", "open-guide", "", "text-btn")}</footer>`}</main>${activeSession || page === "linear-practice" ? "" : studyTabs(page)}</div>`;
  const focusExamReview = page === 'exam' && exam?.status === 'submitted' && r.query.has('review') &&
    app.querySelector('.exam-filters [aria-current]')?.hash !== location.hash;
  const restoreQuestionPosition = renderStudyLayout(app, markup, activeSession ? {
    key: page + ':' + activeSession.id,
    questionId: contentPending ? null : activeSession.questionIds[activeSession.index],
    index: activeSession.index,
  } : null);
  if (reuse) app.querySelector('.local-main').prepend(prepared.content);
  if (toolDraft && practice && (toolDraft.session !== practice.id || toolDraft.id !== currentQuestion()?.id)) toolDraft = null;
  const alignTutorQuestion = practiceTutor && syncPracticeTutor(practice,contentPending ? null : currentQuestion());
  if (page === 'ai') unmountTutor = pages.ai.openTutor({
    host:app.querySelector('.tutor-page'), view:r.query.get('view'), updateNavigationFeedback,
    resume:resumeRoute(state,Date.now(),bank),
  }).dispose;
  pagePositions.restoreSidebar();
  updateNavigationGlass(app);
  updateNavigationFeedback();
  updateMenu();
  studyFullscreen.update();
  document.title = `${routes[page]} · 知行学习`;
  const main = app.querySelector('#main');
  main.toggleAttribute('data-enter', entering && !pagePositions.sameList(r));
  if (entering && !activeSession && navFrom >= 0 && navTo >= 0 && navFrom !== navTo) {
    main.style.setProperty('--page-x', navTo > navFrom ? '10px' : '-10px');
    main.style.setProperty('--page-y','0px');
  }
  if (entering) showCompletion(main);
  if (page === 'cet') mountCetPage(main.querySelector('.cet-section'), r);
  if (page === 'practice' && !activeSession)
    unmountPracticeList = pages.practice.mountPracticeList(main, bank, collectionRow);
  renderRich(app, page === "exam" && exam?.status === "submitted");
  if (page === "final-exams") {
    for (const column of app.querySelectorAll('.final-exam-transcript')) renderMath(column);
  }
  if (page === 'linear-practice') {
    for (const content of app.querySelectorAll('[data-linear-math]')) renderMath(content);
  }
  if (activeSession && !contentPending) {
    prefetchBank = bank;
    prefetchNextQuestions(bank, activeSession);
  }
  const learningPanelAvailable = !!practice && (practice.mode !== METHOD_MIX_MODE || practice.responses[ids[0]]?.graded);
  studyAids?.syncLearningPanel(activeSession && !contentPending ? currentQuestion() : null, bank, state, learningPanelAvailable);
  if (!contentPending) restorePracticePanel(practice);
  restoreQuestionPosition?.();
  alignTutorQuestion?.();
  readingController.mount(app);
  if (page === 'calendar') {
    updateRevisionScope();
    const date = main.querySelector('#revision-exam-date');
    if (date) import('./glass-date.mjs').then(({ installExamDate }) => {
      if (date.isConnected) installExamDate(date,dialog,openDialog);
    }).catch(error=>console.warn('已保留浏览器日期选择器',error));
  }
  if (page === 'offline' && !offline.state.attempted) offline.ensure();
  attachDropZone();
  if (page === "prepare" && document.querySelector('#prepare-subject')) {
    const selection = preparationSelection();
    syncPreparationTree(app, subject(selection.subjectId).chapters, selection.chapterIds);
  }
  if (page !== 'cet' && !(page === 'knowledge' && knowledge.loading)) {
    pagePositions.restore(r, backupSwitch ? { keepScroll:true } :
      pendingPracticeScroll?.hash === location.hash ? pendingPracticeScroll : null);
  }
  pendingPracticeScroll = null;
  watchActiveExams();
  if (focusExamReview) {
    const review = main.querySelector('#exam-review-start');
    requestAnimationFrame(() => {
      if (!review?.isConnected) return;
      review.focus({ preventScroll:true });
      review.scrollIntoView({ block:'start', behavior:'instant' });
    });
  }
  if (page === 'gpa') pages.gpa.mountGpa(app.querySelector('.gpa'));
  if (page === 'linear-practice') linearPractice.mount();
}
async function mountCetPage(section, route, keepScroll = false) {
  const hash = location.hash;
  const body = section.querySelector('.cet-body');
  await pages.cet.mountCet(section);
  if (!body.isConnected || location.hash !== hash) return;
  if (body.querySelector('input[type=search]')) updateNavigationFeedback();
  pagePositions.restore(route, { keepScroll });
}

function watchActiveExams() {
  if (storageReady && !storageConflicted() && state.exams.some((e) => e.status === "active")) {
    tickExam();
    timerInterval = setInterval(tickExam, 1000);
  }
}
function openDialog(title, body, actions = "") {
  restoreGuard.cancel();
  dialogGeneration++;
  dialog.innerHTML = `<header class="dialog-head"><h2 id="dialog-title">${title}</h2>${button(icon("close", 18), "close-dialog", 'aria-label="关闭"', "icon-btn")}</header><div class="dialog-body">${body}</div>${actions ? `<div class="dialog-actions">${actions}</div>` : ""}`;
  dialog.showModal();
  showCompletion(dialog);
  renderRich(dialog);
}
function confirmDialog(title, body, onConfirm, label = "确认") {
  openDialog(
    title,
    `<p>${body}</p>`,
    `${button("取消", "close-dialog")}${button(label, "confirm-dialog", "", "btn coral")}`,
  );
  dialog._confirm = onConfirm;
}
function download(name, value) {
  const blob = value instanceof Blob ? value : new Blob(
    [typeof value === "string" ? value : JSON.stringify(value)],
    {
      type:
        typeof value === "string"
          ? "text/plain;charset=utf-8"
          : "application/json",
    },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function downloadBackup(name, progressOnly = false, { signal, recordExport = false } = {}) {
  const snapshotBank = bank, snapshotState = structuredClone(state);
  const exportedAt = Date.now();
  if (recordExport) { snapshotState.lastBackupAt = exportedAt; snapshotState.lastBackupKind = progressOnly ? 'progress' : 'full'; }
  const full = progressOnly ? snapshotBank : await materializeBank(snapshotBank);
  if (signal?.aborted) throw new DOMException('恢复已取消', 'AbortError');
  const payload = createBackup(full, snapshotState, progressOnly);
  try { payload.cet = readCet(); }
  catch {
    // A damaged or disabled auxiliary store must not prevent a rescue export.
    if (!window.confirm('无法读取四六级记录。是否仅导出题库学习记录？此备份将不包含四六级进度和作文草稿。'))
      throw new DOMException('已取消导出', 'AbortError');
  }
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  if (blob.size > MAX_BACKUP_BYTES)
    throw new Error(progressOnly ? '进度备份超过 50 MiB，请先连接服务器同步' : '完整备份超过 50 MiB，请导出轻量进度备份或连接服务器同步');
  download(name, blob);
  return exportedAt;
}
function selectFile(mode = "bank") {
  fileMode = mode;
  const el = document.querySelector("#file-input");
  el.value = "";
  el.click();
}
let practiceReturn = null, pendingPracticeScroll = null;
function suspendCurrentPractice() {
  const practice = state.practice;
  if (!practice || practice.temporary || practice.preparationId || (practiceProgress(practice, bank).ready && !practice.batch?.rest.length)) return;
  pausePracticeQuestion(practice);
  state.suspendedPractice = practice;
}
async function startPractice(ids, mode, temporary = false, chapterQuery = null, batch = null) {
  const { page, query } = route();
  const continuing = !!batch;
  if (page === 'practice' && !query.has('session') && !temporary && ['random','sequential'].includes(mode)) {
    const picker = document.querySelector('#round-size');
    const custom = document.querySelector('#round-custom');
    if (picker?.value === 'custom' && !custom.reportValidity()) return;
    const size = Number(picker?.value === 'custom' ? custom.value : picker?.value);
    ({ ids, batch } = splitRound(ids, size, bank));
    if (chapterQuery && query.has('batch')) chapterQuery.set('batch', query.get('batch'));
  }
  const returnPosition = chapterQuery ? { hash: "#/practice" + (chapterQuery.size ? "?" + chapterQuery : ""), y: 0 }
    : page === "practice" && !query.has("session") ? {
      hash:location.hash, y:scrollY, anchor:temporary ? pagePositions.visibleQuestion(ids[0]) : undefined,
    } : null;
  await deferredSaves.flush();
  if (!ids.length) {
    toast(bank.questions.length ? "当前筛选下没有题目" : "请先导入原题库");
    if (!bank.questions.length) go("/library");
    return;
  }
  const previous = state.practice, suspended = state.suspendedPractice;
  if (!continuing) suspendCurrentPractice();
  const practice = { ...createPractice(ids, mode), temporary, ...(batch ? { batch } : {}) };
  if (returnPosition && !temporary && ["random", "sequential", METHOD_MIX_MODE].includes(mode)) practice.setupQuery = (chapterQuery ?? query).toString();
  state.practice = practice;
  try { await persist(); }
  catch (error) { state.practice = previous; state.suspendedPractice = suspended; throw error; }
  if (returnPosition) practiceReturn = { ...returnPosition, id: practice.id };
  go("/practice?session=1");
}
async function submitPractice(manual) {
  const p = state.practice,
    q = currentQuestion();
  if (!p || !q) return;
  const r = p.responses[q.id] ?? { answer: q.type === "multiple" ? [] : "" };
  if (!isScorable(q)) {
    p.responses[q.id] = { ...r, graded: true, correct: null, referenceOnly: true };
    p.updatedAt = Date.now();
    pausePracticeQuestion(p);
    await persist();
    refreshGradedPractice(p, q);
    return;
  }
  if (r.graded && (manual === undefined || typeof r.correct === "boolean"))
    return;
  if (!hasResponse(q, r.answer) && q.type !== "solution") {
    toast("先选择或填写你的答案");
    return;
  }
  p.updatedAt = Date.now();
  if (q.type === "solution" && manual === undefined) {
    p.responses[q.id] = { ...r, graded: true, correct: null };
    await persist();
    refreshGradedPractice(p, q);
    return;
  }
  const correct = manual ?? judge(q, r.answer);
  pausePracticeQuestion(p);
  p.responses[q.id] = { ...r, correct, graded: true };
  recordAttempt(state, q, r.answer, correct, {
    id: `practice:${p.id}:${q.id}`,
    mode: p.mode,
    durationMs: p.questionTimes?.[q.id] ?? 0,
    manual: q.type === "solution",
    uncertain: r.uncertain,
    preparationId: p.preparationId,
    ...(isPreparationPractice(p) ? { practiceId: p.id, round: p.round ?? 0, sessionSize: p.questionIds.length } : {}),
  });
  if (isPreparationPractice(p)) syncPreparationMistakes(bank, state);
  await persist();
  refreshGradedPractice(p, q);
}
async function finishCurrentExam(force = false) {
  const e = currentExam();
  if (!e || e.status !== "active") return;
  const complete = () => {
    finishExam(state, bank, e);
    return persist().then(() => {
      dialog.close();
      render();
      window.scrollTo(0, 0);
    });
  };
  if (force) return complete();
  const pending = e.questionIds.filter(
    (id) => !hasResponse(qById(id), e.answers[id]),
  ).length;
  confirmDialog(
    "确认提交试卷？",
    pending
      ? `还有 ${pending} 道题未作答，未作答将按错误计入。交卷后可查看答案和解析。`
      : "所有题目都已填写，交卷后可查看成绩、答案和解析。",
    complete,
    "提交试卷",
  );
}
async function tickExam() {
  if (storageConflicted()) return;
  const e = currentExam();
  if (e?.status === "active")
    for (const el of document.querySelectorAll("[data-timer]")) {
      el.textContent = timeRemaining(e);
      el.classList.toggle("urgent", e.endsAt - Date.now() < 60000);
    }
  const expired = state.exams.filter(
    (x) => x.status === "active" && Date.now() >= x.endsAt,
  );
  if (expired.length && !autoSubmitting) {
    autoSubmitting = true;
    try {
      for (const x of expired) finishExam(state, bank, x);
      await persist();
      if (e && expired.some((x) => x.id === e.id)) dialog.close();
      render();
      toast("考试时间已到，已自动交卷");
    } catch (err) {
      toast(err.message);
    } finally {
      autoSubmitting = false;
    }
  }
}
function attachDropZone() {
  const z = document.querySelector("#drop-zone");
  if (!z) return;
  z.addEventListener("dragover", (e) => {
    e.preventDefault();
    z.classList.add("drag");
  });
  z.addEventListener("dragleave", () => z.classList.remove("drag"));
  z.addEventListener("drop", (e) => {
    e.preventDefault();
    z.classList.remove("drag");
    fileMode = "bank";
    if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]);
  });
  z.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectFile();
    }
  });
}
function openPendingInvite() {
  if (pendingInvite === null || !storageReady || storageConflicted() || route().page !== 'data') return;
  const invite = pendingInvite;
  pendingInvite = null;
  startPeer('scan', null, invite).catch(error => { if (error.name !== 'AbortError') toast(error.message); });
}

async function startPeer(mode, file, invite) {
  const title = mode === 'history' ? '同步记录' : mode === 'file' ? '合并备份文件' : '扫码同步';
  openDialog(title, '<section class="peer-panel"><p role="status">正在准备学习记录…</p></section>');
  const generation = dialogGeneration;
  let runPeer;
  try {
    await deferredSaves.flush();
    await saving;
    ({ runPeer } = await import('./peer-dialog.mjs'));
  } catch {
    if (generation === dialogGeneration && dialog.open)
      dialog.querySelector('.peer-panel').textContent = '无法准备同步，请检查保存状态、网络或离线题库版本。';
    return;
  }
  if (!dialog.open || generation !== dialogGeneration) return;
  const token = restoreGuard.start();
  const check = () => {
    restoreGuard.assert(token);
    if (!dialog.open || storageConflicted()) throw new DOMException('同步取消', 'AbortError');
  };
  try {
    await runPeer({ mode, file, invite, dialog, bank, state, token, check, async commit(result, options) {
      // Keep the live workspace unchanged until both the snapshot and new logs commit.
      check();
      saving = saveStorage(result.bank, result.state, options);
      try { await saving; } catch (error) { saving = Promise.resolve(); throw error; }
      bank = result.bank;
      state = result.state;
      localEditVersion++;
      render();
    } });
  } finally { restoreGuard.finish(token); }
}

async function readFile(file) {
  if (file.size > MAX_BACKUP_BYTES) {
    toast("文件超过 50 MB，请拆分题库");
    return;
  }
  try {
    const parsed = JSON.parse((await file.text()).replace(/^\uFEFF/, ""));
    if (fileMode === "merge") return await startPeer("file", parsed);
    if (fileMode === "backup") {
      const restored = validateBackup(parsed, bank);
      const previousCet = parsed.cet ? readCet() : null;
      const restoredCet = parsed.cet ? checkCet(parsed.cet) : null;
      confirmDialog(
        "恢复这份学习备份？",
        `将恢复 ${restored.bank.questions.length} 道题、${restored.state.attempts.length} 条作答记录、${restored.state.favorites.length} 条收藏、${restored.state.exams.length} 场考试和 ${Object.keys(restored.state.questionNotes || {}).length} 条笔记，并替换当前学习空间${restoredCet ? "和四六级进度" : ""}。`,
        async () => {
          const prevBank = bank,
            prevState = state;
          bank = restored.bank;
          state = restored.state;
          syncPreparationMistakes(bank, state);
          try {
            await persist({ forgetBases: true, beforeCommit: restoredCet ? () => applyCet(previousCet, restoredCet) : undefined });
            dialog.close();
            go("/");
            render();
            toast("学习数据已恢复");
          } catch (e) {
            bank = prevBank;
            state = prevState;
            throw e;
          }
        },
        "恢复备份",
      );
      return;
    }
    pendingImport = normalizeBank(parsed);
    pendingImport.managedBundle = false;
    const n = pendingImport;
    openDialog(
      "原题已检查，准备导入",
      `<p>共 ${n.subjects.length} 个科目、${n.questions.length.toLocaleString()} 道题。题干、答案和解析保留导入内容。</p><div class="import-details">${n.subjects.map((s) => `${esc(s.name)}：${s.chapters.length} 个章节，${n.questions.filter((q) => q.subjectId === s.id).length} 题`).join("<br>")}</div>${bank.questions.length ? "<p>导入会替换当前题库并重置全部学习记录，包括笔记、纠错、标注、组卷模板和阅读进度。请先导出完整备份。</p>" : "<p>确认后即可开始练习。后续可在题库管理中导出完整备份。</p>"}`,
      `${bank.questions.length ? button("先导出备份", "export-backup") : button("取消", "close-dialog")}${button("确认导入", "confirm-import", "", "btn primary")}`,
    );
  } catch (err) {
    toast(`导入失败：${err.message}`);
  }
}
function showSearch() {
  ensureKnowledge();
  const math = !mathReady && loadMath().then(() => { mathReady = true; })
    .catch(() => toast('公式组件暂时无法加载，将显示原文'));
  openDialog(
    "搜索题目与知识点",
    `<label class="sr-only" for="global-search">搜索题目与知识点</label><input class="input" id="global-search" type="search" placeholder="搜索题目、学习资料…" autocomplete="off"><div class="search-results" id="search-results"><p style="padding:16px 8px">输入关键词，查找数学题目或学习资料。</p></div>`,
  );
  const input = dialog.querySelector('#global-search');
  const results = dialog.querySelector('#search-results');
  input.focus();
  const search = import('./global-search.mjs');
  let timer, composing = false;
  async function update() {
    try {
      const { renderSearchResults } = await search;
      if (!composing && input.isConnected && dialog.open)
        renderSearchResults(results, input.value, { bank, state, knowledge, subject, chapter });
    } catch {
      results.textContent = '搜索暂时无法使用，请检查网络后重试。';
    }
  }
  function schedule() {
    clearTimeout(timer);
    if (!composing) timer = setTimeout(update, 120);
  }
  input.addEventListener('input', schedule);
  input.addEventListener('compositionstart', () => { composing = true; clearTimeout(timer); });
  input.addEventListener('compositionend', () => { composing = false; schedule(); });
  Promise.allSettled([search, math, readingRequest]).then(() => {
    if (input.isConnected && input.value) schedule();
  });
}
function invokeAction(action, el) {
  const transition = sessionTransitions.has(action);
  if (transition && sessionTransitionPending) return;
  if (transition) sessionTransitionPending = true;
  handleAction(action, el).catch(error => {
    if (error.name !== 'AbortError') toast(error.message ?? '操作失败，请重试');
  }).finally(() => { if (transition) sessionTransitionPending = false; });
}
async function handleAction(action, el) {
  if (action === 'install-app') return installApp(openDialog, toast);
  if (action === 'toggle-study-fullscreen') {
    if (el?.closest('dialog')) dialog.close();
    closeMenu();
    return studyFullscreen.toggle();
  }
  if (storageConflicted()) throw new StorageConflictError();
  if (restoreGuard.pending && action !== "close-dialog") {
    toast("正在恢复学习记录，请等待或关闭弹窗取消恢复"); return;
  }
  if (await sessionActions(action, el)) return;
  if (action === 'question-feedback' || action === 'question-annotation') {
    const generation = dialogGeneration, hash = location.hash;
    await loadPage('quality');
    if (generation !== dialogGeneration || hash !== location.hash || storageConflicted()) return;
  }
  switch (action) {
    case 'round-question':
    case 'round-pending':
    case 'round-next':
    case 'round-review': {
      const p = state.practice;
      const fromHome = route().page === 'dashboard';
      if (!p || currentExam() || isPreparationPractice(p) || (!fromHome && !route().query.has('session'))) break;
      if (!(fromHome && action === 'round-next') && (!dialog.open || !dialog.querySelector('.round-report'))) break;
      const report = roundReport(p, bank, state);
      if (action === 'round-question' || action === 'round-pending') {
        const index = action === 'round-question' ? Number(el.dataset.index) : report.pending;
        if (!Number.isInteger(index) || index < 0 || index >= p.questionIds.length) break;
        dialog.close();
        await sessionActions('navigate-question', { dataset:{ index:String(index) } });
        if (fromHome) go('/practice?session=1');
      } else if (action === 'round-next' && report.next) {
        const next = splitRound(report.remaining, p.batch.size, bank, (p.batch.number ?? 1) + 1);
        await startPractice(next.ids, p.mode, false, new URLSearchParams(p.setupQuery), next.batch);
      } else if (action === 'round-next') {
        dialog.close();
        render();
        toast('当前范围已没有符合条件的题目');
      } else if (action === 'round-review' && report.review.length && report.pending < 0) {
        await startPractice(report.review, 'review', true);
      }
      break;
    }
    case 'start-method-mix': {
      const topic = document.querySelector('#method-mix-topic')?.value;
      const mix = topic !== 'integrals' && studyAids.chapterMethodMixes(bank, practicePool(bank, getFilters(), state), state.questionAnnotations)
        .find(item => item.id === topic);
      const ids = topic === 'integrals' ? studyAids.methodMixRound(bank, state) : mix ? studyAids.chapterMethodMixRound(mix, state) : [];
      if (ids.length) await startPractice(ids, METHOD_MIX_MODE);
      else toast('当前题库没有可用的混练题目');
      break;
    }
    case 'practice-presets': {
      const custom = app.querySelector('#round-custom');
      if (custom && !custom.hidden && !custom.reportValidity()) break;
      const { showPracticePresets } = await import('./practice-presets.mjs');
      if (el.isConnected && !dialog.open && !storageConflicted())
        showPracticePresets({ bank, query:route().query, names, openDialog, dialog, go });
      break;
    }
    case 'choose-practice-chapters': practiceScope.open(); break;
    case 'clear-practice-chapters': practiceScope.clear(); break;
    case 'apply-practice-chapters': practiceScope.apply(); break;
    case 'start-practice-from-scope': await practiceScope.start(); break;
    case 'offline-check': await offline.action('check'); break;
    case 'offline-download': await offline.action('download', document.querySelector('#offline-chapter').value); break;
    case 'offline-remove': await offline.action('remove',el.dataset.id); break;
    case 'offline-clean': await offline.action('clean'); break;
    case 'offline-update':
      if (state.exams.some(exam => exam.status === 'active')) { toast('请先完成模拟考试，再更新离线内容'); break; }
      await offline.action('update', null, async () => { await deferredSaves.flush(); await persist(); });
      break;
    case 'revision-week': {
      const form = el.form;
      form.elements.examDate.value = dateFromNumber(dateNumber(dayKey()) + 7);
      form.elements.examDate.dispatchEvent(new Event('change', { bubbles: true }));
      break;
    }
    case 'revision-sprint': {
      const ids = sprintIds(bank,state,revisionSchedule(bank,state));
      if (ids.length) await startPractice(ids,'calendar');
      else toast('今天暂无冲刺安排');
      break;
    }
    case 'revision-section':
    case 'revision-practice': {
      const today = revisionSchedule(bank, state)?.days[0];
      const ids = today?.questionIds ?? [];
      const selected = el.dataset.section ? ids.filter(id => qById(id)?.chapterId === el.dataset.section) : ids;
      if (selected.length) await startPractice(selected.slice(0, 20), 'calendar');
      else toast('今天暂无待完成的安排');
      break;
    }
    case 'revision-day': {
      const schedule = revisionSchedule(bank, state);
      const day = schedule?.days.find(row => row.date === el.dataset.date);
      if (!day) break;
      openDialog(esc(day.date) + ' · 复习安排', `<p>新题 ${day.newIds.length} 道 · 巩固 ${day.reviewIds.length} 道 · 预计 ${day.minutes} 分钟</p><p class="format-note">安排根据实际作答动态更新。</p><ul>${day.questionIds.slice(0, 100).map(id => `<li>${esc(qById(id)?.sourceLabel || chapter(qById(id)) || id)}</li>`).join('')}</ul>${day.questionIds.length > 100 ? '<p>仅展示前 100 道题。</p>' : ''}${!day.questionIds.length ? '<p>这一天没有待完成的题目。</p>' : ''}`,
        (day.date === schedule.today && day.questionIds.length ? button('开始今日安排', 'revision-practice', '', 'btn primary') : '') +
        button(schedule.plan.skippedDates?.includes(day.date) ? '恢复此日安排' : '跳过这一天', 'revision-skip-date', `data-date="${attr(day.date)}"`));
      break;
    }
    case 'revision-skip-date': {
      const previous = state.revisionPlan;
      const schedule = revisionSchedule(bank, state);
      if (!schedule?.days.some(day => day.date === el.dataset.date)) break;
      const dates = new Set(previous.skippedDates);
      if (dates.has(el.dataset.date)) dates.delete(el.dataset.date);
      else dates.add(el.dataset.date);
      state.revisionPlan = normalizeRevisionPlan({ ...previous, skippedDates: [...dates], updatedAt: Date.now() }, bank);
      try { await persist(); }
      catch (error) { state.revisionPlan = previous; throw error; }
      dialog.close();
      render();
      break;
    }
    case 'revision-remove':
      confirmDialog('移除复习计划？', '仅移除考试日期和日历安排，作答、笔记和其他学习记录继续保留。', async () => {
        state.revisionPlan = null; await persist(); dialog.close(); render();
      }, '移除计划');
      break;
    case 'reveal-hint': {
      if (currentExam()?.status === 'active' || currentQuestion()?.id !== el.dataset.id) break;
      const container = el.closest('.method-hint'), level = Number(el.dataset.level);
      const step = container?.querySelector(`[data-hint-step="${level}"]`);
      if (!step) break;
      step.hidden = false; renderRich(step);
      const next = level + 1; el.dataset.level = String(next);
      el.disabled = !container.querySelector(`[data-hint-step="${next}"]`);
      el.textContent = el.disabled ? '提示已全部展开' : `查看第 ${next + 1} 层提示`;
      break;
    }
    case 'close-tutor': closePracticeTutor(true); break;
    case 'close-learning': studyAids.closeLearningPanel(); break;
    case 'show-question-navigation':
    case 'show-practice-question': {
      closePracticeTutor();
      if (action === 'show-question-navigation') studyAids?.closeLearningPanel({focus:false});
      const target = app.querySelector(action === 'show-question-navigation' ? '#question-navigation-title' : '#practice-question-title');
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'instant' : 'smooth' });
      break;
    }
    case 'next-pending-question': {
      const exam = currentExam(), session = exam ?? state.practice;
      if (!session) break;
      const index = nextPendingIndex(pendingQuestionIndices(session, bank, !!exam), session.index);
      if (index !== null) await sessionActions('navigate-question', { dataset:{ index:String(index) } });
      break;
    }
    case 'shortcut-help':
      openDialog('切题与答题操作', '<p>在题目区域左滑切换下一题，右滑返回上一题。长公式仍可横向滚动查看。</p><p>A–D：选择对应选项；Enter：确认练习答案，判分后进入下一题；← / →：切题；Esc：收起知识卡片或 AI 助手。</p><p>输入笔记、填写答案、操作表单或打开弹窗时，答题快捷键暂停。</p>'); break;
    case 'open-tutor': {
      // Mounting the assistant hides the navigation button on desktop.
      const origin = !practiceTutor && el.getBoundingClientRect();
      const generation = dialogGeneration, hash = location.hash;
      await loadPage('ai');
      const q = currentQuestion();
      if (!practiceAIAvailable() || !q || q.id !== el.dataset.id || !el.isConnected ||
          generation !== dialogGeneration || hash !== location.hash || !displayedPractice) break;
      studyAids.closeLearningPanel({focus:false});
      practiceTutor ??= pages.ai.openPracticeTutor({
        sessionId:displayedPractice.id, sourceFor:practiceSource, updateNavigationFeedback,
        panelLens:updateNavigationGlass.panelLens,
        onStudy(kind,id) {
          if (currentQuestion()?.id !== id) return;
          closePracticeTutor();
          const action = kind==='cards'?'question-learning':'practice-similar';
          app.querySelector(`.practice-question [data-action="${action}"]`)?.click();
        },
      });
      syncPracticeTutor(displayedPractice,q);
      if (toolDraft && toolDraft.session === displayedPractice.id && toolDraft.id === q.id) {
        const prompt = app.querySelector('#practice-tutor .ai-compose textarea');
        if (prompt) prompt.value = toolDraft.text;
        toolDraft = null;
      }
      practiceTutor?.reveal(el,origin);
      break;
    }
    case 'question-learning': {
      if (currentExam()?.status === 'active') break;
      const q = qById(el.dataset.id);
      if (q) {
        closePracticeTutor();
        studyAids.openLearningPanel(q, bank, state);
      }
      break;
    }
    case 'next-practice-section': {
      const next = nextPracticeSection(state.practice, bank);
      if (!next || currentExam() || route().page !== 'practice' || !route().query.has('session')) break;
      const mode = state.practice.mode;
      const query = new URLSearchParams({ subject: next.subjectId, chapter: next.chapter.id });
      await startPractice(mode === 'random' ? shuffle(next.questionIds) : next.questionIds, mode, false, query);
      break;
    }
    case 'section-self-check': {
      const card = el.closest('[data-self-check]');
      const field = card.querySelector('textarea');
      const key = card.dataset.selfCheck;
      if (!field.value.trim() || !card.querySelector('details').open) break;
      state.sectionSelfChecks[key] = { answer: field.value, result: el.dataset.result };
      await persist();
      for (const choice of card.querySelectorAll('[data-result]'))
        choice.setAttribute('aria-pressed', String(choice === el));
      card.querySelector('[role="status"]').textContent = el.dataset.result === 'known' ? '已标记会做' : '已标记待复习';
      break;
    }
    case 'resume-suspended-practice': {
      const suspended = state.suspendedPractice;
      if (!suspended) break;
      await deferredSaves.flush();
      const previous = state.practice;
      pausePracticeQuestion(previous);
      state.practice = suspended;
      state.suspendedPractice = previous && !previous.temporary && !previous.preparationId &&
        (previous.batch?.rest.length || !practiceProgress(previous, bank).ready) ? previous : null;
      try { await persist(); }
      catch (error) { state.practice = previous; state.suspendedPractice = suspended; throw error; }
      go("/practice?session=1");
      break;
    }
    case 'practice-similar': {
      const q = qById(el.dataset.id);
      if (q) await startPractice(similarFreshQuestions(bank, state, q), 'similar', true);
      break;
    }
    case 'practice-exam-filter': {
      const exam = state.exams.find(e => e.id === el.dataset.id && e.status === 'submitted');
      if (exam) await startPractice(examReviewIds(bank, exam, el.dataset.filter).filter(id => isScorable(qById(id))), 'review', true);
      break;
    }
    case 'practice-exam-weak': {
      const exam=state.exams.find(e=>e.id===el.dataset.id && e.status==='submitted');
      const ids=exam?.questionIds.filter(id=>exam.results[id]===false && isScorable(qById(id))) || [];
      if(ids.length) await startPractice(ids,'review', true);
      break;
    }
    case 'load-exam-template':
      pages.exams.loadExamTemplate(dialog.querySelector('#exam-template').value); break;
    case 'save-exam-template': {
      const select = dialog.querySelector('#exam-template');
      const errorLabel = dialog.querySelector('#exam-error');
      try {
        const settings=pages.exams.examSettings(), name=dialog.querySelector('#exam-template-name').value.trim();
        if (!name) throw new Error('请填写模板名称');
        const existing=state.examTemplates.find(t=>t.name===name);
        const template={...settings,id:existing?.id || crypto.randomUUID(),name,updatedAt:Date.now()};
        state.examTemplates=normalizeExamTemplates([...state.examTemplates.filter(t=>t.id!==template.id),template],bank);
        await persist();
        const recent = app.querySelector('.exam-recent-template');
        if (recent) recent.innerHTML = recentTemplateButton();
        if (!select.isConnected || !dialog.open) break;
        select.innerHTML = '<option value="">选择模板</option>' + state.examTemplates.map(t =>
          `<option value="${attr(t.id)}">${esc(t.name)}</option>`).join('');
        select.value = template.id;
        errorLabel.textContent = '';
        toast('组卷模板已保存');
      } catch(error) {
        if (!errorLabel.isConnected || !dialog.open) throw error;
        errorLabel.textContent = error.message;
      }
      break;
    }
    case 'delete-exam-template': {
      const selected = dialog.querySelector('#exam-template option:checked');
      const id = selected?.value;
      if(!id) { toast('请先选择模板'); break; }
      state.examTemplates=state.examTemplates.filter(t=>t.id!==id); await persist();
      selected.remove();
      const recent = app.querySelector('.exam-recent-template');
      if (recent) recent.innerHTML = recentTemplateButton();
      toast('组卷模板已删除'); break;
    }
    case 'select-collection-page':
    case 'clear-collection-selection':
      selectCollectionPage(el.dataset.mode, action === 'clear-collection-selection');
      updateCollectionSelection(app, el.dataset.mode); break;
    case 'review-chapter': {
      const questions = collectionPageQuestions('review', el.dataset.group);
      if (questions.length) await startPractice(questions.map(q => q.id), 'review');
      break;
    }
    case 'practice-selected': {
      const questions = selectedCollection(el.dataset.mode);
      if (questions.length) await startPractice(questions.map(q => q.id), el.dataset.mode);
      break;
    }
    case 'print-collection': {
      const mode = el.dataset.mode;
      const selected = selectedCollection(mode);
      const questions = selected.length ? selected : collectionPageQuestions(mode);
      if (!questions.length) { toast('当前没有可导出的题目'); break; }
      el.disabled = true;
      try {
        toast('正在准备题目与插图…');
        const { printableCollection } = await import('./collection-export.mjs');
        const html = await printableCollection(bank, state, questions);
        download(`知行学习-复习打印稿-${dayKey()}.html`, new Blob([html], {type:'text/html;charset=utf-8'}));
        toast('打印稿已导出，打开文件后可打印或保存为 PDF');
      } finally { if (el.isConnected) el.disabled = false; }
      break;
    }
    case 'question-feedback': {
      const q = qById(el.dataset.id);
      if (q) openDialog('题目纠错与核对', pages.quality.feedbackForm(q), `${button('取消', 'close-dialog')}${button('保存记录', 'save-feedback', '', 'btn primary')}`);
      break;
    }
    case 'save-feedback': {
      const id = dialog.querySelector('#feedback-question').value;
      const text = dialog.querySelector('#feedback-text').value.trim();
      if (!text) { dialog.querySelector('#feedback-error').textContent = '请写下问题或核对依据。'; break; }
      const next = { ...state.questionFeedback, [id]: { kind: dialog.querySelector('#feedback-kind').value, text,
        status: dialog.querySelector('#feedback-status').value, updatedAt: Date.now() } };
      state.questionFeedback = normalizeQuestionFeedback(next, new Set(bank.questions.map(q => q.id)));
      await persist(); dialog.close(); render(); toast('个人纠错记录已保存'); break;
    }
    case 'export-feedback': {
      const ids = bank.questions.filter(q => q.answerVerified === false || q.sourceIncomplete || q.analysisMissing || state.questionFeedback[q.id]).map(q => q.id);
      const full = await materializeBank(bank);
      const records = getBankIndex(full).questions;
      download(`知行学习-题目纠错-${dayKey()}.json`, { format: 'zhixing.question-feedback.v1', bankRevision: bank.revision,
        exportedAt: Date.now(), questions: ids.map(id => { const q = records.get(id); return { questionId: id, sourceLabel: q.sourceLabel,
          source: q.source, answerVerified: q.answerVerified, analysisMissing: q.analysisMissing, sourceIncomplete: q.sourceIncomplete,
          feedback: state.questionFeedback[id] || null }; }) });
      toast('纠错清单已导出'); break;
    }
    case 'question-annotation': {
      const q = qById(el.dataset.id);
      if (q) openDialog('个人学习标注', pages.quality.annotationForm(q), `${button('取消', 'close-dialog')}${button('保存标注', 'save-annotation', '', 'btn primary')}`);
      break;
    }
    case 'save-annotation': {
      const id = dialog.querySelector('#annotation-question').value;
      const concepts = [...new Set(dialog.querySelector('#annotation-concepts').value.split(/[,，]/).map(s => s.trim()).filter(Boolean))];
      const next = { ...state.questionAnnotations, [id]: { difficulty: /^[1-5]$/.test(dialog.querySelector('#annotation-difficulty').value) ? difficultyCategory(Number(dialog.querySelector('#annotation-difficulty').value)) : dialog.querySelector('#annotation-difficulty').value,
        ...(/^[1-5]$/.test(dialog.querySelector('#annotation-difficulty').value) ? { stars:Number(dialog.querySelector('#annotation-difficulty').value) } : {}),
        concepts, method: dialog.querySelector('#annotation-method').value.trim(), updatedAt: Date.now() } };
      try { state.questionAnnotations = normalizeQuestionAnnotations(next, new Set(bank.questions.map(q => q.id))); }
      catch (error) { dialog.querySelector('#annotation-error').textContent = error.message; break; }
      await persist(); dialog.close(); render(); toast('个人学习标注已保存'); break;
    }
    case 'show-question-preview': {
      const id = el.dataset.id;
      if (!qById(id)) break;
      const selectedBank = bank;
      openDialog('题目预览', '<p role="status">正在加载题目…</p>');
      const generation = dialogGeneration;
      try {
        await loadQuestionContent(selectedBank, [id]);
        if (!dialog.open || generation !== dialogGeneration || bank !== selectedBank) break;
        const q = qById(id);
        openDialog('题目预览', `<p>${esc(q.sourceLabel || id)}</p>${difficultyDetails(q, state.questionAnnotations)}<div class="question-preview-content" data-source-format="${attr(q.source?.format || 'native')}"><div class="rich" data-rich="${attr(q.stem)}"></div>${q.options.map(o => `<div class="preview-option"><b>${esc(o.id)}</b><div class="rich" data-rich="${attr(o.text)}"></div></div>`).join('')}</div>`, `${button('关闭', 'close-dialog')}${button('练这道题', 'practice-one', `data-id="${attr(id)}"`, 'btn primary')}`);
      } catch (error) {
        if (dialog.open && generation === dialogGeneration) openDialog('题目暂时未加载', `<p>${esc(error.message)}</p>`, button('重试预览', 'show-question-preview', `data-id="${attr(id)}"`, 'btn primary'));
      }
      break;
    }
    case "retry-save":
      await persist(); break;
    case "expand-guide":
      el.setAttribute("aria-expanded", String(el.closest('.tutorial').classList.toggle('expanded')));
      break;
    case "open-guide":
      openDialog("学习指南", guideHTML({ tutorial:true, replay:true, subjectId:getFilters().subjectId }));
      break;
    case "tutorial-try": case "tutorial-check": case "tutorial-back":
      changeLesson(action, el);
      break;
    case "finish-tutorial":
    case "dismiss-guide":
      if (el.closest("dialog")) { dialog.close(); break; }
      firstDashboard = false;
      rememberEntry({ guideDismissed: true });
      render();
      queueMicrotask(() => app.querySelector('.start-today .drop-action, .daily-task-items .btn, .course-tab.active')?.focus({preventScroll:true}));
      break;
    case 'retry-content':
      contentLoad?.controller.abort(); contentLoad = null; render(); break;
    case "question-notes":
      if (qById(el.dataset.id)) openDialog("错因与个人笔记", questionNotesHTML(el.dataset.id, state, { esc, attr }, { open: true }), button("完成", "close-dialog"));
      break;
    case "display-settings":
      openDialog("学习显示设置", displaySettingsHTML(state, studyFullscreen), button("完成", "close-dialog", "", "btn primary"));
      break;
    case "restore-display":
      confirmDialog("恢复默认显示？", "外观、玻璃浓度、阅读排版、动效和全屏方式将恢复默认设置，专注布局将关闭。学习记录会保留。", async () => {
        state.theme = "system";
        state.studySettings = defaultStudySettings();
        updateTheme();
        await persist();
        toast("已恢复默认显示");
      }, "恢复默认");
      break;
    case "toggle-focus":
      state.studySettings.focus = !state.studySettings.focus;
      applyPreferences(state);
      el.setAttribute("aria-pressed", String(state.studySettings.focus));
      el.innerHTML = `${icon("target", 15)} ${state.studySettings.focus ? "退出专注" : "专注模式"}`;
      await persist();
      break;
    case "zoom-image":
      if (el.dataset.figureLoading || !el.naturalWidth) break;
      openDialog("查看题图", imageViewerHTML([el]), button("关闭", "close-dialog"));
      break;
    case "view-question-images": {
      const images = [...app.querySelectorAll('.question-main .rich img, .question-main .readable-formula')];
      if (!images.length || images.some(image => image.matches('img') && (image.dataset.figureLoading || !image.naturalWidth))) {
        toast("题图尚未加载完成，请稍后重试"); break;
      }
      openDialog("题图与公式", imageViewerHTML(images), button("关闭", "close-dialog"));
      break;
    }
    case "select-question-image": {
      selectQuestionImage(dialog, el);
      break;
    }
    case "toggle-formula-original":
      await toggleFormulaOriginal(dialog, el);
      break;
    case "reset-image-zoom":
      document.querySelector("#image-zoom").value = "100";
      document.querySelector("#image-zoom").dispatchEvent(new Event("input", { bubbles: true }));
      break;
    case "toggle-uncertain": {
      const q = currentQuestion(), exam = currentExam();
      if (!q) return;
      if (exam && (exam.status !== "active" || Date.now() >= exam.endsAt)) { await tickExam(); return; }
      if (!exam && state.practice?.responses[q.id]?.graded) return;
      let uncertain;
      if (exam) {
        exam.uncertainIds ??= [];
        uncertain = !exam.uncertainIds.includes(q.id);
        exam.uncertainIds = uncertain ? [...exam.uncertainIds, q.id] : exam.uncertainIds.filter((id) => id !== q.id);
        const symbol = app.querySelector(".index-btn.current .nav-state");
        if (symbol) symbol.textContent = uncertain ? "?" : "";
      } else {
        const response = state.practice.responses[q.id] ??= { answer: q.type === "multiple" ? [] : "", graded: false };
        response.uncertain = !response.uncertain;
        state.practice.updatedAt = Date.now();
        uncertain = response.uncertain;
      }
      el.setAttribute("aria-pressed", String(uncertain));
      el.textContent = uncertain ? "? 已标记拿不准" : "? 这题拿不准";
      await persist();
      break;
    }
    case "peer-file":
      selectFile("merge");
      break;
    case "peer-create":
    case "peer-quick":
    case "peer-scan":
    case "peer-history":
      await startPeer(action.slice(5));
      break;
    case "cloud-connect":
      pages.library.showCloudConnect();
      break;
    case "cloud-do-connect": {
      const control = el;
      control.disabled = true;
      try {
        await sync.connect(document.querySelector("#cloud-api").value.trim(), document.querySelector("#cloud-token").value.trim());
        document.querySelector("#cloud-token").value = "";
        dialog.close(); render();
        toast("已连接，学习进度尚未变更");
      } catch (error) {
        const info = app.querySelector('.cloud-info');
        if (info) info.open = true;
        throw error;
      } finally { control.disabled = false; }
      break;
    }
    case "cloud-disconnect":
      sync.disconnect(); render(); toast("已断开同步连接");
      break;
    case "cloud-upload":
      requireBundledBank();
      confirmDialog("上传本机学习进度？", "将以当前浏览器的作答、收藏、错题、考试和知识点进度替换服务器进度。服务器保留最近 10 次旧版本。", async () => {
        requireBundledBank();
        await saving;
        await sync.upload({ format: PROGRESS_FORMAT, bankRevision: bank.revision, state: structuredClone(state) });
        render(); toast("学习进度已上传");
      }, "确认上传");
      break;
    case "cloud-download":
      requireBundledBank();
      confirmDialog("恢复服务器学习进度？", "将替换当前浏览器的学习进度，并先自动下载一份本机完整备份。题库内容保持原样。", async () => {
        requireBundledBank();
        const dialogAtStart = dialogGeneration;
        await deferredSaves.flush();
        await saving;
        if (!dialog.open || dialogAtStart !== dialogGeneration) throw new DOMException('恢复已取消', 'AbortError');
        const token = restoreGuard.start();
        try {
        const remote = await sync.read({ signal: token.controller.signal });
        restoreGuard.assert(token);
        if (!remote.payload) throw new Error("服务器还没有学习进度，请先从有进度的设备上传");
        if (!supportsRevision(bank, remote.payload.bankRevision)) throw new Error("两端题库版本不一致，请先更新网站或使用完整备份迁移");
        const restored = validateBackup({ format: PROGRESS_BACKUP_FORMAT, bankRevision: remote.payload.bankRevision, state: remote.payload.state }, bank);
        // Finish any exam that expired while the remote snapshot was idle.
        for (const exam of restored.state.exams)
          if (exam.status === "active" && exam.endsAt <= Date.now()) finishExam(restored.state, bank, exam);
        if (restored.state.exams.some((exam) => exam.status === "active"))
          throw new Error("服务器进度包含正在进行的考试，请在原设备完成后重新上传");
        await saving;
        restoreGuard.assert(token);
        requireBundledBank();
        await downloadBackup(`知行学习-同步前备份-${dayKey()}.json`, false, { signal: token.controller.signal });
        restoreGuard.assert(token);
        const previous = state;
        state = normalizeKnowledgeRecords(restored.state);
        syncPreparationMistakes(bank, state);
        try { await persist({ forgetBases: true }); } catch (error) { state = previous; throw error; }
        restoreGuard.finish(token);
        go("/data"); render(); toast("服务器进度已恢复");
        } finally { restoreGuard.finish(token); }
      }, "确认恢复");
      break;
    case "open-knowledge":
      if (knowledge.articles.some((article) => article.id === el.dataset.id))
        go("/knowledge/" + el.dataset.id);
      break;
    case "reload-final-exams":
      finalExams.retry();
      break;
    case "reload-knowledge":
      knowledge = await loadKnowledge();
      render();
      break;
    case "knowledge-recall": {
      const article = knowledge.articles.find((a) => a.id === el.dataset.id);
      if (!article || article.kind !== "note") return;
      await deferredSaves.flush();
      go(`/knowledge/${article.id}?recall=1`);
      break;
    }
    case "knowledge-recalled": {
      const id = el.dataset.id;
      if (!state.knowledgeRecallDrafts[id]?.trim() || !document.querySelector(".recall-reference[open]")) return;
      if (!state.knowledgeRecalled.includes(id)) state.knowledgeRecalled.push(id);
      await persist();
      el.textContent = "已完成回忆核对";
      el.disabled = true;
      break;
    }
    case "knowledge-read":
    case "knowledge-favorite": {
      if (el.hasAttribute("aria-busy")) break;
      const id = el.dataset.id;
      if (!knowledge.articles.some((article) => article.id === id)) return;
      const key =
        action === "knowledge-read" ? "knowledgeRead" : "knowledgeFavorites";
      const previous = state[key];
      const next = previous.includes(id)
        ? previous.filter((value) => value !== id)
        : [...previous, id];
      state[key] = next;
      el.setAttribute("aria-busy", "true");
      try {
        await persist();
      } catch (error) {
        if (state[key] === next) state[key] = previous;
        throw error;
      } finally {
        el.removeAttribute("aria-busy");
      }
      if (action === "knowledge-favorite" && el.closest(".reading-toolbar")) {
        if (el.isConnected && state[key] === next)
          updateFavoriteButton(el, next.includes(id), reducedMotion());
      } else render();
      break;
    }
    case "knowledge-scroll":
      if (matchMedia('(max-width:700px)').matches && el.closest('.reading-toc details'))
        el.closest('details').open = false;
      if (/^knowledge-heading-\d+$/.test(el.dataset.target))
        document
          .getElementById(el.dataset.target)
          ?.scrollIntoView({ behavior: reducedMotion() ? "instant" : "smooth", block: "start" });
      break;
    case "toggle-menu":
      mobileOpen = !mobileOpen;
      updateMenu();
      break;
    case "close-menu":
      mobileOpen = false;
      updateMenu();
      break;
    case "toggle-theme":
      state.theme = document.body.classList.contains("dark") ? "light" : "dark";
      changeTheme(el, updateTheme);
      await persist();
      break;
    case "close-dialog":
      restoreGuard.cancel();
      if (dialog.querySelector("[data-note-id]")) {
        await deferredSaves.flush();
        dialog.close();
        render();
      }
      dialog.close();
      pendingImport = null;
      break;
    case "confirm-dialog": {
      const confirm = dialog._confirm;
      if (!confirm || dialog._confirming === confirm) return;
      dialog._confirming = confirm;
      try { await confirm(); if (dialog._confirm === confirm) dialog.close(); }
      finally { if (dialog._confirming === confirm) dialog._confirming = null; }
      break;
    }
    case "search":
      showSearch();
      break;
    case "goal":
      openDialog(
        "给今天，设一个小目标",
        `<p style="margin-bottom:18px">适合自己的节奏，才容易坚持。每天 1–200 题。</p><div class="field"><label for="daily-goal">每日题量</label><input id="daily-goal" class="input" type="number" min="1" max="200" value="${state.dailyGoal}"></div>`,
        `${button("取消", "close-dialog")}${button("保存目标", "save-goal", "", "btn primary")}`,
      );
      break;
    case "save-goal": {
      const n = Number(document.querySelector("#daily-goal").value);
      if (!Number.isInteger(n) || n < 1 || n > 200) {
        toast("请输入 1–200 的整数");
        return;
      }
      state.dailyGoal = n;
      await persist();
      dialog.close();
      render();
      toast("今日目标已更新");
      break;
    }
    case "choose-file":
      selectFile();
      break;
    case "restore-backup":
      selectFile("backup");
      break;
    case "confirm-import": {
      if (!pendingImport) return;
      const oldBank = bank,
        oldState = state;
      const theme = state.theme;
      bank = pendingImport;
      state = { ...emptyState(), theme };
      try {
        await persist({ forgetBases: true });
        pendingImport = null;
        dialog.close();
        go("/");
        render();
        toast(`已导入 ${bank.questions.length} 道题`);
      } catch (err) {
        bank = oldBank;
        state = oldState;
        throw err;
      }
      break;
    }
    case "download-template":
      download("知行学习-原题导入模板.json", {
        format: BANK_FORMAT,
        source: { name: "NeuMathe", note: "填入实际导出的原题内容" },
        subjects: bank.subjects,
        questions: [],
      });
      toast("空白模板已下载，题目字段可在格式说明中查看");
      break;
    case "import-help":
      openDialog(
        "题库导入格式",
        `<p>顶层使用 <code>subjects</code> 和 <code>questions</code>。科目包含 id、name、chapters；章节包含 id 和 name。题目需提供：</p><div class="import-details"><b>id</b>：唯一题目 ID<br><b>subjectId / chapterId</b>：对应的科目与章节 ID<br><b>type</b>：single、multiple、boolean、fill、solution<br><b>stem</b>：原题题干，支持 HTML 与 LaTeX<br><b>options</b>：[{"id":"A","text":"选项原文"}, …]<br><b>answer</b>：选项 ID、ID 数组或原题答案<br><b>analysis</b>：原题解析<br><b>acceptedAnswers</b>：填空题的其他可接受答案（可选）<br><b>concepts</b>：知识点名称数组（可选），相同名称用于跨章节关联</div><p>也接受 subject_id、chapter_id、title、choices、explanation 等常见字段。数字题型编码需先明确映射，避免错误判题。内容会安全排版；导入前请核对数据来源。</p>`,
        button("下载格式说明", "download-guide", "", "btn primary"),
      );
      break;
    case "download-guide":
      download("知行学习-导入格式说明.txt", IMPORT_GUIDE);
      break;
    case "export-bank":
      download(`知行学习-题库-${dayKey()}.json`, await materializeBank(bank));
      toast("题库已导出");
      break;
    case "export-backup":
      state.lastBackupAt = await downloadBackup(`知行学习-完整备份-${dayKey()}.json`, false, { recordExport:true });
      state.lastBackupKind = 'full'; await persist(); render();
      toast("完整备份已导出");
      break;
    case "export-progress":
      state.lastBackupAt = await downloadBackup(`知行学习-进度备份-${dayKey()}.json`, true, { recordExport:true });
      state.lastBackupKind = 'progress'; await persist(); render();
      toast("进度备份已导出，恢复时需要相同版本的内置题库");
      break;
    case "reset-data":
      confirmDialog(
        "清空当前学习记录？",
        "全部学习记录都会删除，包括答题、收藏、错题、考试、笔记、纠错、标注、组卷模板、阅读进度和同步快照。当前题库及四六级记录保留。此操作无法撤销，建议先导出备份。",
        async () => {
          state = emptyState();
          await persist({ journal: null });
          go("/");
          render();
          toast("学习记录已清空");
        },
        "确认清空",
      );
      break;
    case "toggle-favorite": {
      if (el.hasAttribute("aria-busy")) break;
      const id = el.dataset.id;
      const previous = state.favorites;
      const has = previous.includes(id);
      const favorites = has ? previous.filter(i => i !== id) : [...previous, id];
      state.favorites = favorites;
      el.setAttribute("aria-busy", "true");
      try {
        await persist();
      } catch (error) {
        if (state.favorites === favorites) state.favorites = previous;
        throw error;
      } finally {
        el.removeAttribute("aria-busy");
      }
      if (!el.isConnected) break;
      if (el.closest(".collection-item")) {
        render();
        toast("已取消收藏");
      } else {
        updateFavoriteButton(el, !has, reducedMotion());
      }
      break;
    }
    case "resolve-mistake": {
      if (!isScorable(qById(el.dataset.id))) { toast("此题待核实，不计掌握度"); return; }
      if (state.preparation) {
        const metrics = currentPreparationMetrics();
        if (metrics.pool.some((q) => q.id === el.dataset.id) && !metrics.questions.get(el.dataset.id)?.mastered) {
          toast("请先独立答对这道题；答对即掌握，后续仍会间隔抽测");
          return;
        }
      }
      if (state.mistakes[el.dataset.id])
        state.mistakes[el.dataset.id].resolved = true;
      await persist();
      render();
      toast("已标记掌握，继续加油");
      break;
    }
    case "mark-preparation-incorrect": {
      const q = currentQuestion();
      const p = state.practice;
      if (!q || !markPreparationIncorrect(bank, state, q.id)) return;
      await persist();
      if (state.practice === p && currentQuestion()?.id === q.id) refreshGradedPractice(p, q);
      toast("已改记为错题，加入错题本并继续巩固");
      break;
    }
    case "undo-preparation-incorrect": {
      const q = currentQuestion(), p = state.practice;
      if (!q || !undoPreparationIncorrect(bank, state, q.id)) {
        toast("这道题已有新的错题记录，无法撤销本次自评");
        return;
      }
      await persist();
      if (state.practice === p && currentQuestion()?.id === q.id) refreshGradedPractice(p, q);
      toast("已撤销自评，恢复本次作答结果");
      break;
    }
    case "reuse-exam-template":
    case "create-exam":
      pages.exams.examOptions(el.dataset.template);
      break;
    case "begin-exam": {
      let settings;
      try { settings=pages.exams.examSettings(); }
      catch(error) { const el=document.querySelector('#exam-error');el.className='inline-error';el.textContent=error.message;return; }
      const exam=createExam(drawExam(bank,settings).map(q=>q.id),settings.minutes,settings.subjectId);
      exam.chapters=settings.chapters;
      exam.allocation=settings.allocation;
      state.exams.push(exam);
      await persist();
      go("/exam/" + exam.id);
      break;
    }
    case "submit-exam":
      await finishCurrentExam();
      break;
  }
}
const IMPORT_GUIDE = `知行学习题库导入说明\n\n题目、答案与解析请使用实际原始数据。本说明不包含 NeuMathe 原题。\n\nJSON 结构：\n{\n "format":"local-neumathe.bank.v1",\n "source":{"name":"题库来源"},\n "subjects":[{"id":"math","name":"科目名称","chapters":[{"id":"chapter-1","name":"章节名称"}]}],\n "questions":[{\n  "id":"全局唯一ID", "subjectId":"math", "chapterId":"chapter-1",\n  "type":"single", "stem":"原题题干",\n  "options":[{"id":"A","text":"原选项A"},{"id":"B","text":"原选项B"}],\n  "answer":"A", "analysis":"原题解析", "difficulty":"medium", "tags":[], "concepts":["知识点名称"]\n }]\n}\n\n题型：single 单选，multiple 多选，boolean 判断，fill 填空，solution 解答。\n多选 answer 使用选项 ID 数组，例如 ["A","C"]。\n判断题默认选项 ID 为 true / false（字符串），也可提供自定义选项。\n填空 answer 为字符串或可接受答案数组；acceptedAnswers 可补充其他写法。\n填空只比较规范化文本，不提供符号代数等价判定。\n解答题保留原答案并由学习者对照自评。\n题干与解析支持常见 HTML 排版和 $…$、$$…$$、\\(…\\)、\\[…\\] LaTeX 公式。\n不执行 HTML 中的脚本、事件或其他主动内容。\n导入会替换题库并重置现有学习数据；导入前请先导出完整备份。\n学习数据只保存在本浏览器，完整备份可用于换设备。\n`;
document.addEventListener("click", (event) => {
  if (mobileOpen && !event.target.closest('.local-nav,.local-utility-actions,[data-action="toggle-menu"]')) {
    closeMenu();
    if (event.target.closest('.local-main')) { event.preventDefault(); return; }
  }
  const start = event.target.closest('.start-today .drop-action');
  if (start && !event.defaultPrevented && event.button === 0 &&
      !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    enterPractice(start);
    return;
  }
  if (event.target.closest('[data-guide-destination]')) {
    rememberEntry({ guideDismissed: true });
    if (dialog.open) dialog.close();
  }
  const el = event.target.closest('.option[data-action="answer-option"]') ?? event.target.closest("[data-action]");
  if (el) {
    event.preventDefault();
    invokeAction(el.dataset.action, el);
  } else if (event.target.closest(".local-nav a,.local-tabs a,.account-group a,.account-recent a,.local-brand,[data-return-directory]")) {
    const link = event.target.closest('.local-nav a,.local-tabs a,.account-group a,.account-recent a,[data-return-directory]');
    if (link && !event.defaultPrevented && event.button === 0 &&
        !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      const destination = link.hasAttribute('data-return-directory')
        ? pagePositions.destination('#/final-exams') : pagePositions.destination(link.hash);
      if (destination !== link.hash) {
        event.preventDefault();
        go(destination.slice(1));
      }
    }
    mobileOpen = false;
    updateMenu();
  }
});
document.addEventListener("toggle", (event) => {
  if (!event.target.isConnected) return;
  if (event.target.matches('.practice-options')) practiceOptionsOpen = event.target.open;
  if (event.target.matches('.practice-progress')) practiceProgressOpen = event.target.open;
}, true);
document.addEventListener('submit', async event => {
  if (event.target.matches('[data-reference-filter]')) {
    event.preventDefault();
    const fields = new FormData(event.target), query = new URLSearchParams();
    for (const key of ['subject','chapter','q']) {
      const value = String(fields.get(key) || '').trim();
      if (value) query.set(key,value);
    }
    go('/reference' + (query.size ? '?' + query : ''));
    return;
  }
  if (event.target.matches('[data-question-jump]')) {
    event.preventDefault();
    const form = event.target, session = currentExam() ?? state.practice;
    if (!session || form.dataset.sessionId !== session.id || !form.reportValidity()) return;
    const index = Number(new FormData(form).get('questionNumber')) - 1;
    if (Number.isSafeInteger(index) && index >= 0 && index < session.questionIds.length)
      invokeAction('navigate-question', { dataset:{ index:String(index) } });
    return;
  }
  if (event.target.id !== 'revision-plan-form') return;
  event.preventDefault();
  const form = event.target, submit = form.querySelector('[type="submit"]');
  if (submit.disabled || !form.reportValidity()) return;
  const error = form.querySelector('#revision-form-error');
  if (storageConflicted() || restoreGuard.pending) { error.textContent = '请先处理学习数据恢复或页面版本冲突，再保存计划'; return; }
  submit.disabled = true;
  const previous = state.revisionPlan;
  try {
    const fields = new FormData(form), now = Date.now();
    const examDate = String(fields.get('examDate'));
    const difference = dateNumber(examDate) - dateNumber(dayKey(now));
    if (!(difference >= 1 && difference <= 730)) throw new Error('请选择未来 1 至 730 天内的考试日期');
    const plan = normalizeRevisionPlan({ title: String(fields.get('title')), examDate,
      subjectId: String(fields.get('subjectId')), chapterIds: fields.getAll('revision-chapter'),
      ...revisionAvailability(form),
      createdAt: previous?.createdAt ?? now, updatedAt: now }, bank);
    state.revisionPlan = plan;
    if (!revisionSchedule(bank, state).total) throw new Error('所选范围没有可评分题，请调整章节');
    await persist();
    go('/calendar'); toast('复习日历已保存');
  } catch (failure) {
    state.revisionPlan = previous;
    error.textContent = failure.message; submit.disabled = false;
  }
});
document.addEventListener("change", (event) => {
  if (event.target.matches('.tutorial-answers input')) {
    event.target.closest('.tutorial').querySelector('[data-action="tutorial-check"]').disabled = false;
    return;
  }
  if (event.target.matches('#round-size,#round-custom')) {
    const picker = document.querySelector('#round-size'), custom = document.querySelector('#round-custom');
    custom.hidden = picker.value !== 'custom';
    if (!custom.hidden && event.target === picker) custom.focus();
    const query = route().query;
    if (custom.hidden || custom.validity.valid) {
      query.set('batch', custom.hidden ? picker.value : custom.value);
      const size = app.querySelector('[data-directory-size]');
      if (size) size.textContent = Math.min(Number(size.dataset.total), Number(query.get('batch')) || Number(size.dataset.total)) + ' 题';
      history.replaceState(history.state, '', '#/practice?' + query);
      pagePositions.queryChanged();
    }
    return;
  }
  if (event.target.matches('[data-final-exam-year]')) {
    go(event.target.value.slice(1));
    return;
  }
  if (event.target.matches('[data-reference-subject],[data-reference-chapter]')) {
    const form = event.target.form;
    if (event.target.matches('[data-reference-subject]')) form.elements.chapter.value = '';
    form.requestSubmit();
    return;
  }
  if (event.target.id === 'offline-subject') {
    offline.state.selectedSubject = event.target.value;
    const rows = offline.state.manifest.chapters.filter(c => c.subjectId === event.target.value);
    offline.state.selectedChapter = rows[0]?.id;
    document.querySelector('#offline-chapter').innerHTML = rows.map(c => `<option value="${attr(c.id)}">${c.parentId?'　↳ ':''}${esc(c.name)} · ${c.questions} 题 · ${formatBytes(c.bytes)}</option>`).join('');
  }
  if (event.target.matches('#offline-subject,#offline-chapter')) {
    const chapter = document.getElementById('offline-chapter').value;
    offline.state.selectedChapter = chapter;
    document.getElementById('offline-estimate').textContent = offlineEstimate(offline.state,chapter);
    return;
  }
  if (event.target.id === 'revision-subject') {
    const id = event.target.value;
    document.querySelector('#revision-scope').innerHTML = revisionScopeHTML(bank, id, subject(id).chapters.filter(c => !c.parentId).map(c => c.id));
    updateRevisionScope();
    return;
  }
  if (event.target.matches('[data-revision-chapter]')) { updateRevisionScope(event.target); return; }
  if (event.target.id === 'revision-exam-date') { updateRevisionScope(null, false); return; }
  if (event.target.matches('[data-collection-selected]')) {
    selectCollection(event.target.dataset.mode, event.target.value, event.target.checked);
    updateCollectionSelection(app, event.target.dataset.mode); return;
  }
  if (event.target.matches("[data-reading-section]")) {
    go(`/knowledge/${route().parts[1]}?chapter=${encodeURIComponent(event.target.value)}`);
    return;
  }
  if (event.target.matches("[data-study-setting]")) {
    const key = event.target.dataset.studySetting;
    if (key === "theme") state.theme = event.target.value;
    else if (key === 'glassTint') {
      state.studySettings.glassTint = event.target.valueAsNumber;
      applyGlassTint(state.studySettings.glassTint);
      persist();
      return;
    }
    else state.studySettings[key] = key === "focus" ? event.target.checked : event.target.value;
    updateTheme(); persist();
    return;
  }
  if (event.target.matches("[data-review-minutes]")) {
    const query = route().query;
    query.set("reviewMinutes", event.target.value);
    history.replaceState(null, "", "#/" + route().page + "?" + query);
    pagePositions.queryChanged();
    return;
  }
  if (event.target.matches("#prepare-round-policy")) { updatePreparationSelection(); return; }
  if (event.target.matches("#trend-plan")) {
    const query = route().query;
    query.set("plan", event.target.value);
    history.replaceState(null, "", "#/" + route().page + "?" + query);
    pagePositions.queryChanged();
    document.querySelector("#preparation-trends").outerHTML = trendPanel(bank, state, event.target.value, { esc, attr });
    return;
  }
  if (event.target.matches("#prepare-subject")) {
    go("/prepare?subject=" + encodeURIComponent(event.target.value));
    return;
  }
  if (event.target.matches("[data-prepare-chapter]")) {
    updatePreparationSelection(event.target);
    return;
  }
  if (event.target.matches("[data-practice-chapter]")) {
    practiceScope.change(event.target);
    return;
  }
  if (event.target.matches("#exam-subject")) {
    document.querySelector("#exam-chapter-options").innerHTML = pages.exams.examChapterOptions(event.target.value);
    document.querySelector("#exam-all-chapters").checked = true;
    pages.exams.updateExamAvailability();
    return;
  }
  if (event.target.matches('#exam-distribution')) { pages.exams.updateExamAvailability(); return; }
  if (event.target.matches("[data-exam-chapter]")) {
    document.querySelector("#exam-all-chapters").checked = false;
    pages.exams.updateExamAvailability();
    return;
  }
  if (event.target.matches("#exam-all-chapters")) {
    for (const input of dialog.querySelectorAll("[data-exam-chapter]")) input.checked = false;
    pages.exams.updateExamAvailability();
    return;
  }
  if (event.target.matches("[data-knowledge-query]")) {
    const query = route().query;
    const value = event.target.value.trim();
    value ? query.set("q", value) : query.delete("q");
    go("/knowledge" + (query.size ? "?" + query : ""));
    return;
  }
  const f = event.target.dataset.filter;
  if (f) {
    const query = route().query;
    query.delete("session");
    event.target.value ? query.set(f, event.target.value) : query.delete(f);
    if (f === "subject") query.delete("chapter");
    if (f === "subject" || f === "chapter") clearPracticeChapters(query);
    query.delete("page");
    go("/" + route().page + (query.size ? "?" + query : ""));
  }
});
document.addEventListener('invalid', event => {
  const options = event.target.closest('#revision-plan-form .revision-extra');
  if (options) options.open = true;
}, true);
document.addEventListener("input", (event) => {
  if (event.target.closest('#revision-plan-form') && ['minutesPerDay','weekendMinutes','skippedDates'].includes(event.target.name)) {
    updateRevisionScope(null, false);
    return;
  }
  if (event.target.id === 'display-glass') {
    // Preview the drag locally. The native change event commits it once.
    applyGlassTint(event.target.valueAsNumber, event.target.closest('.display-settings'));
    dialog.querySelector('#glass-value').value = event.target.value + '%';
    return;
  }
  if (event.target.matches('[data-self-check-answer]')) {
    const card = event.target.closest('[data-self-check]');
    const key = card.dataset.selfCheck;
    state.sectionSelfChecks[key] = { answer: event.target.value.slice(0, 2000), result: '' };
    for (const choice of card.querySelectorAll('[data-result]')) {
      choice.disabled = !event.target.value.trim();
      choice.setAttribute('aria-pressed', 'false');
    }
    card.querySelector('[role="status"]').textContent = '';
    scheduleSave();
    return;
  }
  if (event.target.id === "image-zoom") {
    updateImageZoom(dialog, Number(event.target.value));
    return;
  }
  if (event.target.matches("[data-recall-text]")) {
    const id = event.target.dataset.recallText;
    state.knowledgeRecallDrafts[id] = event.target.value.slice(0, 10000);
    const check = app.querySelector('[data-action="knowledge-recalled"]');
    if (check && !state.knowledgeRecalled.includes(id)) check.disabled = !event.target.value.trim();
    scheduleSave();
    return;
  }
  if (event.target.matches("[data-answer-text]")) {
    const q = currentQuestion(),
      exam = currentExam();
    if (!q) return;
    if (exam) {
      if (exam.status !== "active" || Date.now() >= exam.endsAt) {
        tickExam();
        return;
      }
      exam.answers[q.id] = event.target.value;
      updateExamProgress(exam);
    } else {
      const p = state.practice;
      if (!p) return;
      p.responses[q.id] = {
        ...(p.responses[q.id] ?? { graded: false }),
        answer: event.target.value,
      };
      practiceTutor?.refresh();
      p.updatedAt = Date.now();
    }
    scheduleSave();
  }
});
document.querySelector("#file-input").addEventListener("change", (e) => {
  if (e.target.files[0]) readFile(e.target.files[0]);
});
dialog.addEventListener("close", () => { restoreGuard.cancel(); });
dialog.addEventListener("cancel", () => restoreGuard.cancel());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      dialog.close();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.isComposing || event.keyCode === 229 || event.target.closest?.('.glass-popup')) return;
  if (event.key === 'Escape' && !dialog.open && mobileOpen) { event.preventDefault(); closeMenu(true); return; }
  if (event.key === 'ArrowDown' && event.target.matches('[data-action="toggle-menu"]')) {
    event.preventDefault(); mobileOpen = true; updateMenu();
    app.querySelector('.local-nav a')?.focus({ preventScroll:true }); return;
  }
  if (event.key === 'Escape' && !dialog.open && practiceTutor) { event.preventDefault(); closePracticeTutor(true); return; }
  if (event.key === 'Escape' && !dialog.open && !document.getElementById('learning-panel').hidden) { event.preventDefault(); studyAids.closeLearningPanel(); return; }
  if (event.key === 'Escape' && !dialog.open && studyFullscreen.inLayout()) {
    event.preventDefault(); invokeAction('toggle-study-fullscreen', document.activeElement); return;
  }
  if (!event.repeat && !dialog.open && !mobileOpen && !storageConflicted() && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey &&
      !event.target.closest('input,textarea,select,[contenteditable],a,summary,[role="button"],#practice-tutor') && document.body.dataset.studyActivity === 'question' && document.querySelector('.question-main')) {
    const q = currentQuestion(), session = currentExam() ?? state.practice;
    if (/^[a-d]$/i.test(event.key)) {
      const option = document.querySelector(`.option[data-value="${event.key.toUpperCase()}"]:not(:disabled)`);
      if (option) { event.preventDefault(); option.click(); return; }
    }
    if (['ArrowLeft','ArrowRight'].includes(event.key)) {
      const index = session.index + (event.key === 'ArrowLeft' ? -1 : 1);
      if (index >= 0 && index < session.questionIds.length) {
        event.preventDefault(); invokeAction('navigate-question', { dataset:{ index:String(index) } }); return;
      }
    }
    if (event.key === 'Enter' && (!event.target.closest('button') || event.target.matches('.option'))) {
      const action = document.querySelector('[data-action="submit-answer"]') ?? (!currentExam() ? document.querySelector('.question-actions [data-action="next-question"],.question-actions [data-action="round-summary"]') : null);
      if (action) { event.preventDefault(); action.click(); return; }
    }
  }
  if (["Enter", " "].includes(event.key) && event.target.matches('img[data-action="zoom-image"]')) {
    event.preventDefault(); handleAction("zoom-image", event.target);
  }
  if (event.key === "Enter" && event.target.matches("[data-knowledge-query]")) {
    event.preventDefault();
    event.target.dispatchEvent(new Event("change", { bubbles: true }));
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (dialog.open) dialog.close();
    showSearch();
  }
});
function updateKeyboardInset() {
  const editing = document.activeElement?.matches('textarea,input:not([type="checkbox"])');
  const inset = editing && window.visualViewport && visualViewport.scale === 1 ? Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) : 0;
  // The glass engine observes root styles. Focusing a navigation link
  // should leave every surface alone when the keyboard stays closed.
  const style = document.documentElement.style;
  if ((style.getPropertyValue('--keyboard-inset') || '0px') !== inset + 'px')
    style.setProperty('--keyboard-inset', inset + 'px');
}
window.visualViewport?.addEventListener('resize', updateKeyboardInset);
window.visualViewport?.addEventListener('scroll', updateKeyboardInset);
document.addEventListener('focusin', event => {
  const inStudyTools = matchMedia('(max-width:600px)').matches && document.body.dataset.studyActivity === 'question' &&
    event.target.closest('.local-utility-actions');
  if (mobileOpen && !inStudyTools && !event.target.closest('.local-nav,[data-action="toggle-menu"]')) closeMenu();
});
matchMedia('(max-width:1100px)').addEventListener('change', event => {
  const navigationFocused = !!document.activeElement?.closest('.local-nav');
  mobileOpen = false; updateMenu();
  if (event.matches && navigationFocused) app.querySelector('[data-action="toggle-menu"]')?.focus({ preventScroll:true });
});
document.addEventListener('focusin', updateKeyboardInset);
document.addEventListener('focusout', () => requestAnimationFrame(updateKeyboardInset));
window.addEventListener("hashchange", event => {
  rememberPracticePanel();
  closePracticeTutor();
  pendingInvite = takeInvite();
  mobileOpen = false;
  if (route().page !== 'welcome') rememberEntry();
  restoreGuard.cancel();
  readingController.detach();
  deferredSaves.flush().catch(() => {});
  if (dialog.open) dialog.close();
  const destination = route();
  const { page, query } = destination;
  const cet = page === 'cet' && !query.has('doc') && !query.has('set') &&
    app.querySelector('.cet-section:not([data-doc])');
  if (cet) {
    pagePositions.leave();
    cet.closest('main').removeAttribute('data-enter');
    pages.cet.switchCetTabs(cet, query);
    updateMenu();
    updateNavigationFeedback();
    mountCetPage(cet, destination, true);
    return;
  }
  if (page !== 'dashboard') firstDashboard = false;
  if (page === 'dashboard' && app.querySelector('.course-tabs') && switchCourse(app)) {
    pagePositions.queryChanged();
    updateMenu();
    updateNavigationGlass(app);
    updateNavigationFeedback();
  } else {
    renderRoute(destination, new URL(event.oldURL).hash);
  }
  if (pendingInvite !== null) requestAnimationFrame(openPendingInvite);
  if (query.has('session') || query.has('summary') || ['welcome','exam','linear-practice','cet'].includes(page) ||
      (page === 'knowledge' && knowledge.loading)) {
    pagePositions.leave();
    window.scrollTo({ top:0, behavior:'instant' });
  }
});
document.addEventListener("visibilitychange", () => {
  document.documentElement.toggleAttribute("data-background-hidden", document.hidden);
  if (storageConflicted()) return;
  if (document.hidden) {
    readingController.capture();
    pausePracticeQuestion(displayedPractice);
    pauseExamQuestion(displayedExam);
    deferredSaves.flush().catch(() => {});
    if (displayedExam || displayedPractice) persist();
  } else {
    if (!storageConflicted()) resumePracticeQuestion(displayedPractice);
    resumeExamQuestion(displayedExam);
    if (displayedExam) persist();
    tickExam();
  }
});
document.addEventListener("focusout", (event) => {
  if (event.target.matches("[data-answer-text],[data-recall-text],[data-question-note],[data-self-check-answer]")) deferredSaves.flush().catch(() => {});
});
window.addEventListener("pagehide", () => {
  closePracticeTutor();
  readingController.capture();
  pausePracticeQuestion(displayedPractice);
  pauseExamQuestion(displayedExam);
  deferredSaves.flush().catch(() => {});
  if (displayedExam || displayedPractice) persist();
});
window.addEventListener('pageshow', event => {
  // The assistant removes its forms and credentials on pagehide.
  if (event.persisted && route().page === 'ai') render();
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (state.theme === "system") updateTheme();
});
matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", () => { if (storageReady) updateTheme(); });
render();
loadConfig().then(api => { configuredAPI = api; });

async function loadWorkspace() {
  const data = await openStorage({ onCatalogProgress:catalogProgress });
  bank = data.bank;
  bankError = data.bankError;
  if (Array.isArray(data.readingIndex?.articles) && data.readingIndex.sources && knowledge.loading)
    Object.assign(knowledge, { articles:data.readingIndex.articles, sources:data.readingIndex.sources });
  else ensureKnowledge();
  const originalState = JSON.stringify(data.state);
  state = normalizeKnowledgeRecords({ ...emptyState(), ...data.state });
  if (state.practice) state.practice.questionStartedAt = null;
  if (state.preparation?.session) state.preparation.session.questionStartedAt = null;
  syncPreparationMistakes(bank, state);
  storageReady = true;
  for (const e of state.exams) e.questionStartedAt = null;
  for (const exam of state.exams)
    if (exam.status === "active" && exam.endsAt <= Date.now())
      finishExam(state, bank, exam);
  if (data.needsSave || JSON.stringify(state) !== originalState) await persist();
  else setSaveState("已保存到此浏览器");
  return data.notice;
}

const workspaceReady = loadWorkspace();
try {
  const notice = await workspaceReady;
  if (!dailyWelcome && !location.hash) history.replaceState(null, "", "#" + resumeRoute(state, Date.now(), bank));
  if (route().page !== "welcome") rememberEntry();
  render();
  if (notice && !bankError) toast(notice);
  openPendingInvite();
} catch (err) {
  cancelWelcomeExit();
  if (err instanceof StorageConflictError) render();
  else
  app.innerHTML = `<div class="boot"><span class="boot-mark">∑</span><h1>暂时无法打开学习空间</h1><p>请允许此网站使用浏览器存储，或在普通浏览窗口中重试。</p><p>${esc(err.message)}</p><button class="btn" onclick="location.reload()">重新打开</button></div>`;
}
