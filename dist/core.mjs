import { defaultStudySettings, normalizeStudySettings } from "./preferences.mjs";
import { pauseExamQuestion } from "./exam-timing.mjs";
import { normalizeQuestionNotes } from "./question-notes.mjs";
import { normalizeReadingPositions } from "./knowledge-reading.mjs";
import { COMPACT_BACKUP_FORMAT, PROGRESS_BACKUP_FORMAT, expandBank } from "./backup-codec.mjs";
import { getAttemptIndex } from "./attempt-index.mjs";
import { normalizeQuestionFeedback, normalizeQuestionAnnotations, questionGuidance, matchesDifficulty } from './question-guidance.mjs';
import { normalizeExamTemplates } from './exam-design.mjs';
import { normalizeRevisionPlan } from './revision-planner.mjs';
import { analysisReview } from './supplemental-analysis.mjs';
import { chemistryId, migrateQuestionIds, retiredChemistryPack, supportsRevision } from './question-aliases.mjs';
export const VERSION = 1;
export const BANK_FORMAT = "local-neumathe.bank.v1";
export const BACKUP_FORMAT = "local-neumathe.backup.v1";
const chapterSets = [
  [
    "calculus",
    "高等数学",
    "函数、变化与空间",
    [
      "函数与极限",
      "导数与微分",
      "微分中值定理",
      "不定积分",
      "定积分及其应用",
      "微分方程",
      "空间解析几何",
      "多元函数微分学",
      "重积分",
      "曲线积分与曲面积分",
      "无穷级数",
    ],
  ],
  [
    "linear",
    "线性代数",
    "从向量到线性空间",
    [
      "行列式",
      "矩阵",
      "向量与线性相关",
      "线性方程组",
      "特征值与特征向量",
      "二次型",
    ],
  ],
  [
    "probability",
    "概率论与数理统计",
    "在不确定中寻找规律",
    [
      "随机事件与概率",
      "随机变量及其分布",
      "多维随机变量",
      "随机变量的数字特征",
      "大数定律与中心极限定理",
      "样本与抽样分布",
      "参数估计",
      "假设检验",
    ],
  ],
];
export const DEFAULT_SUBJECTS = chapterSets.map(
  ([id, name, description, chapters]) => ({
    id,
    name,
    description,
    chapters: chapters.map((name, i) => ({ id: `${id}-${i + 1}`, name })),
  }),
);
export function emptyBank() {
  return {
    format: BANK_FORMAT,
    subjects: structuredClone(DEFAULT_SUBJECTS),
    questions: [],
    source: { name: "", note: "" },
    importedAt: null,
  };
}
export function emptyState() {
  return {
    version: VERSION,
    attempts: [],
    favorites: [],
    mistakes: {},
    exams: [],
    practice: null,
    suspendedPractice: null,
    sectionSelfChecks: {},
    preparation: null,
    preparationHistory: [],
    theme: "system",
    studySettings: defaultStudySettings(),
    knowledgeRecallDrafts: {},
    knowledgePositions: {},
    readingHistory: [],
    lastBackupAt: null,
    lastBackupKind: null,
    examTemplates: [],
    questionNotes: {},
    questionFeedback: {},
    questionAnnotations: {},
    knowledgeRecalled: [],
    dailyGoal: 20,
    revisionPlan: null,
    knowledgeRead: [],
    knowledgeFavorites: [],
  };
}
export const uid = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;
export function textOnly(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function string(value) {
  return String(value ?? "").trim();
}
function requireText(value, label) {
  const result = string(value);
  if (!result) throw new Error(`缺少${label}`);
  return result;
}
const typeAliases = {
  single: "single",
  single_choice: "single",
  单选题: "single",
  单选: "single",
  multiple: "multiple",
  multiple_choice: "multiple",
  多选题: "multiple",
  多选: "multiple",
  boolean: "boolean",
  true_false: "boolean",
  判断题: "boolean",
  fill: "fill",
  fill_blank: "fill",
  填空题: "fill",
  solution: "solution",
  essay: "solution",
  解答题: "solution",
  计算题: "solution",
};
// The catalog only carries option IDs. Full question chunks always keep
// their own original labels, even when the IDs are also A through D.
const catalogOptions = Object.freeze(['A','B','C','D'].map(id => Object.freeze({id,text:id})));

export function normalizeBank(input, { allowEmpty = false, allowCatalog = false } = {}) {
  if (input?.contentCatalog && (!allowCatalog || input.contentCatalog.format !== 'zhixing.question-catalog.v1' ||
      input.contentCatalog.revision !== input.revision))
    throw new Error('题库目录不能作为完整题库导入，请选择完整题库或进度备份');
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new Error("题库必须是包含 subjects 和 questions 的 JSON 对象");
  if (!Array.isArray(input.subjects) || !input.subjects.length)
    throw new Error("题库缺少 subjects（科目与章节）");
  if (
    !Array.isArray(input.questions) ||
    (!input.questions.length && !allowEmpty)
  )
    throw new Error("questions 为空，请加入原题后再导入");
  if (input.questions.length > 100000)
    throw new Error("单次最多导入 100,000 题");
  const subjectIds = new Set();
  const chapterKeys = new Set();
  const subjects = input.subjects.map((s, i) => {
    const id = requireText(s.id ?? s.subject_id, `第 ${i + 1} 个科目 ID`);
    if (subjectIds.has(id)) throw new Error(`科目 ID 重复：${id}`);
    subjectIds.add(id);
    if (!Array.isArray(s.chapters))
      throw new Error(`科目「${s.name ?? id}」缺少 chapters`);
    const chapters = [];
    function flatten(items, parentId = null) {
      for (const c of items) {
        const cid = requireText(c.id ?? c.chapter_id ?? c.key, "章节 ID");
        const key = `${id}:${cid}`;
        if (chapterKeys.has(key)) throw new Error(`章节 ID 重复：${cid}`);
        chapterKeys.add(key);
        chapters.push({
          id: cid,
          name: requireText(c.name ?? c.chapter_name ?? c.title, "章节名称"),
          parentId: c.parentId ?? parentId,
          questionCount: c.questionCount,
          documentId: c.documentId,
        });
        if (Array.isArray(c.children)) flatten(c.children, cid);
      }
    }
    flatten(s.chapters);
    return {
      id,
      name: requireText(s.name ?? s.subject_name, "科目名称"),
      description: string(s.description),
      ...(s.symbol ? { symbol: string(s.symbol) } : {}),
      chapters,
    };
  });
  const ids = new Set();
  const questions = input.questions.map((item, i) => {
    const q =
      item.question && typeof item.question === "object" ? item.question : item;
    const at = `第 ${i + 1} 题`;
    const id = requireText(q.id ?? q.question_id, `${at} ID`);
    if (["__proto__", "constructor", "prototype"].includes(id))
      throw new Error(`${at} ID 使用了保留名称，请换用唯一题号`);
    if (ids.has(id))
      throw new Error(`题目 ID 重复：${id}。不同科目的题目也需要唯一 ID`);
    ids.add(id);
    const subjectId = requireText(q.subjectId ?? q.subject_id, `${at}科目 ID`);
    const chapterId = requireText(q.chapterId ?? q.chapter_id, `${at}章节 ID`);
    if (
      !subjectIds.has(subjectId) ||
      !chapterKeys.has(`${subjectId}:${chapterId}`)
    )
      throw new Error(`${at}引用了不存在的科目或章节`);
    const type = typeAliases[q.type ?? q.question_type];
    if (!type)
      throw new Error(
        `${at}题型不明确，请使用 single / multiple / boolean / fill / solution`,
      );
    const stem = requireText(q.stem ?? q.title ?? q.content, `${at}题干`);
    const analysis = String(q.analysis ?? q.explanation ?? q.solution ?? "");
    let options = q.options ?? q.choices ?? [];
    if (!Array.isArray(options) && typeof options === "object")
      options = Object.entries(options).map(([id, text]) => ({ id, text }));
    if (!Array.isArray(options)) throw new Error(`${at}选项格式错误`);
    const standard = input.contentCatalog && options.length === catalogOptions.length &&
      catalogOptions.every(({id}, j) => options[j] === id);
    options = standard ? catalogOptions : options.map((o, j) =>
      typeof o === "string"
        ? { id: String.fromCharCode(65 + j), text: o }
        : {
            id: string(o.id ?? o.key ?? String.fromCharCode(65 + j)),
            text: String(o.text ?? o.content ?? o.label ?? ""),
          },
    );
    if (type === "boolean" && !options.length)
      options = [
        { id: "true", text: "正确" },
        { id: "false", text: "错误" },
      ];
    if (["single", "multiple", "boolean"].includes(type) && options.length < 2)
      throw new Error(`${at}至少需要两个选项`);
    if (!standard && (
      new Set(options.map((o) => o.id)).size !== options.length ||
      options.some((o) => !o.id || !o.text.trim())
    ))
      throw new Error(`${at}选项 ID 重复或选项内容为空`);
    let answer = q.answer ?? q.correct_answer;
    if (answer === undefined || answer === null || answer === "")
      throw new Error(`${at}缺少答案`);
    if (type === "boolean" && typeof answer === "boolean")
      answer = String(answer);
    if (type === "multiple" && !Array.isArray(answer)) {
      try {
        const parsed = JSON.parse(answer);
        answer = Array.isArray(parsed)
          ? parsed
          : string(answer).split(/[,，;；\s]+/);
      } catch {
        answer = string(answer).split(/[,，;；\s]+/);
      }
    }
    if (["single", "multiple", "boolean"].includes(type)) {
      const values = (Array.isArray(answer) ? answer : [answer]).map(string);
      if (
        !values.length ||
        values.some((a) => !options.some((o) => o.id === a)) ||
        new Set(values).size !== values.length
      )
        throw new Error(`${at}答案与选项 ID 不匹配`);
      if (type !== "multiple" && values.length !== 1)
        throw new Error(`${at}应只有一个正确选项`);
      answer = type === "multiple" ? values : values[0];
    } else answer = Array.isArray(answer) ? answer.map(String) : String(answer);
    return {
      id,
      subjectId,
      chapterId,
      ...(Array.isArray(q.alsoInChapters) && q.alsoInChapters.length ? {
        alsoInChapters: [...new Set(q.alsoInChapters.filter(c => chapterKeys.has(subjectId + ':' + c) && c !== chapterId))],
      } : {}),
      type,
      stem,
      options,
      answer,
      analysis,
      acceptedAnswers: Array.isArray(q.acceptedAnswers)
        ? q.acceptedAnswers.map(String)
        : [],
      difficulty: ["easy", "medium", "hard"].includes(q.difficulty)
        ? q.difficulty
        : "medium",
      tags: Array.isArray(q.tags) ? q.tags.map(String) : [],
      concepts: Array.isArray(q.concepts) ? [...new Set(q.concepts.map(string).filter(Boolean))] : [],
      source: q.source,
      sourceLabel: string(q.sourceLabel),
      searchText: string(q.searchText),
      previewText: string(q.previewText),
      previewHasImages: !!q.previewHasImages,
      answerVerified: q.answerVerified,
      ...(q.answerOrigin ? { answerOrigin: string(q.answerOrigin) } : {}),
      ...(q.sourceIncomplete || q.original?.sourceIncomplete ? { sourceIncomplete: true } : {}),
      analysisMissing: q.analysisMissing,
      ...(input.contentCatalog ? { contentChunk: requireText(q.contentChunk, '题目内容版本') } : { original: q.original ?? q }),
    };
  });
  const aliases = input.managedBundle && input.questionAliases;
  if (aliases && (Object.entries(aliases).some(([id, row]) => ids.has(id) || !ids.has(row?.id) ||
      !/^[ABCD]{4}$/.test(row.options) || new Set(row.options).size !== 4) ||
      !Array.isArray(input.previousRevisions) || input.previousRevisions.some(r => !/^pdf-[a-f0-9]+$/.test(r))))
    throw new Error('题库重复题映射无效，请重新加载题库');
  return {
    format: BANK_FORMAT,
    subjects,
    questions,
    ...(aliases ? { questionAliases: aliases, previousRevisions: input.previousRevisions } : {}),
    source: {
      name: string(input.source?.name ?? input.sourceName),
      note: string(input.source?.note),
    },
    importedAt: Date.now(),
    revision: input.revision,
    ...(input.sourceRevision ? { sourceRevision: string(input.sourceRevision) } : {}),
    sections: input.sections,
    managedBundle: input.managedBundle,
    ...(input.contentCatalog ? { contentCatalog: input.contentCatalog } : {}),
  };
}
// Upgrading an installed PDF bundle never replaces an explicitly imported custom bank,
// and requires reviewed replacements except for the archived course pack.
export function upgradeBundledBank(previous, candidate) {
  if (
    previous.questions.length &&
    (previous.managedBundle === false || !previous.revision?.startsWith("pdf-"))
  )
    return previous;
  if (previous.questions.length && previous.revision === candidate.revision && !candidate.contentCatalog)
    return previous;
  const next = normalizeBank(candidate, { allowCatalog: !!candidate.contentCatalog });
  const ids = new Set(next.questions.map((q) => q.id));
  const retireChemistry = retiredChemistryPack(next) && supportsRevision(next, previous.revision);
  if (previous.questions.some((q) => !ids.has(q.id) && !Object.hasOwn(next.questionAliases ?? {}, q.id) &&
      !(retireChemistry && q.subjectId === 'chemistry' && chemistryId(q.id))))
    throw new Error(
      "新版题库移除了已有题目，已保留旧题库和学习记录，请先导出备份",
    );
  next.managedBundle = true;
  return next;
}
function normalizeFill(a) {
  return String(a).normalize("NFKC").replace(/\s+/g, "").replace(/[−–]/g, "-");
}
export function isScorable(question) {
  return !!question && question.answerVerified !== false && !question.sourceIncomplete && !question.original?.sourceIncomplete && !analysisReview(question);
}
export function judge(question, response) {
  if (!isScorable(question) || question.type === "solution") return null;
  if (question.type === "multiple") {
    const a = Array.isArray(response)
      ? [...new Set(response.map(String))].sort()
      : [];
    return (
      JSON.stringify(a) ===
      JSON.stringify([...question.answer].map(String).sort())
    );
  }
  if (question.type === "fill") {
    const accepted = [
      ...(Array.isArray(question.answer) ? question.answer : [question.answer]),
      ...question.acceptedAnswers,
    ];
    return accepted.some((a) => normalizeFill(a) === normalizeFill(response));
  }
  return String(response ?? "") === String(question.answer);
}
export function hasResponse(q, response) {
  return q.type === "multiple"
    ? Array.isArray(response) && response.length > 0
    : response !== undefined &&
        response !== null &&
        String(response).trim() !== "";
}
export function isEffectiveAttempt(attempt, question) {
  if (question && !isScorable(question)) return false;
  if (!attempt || typeof attempt.correct !== "boolean" || !Number.isFinite(attempt.at)) return false;
  if (question?.type === "solution" || attempt.manual === true) return true;
  return hasResponse(question ?? { type: Array.isArray(attempt.answer) ? "multiple" : "single" }, attempt.answer);
}
export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
// Banks are replaced on import/upgrade. Keep derived data outside the bank so
// backups and the original question records remain unchanged.
const bankIndexes = new WeakMap();
export function getBankIndex(bank) {
  if (bankIndexes.has(bank)) return bankIndexes.get(bank);
  const index = {
    questions: new Map(),
    subjects: new Map(),
    chapters: new Map(),
    subjectQuestions: new Map(),
    chapterQuestions: new Map(),
  };
  for (const subject of bank.subjects) {
    index.subjects.set(subject.id, subject);
    index.chapters.set(subject.id, new Map(subject.chapters.map((c) => [c.id, c])));
    index.subjectQuestions.set(subject.id, []);
    index.chapterQuestions.set(subject.id, new Map(subject.chapters.map((c) => [c.id, []])));
  }
  for (const q of bank.questions) {
    index.questions.set(q.id, q);
    index.subjectQuestions.get(q.subjectId)?.push(q);
    const chapters = index.chapters.get(q.subjectId);
    const visited = new Set();
    for (const section of [q.chapterId, ...(q.alsoInChapters ?? [])]) {
      for (let id = section; id && !visited.has(id); id = chapters?.get(id)?.parentId) {
        visited.add(id);
        index.chapterQuestions.get(q.subjectId)?.get(id)?.push(q);
      }
    }
  }
  bankIndexes.set(bank, index);
  return index;
}
const questionSearchText = new WeakMap();
const questionSearchAliases = [
  [/函数最值/g, "函数的最值"],
  [/变上限积分|变限积分|积分上限/g, "积分上限"],
  [/罗尔定理|rolle(?:定理)?|roll定理/g, "roll定理"],
];
const compactQuestionQuery = (value) => value.normalize("NFKC").toLowerCase().replace(/[\s·•、，,：:]+/g, "");
function normalizeQuestionSearch(value) {
  return questionSearchAliases.reduce((text, [aliases, canonical]) => text.replace(aliases, canonical), compactQuestionQuery(value));
}
function questionSearch(raw) {
  const query = raw.normalize("NFKC").trim();
  const numbered = query.match(/^(?:(\d+(?:\.\d+)+)\s*(?:小?节)?[\s·、:]*\s*)?(补充\s*)?第\s*(\d+)\s*题$/);
  if (numbered) {
    const [, section, supplement, number] = numbered;
    return (q) => {
      const label = q.sourceLabel?.normalize("NFKC") ?? "";
      const suffix = label.match(/(补充)?\s*第\s*(\d+)\s*题$/);
      return !!suffix && Number(suffix[2]) === Number(number) &&
        (!section || label.match(/^\s*(\d+(?:\.\d+)+)/)?.[1] === section) &&
        (supplement ? !!suffix[1] : !section || !suffix[1]);
    };
  }
  const needle = normalizeQuestionSearch(query);
  return (q) => !needle || q.id.toLowerCase() === query.toLowerCase() || searchableText(q).includes(needle);
}
export function examQuestions(bank, { subjectId = "", chapters = null } = {}) {
  const index = getBankIndex(bank);
  const pool = subjectId ? index.subjectQuestions.get(subjectId) ?? [] : bank.questions;
  const ids = chapters === null ? null : chapterQuestionIds(index, subjectId, chapters);
  return pool.filter((q) => (!ids || ids.has(q.id)) && isScorable(q) && q.type !== "solution");
}
function chapterQuestionIds(index, subjectId, chapters) {
  const ids = new Set();
  for (const selected of chapters) {
    if (subjectId && selected.subjectId !== subjectId) continue;
    for (const q of index.chapterQuestions.get(selected.subjectId)?.get(selected.chapterId) ?? [])
      ids.add(q.id);
  }
  return ids;
}
function searchableText(q) {
  if (!questionSearchText.has(q))
    questionSearchText.set(q, normalizeQuestionSearch(`${q.searchText ?? ""} ${q.sourceLabel ?? ""} ${textOnly(q.stem)} ${q.tags.join(" ")}`));
  return questionSearchText.get(q);
}
export function filterQuestions(bank, filter = {}, state = emptyState()) {
  const matchesSearch = questionSearch(string(filter.search));
  const chapterIds = new Set(filter.chapterIds ?? []);
  const scopedIds = filter.chapters ? chapterQuestionIds(getBankIndex(bank), filter.subjectId, filter.chapters) : null;
  const selected = new Set(filter.chapterId ? [filter.chapterId] : []);
  if (selected.size) {
    const chapters = bank.subjects
      .filter((s) => !filter.subjectId || s.id === filter.subjectId)
      .flatMap((s) => s.chapters);
    for (let size = -1; size !== selected.size; ) {
      size = selected.size;
      for (const c of chapters)
        if (selected.has(c.parentId)) selected.add(c.id);
    }
  }
  return bank.questions.filter(
    (q) =>
      (!filter.subjectId || q.subjectId === filter.subjectId) &&
      (!selected.size || selected.has(q.chapterId) || q.alsoInChapters?.some(id => selected.has(id))) &&
      (!chapterIds.size || chapterIds.has(q.chapterId) || q.alsoInChapters?.some(id => chapterIds.has(id))) &&
      (!scopedIds || scopedIds.has(q.id)) &&
      (!filter.type || q.type === filter.type) &&
      (!filter.difficulty || matchesDifficulty(questionGuidance(q, state.questionAnnotations), filter.difficulty)) &&
      matchesSearch(q) &&
      (!filter.favorites || state.favorites.includes(q.id)) &&
      (!filter.mistakes ||
        (state.mistakes[q.id] && !state.mistakes[q.id].resolved)),
  );
}
export function recordAttempt(state, q, answer, correct, options = {}) {
  if (!isScorable(q)) return false;
  const id = options.id ?? uid();
  if (getAttemptIndex(state).ids.has(id)) return false;
  const at = options.at ?? Date.now();
  state.attempts.push({
    id,
    questionId: q.id,
    subjectId: q.subjectId,
    chapterId: q.chapterId,
    answer: structuredClone(answer ?? ""),
    correct,
    at,
    mode: options.mode ?? "practice",
    durationMs: Math.max(0, options.durationMs ?? 0),
    examId: options.examId ?? null,
    manual: !!options.manual,
    ...(options.uncertain ? { uncertain: true } : {}),
    ...(options.preparationId ? { preparationId: options.preparationId } : {}),
    ...(options.practiceId ? { practiceId: options.practiceId, round: options.round ?? 0, sessionSize: options.sessionSize } : {}),
  });
  if (correct === false)
    state.mistakes[q.id] = {
      firstAt: state.mistakes[q.id]?.firstAt ?? at,
      lastAt: at,
      wrongCount: (state.mistakes[q.id]?.wrongCount ?? 0) + 1,
      resolved: false,
    };
  return true;
}
export function createPractice(ids, mode = "sequential") {
  return {
    id: uid(),
    questionIds: [...ids],
    index: 0,
    mode,
    responses: {},
    startedAt: Date.now(),
    questionStartedAt: null,
    questionTimes: {},
  };
}
export function createExam(ids, minutes, subjectId = "", now = Date.now()) {
  if (!ids.length) throw new Error("没有可用于考试的题目");
  if (!Number.isFinite(minutes) || minutes < 1 || minutes > 240)
    throw new Error("考试时长应为 1–240 分钟");
  return {
    id: uid(),
    subjectId,
    questionIds: [...ids],
    minutes,
    startedAt: now,
    endsAt: now + minutes * 60000,
    answers: {},
    status: "active",
    index: 0,
    questionTimes: {},
    questionStartedAt: now,
    uncertainIds: [],
  };
}
export function finishExam(state, bank, exam, now = Date.now()) {
  if (exam.status === "submitted") return exam;
  pauseExamQuestion(exam, now);
  const questions = new Map(bank.questions.map((q) => [q.id, q]));
  if (exam.questionIds.some((id) => !questions.has(id)))
    throw new Error("考试题目已不在当前题库中，请恢复原题库");
  let correct = 0;
  const results = {};
  for (const id of exam.questionIds) {
    const q = questions.get(id);
    const answer = exam.answers[id] ?? (q.type === "multiple" ? [] : "");
    const result = judge(q, answer);
    results[id] = result;
    if (result === true) correct++;
    recordAttempt(state, q, answer, result, {
      id: `exam:${exam.id}:${id}`,
      examId: exam.id,
      mode: "exam",
      at: Math.min(now, exam.endsAt),
      durationMs: exam.questionTimes?.[id] ?? 0,
      uncertain: exam.uncertainIds?.includes(id),
    });
  }
  Object.assign(exam, {
    status: "submitted",
    submittedAt: now,
    timedOut: now >= exam.endsAt,
    score: Math.round(correct / Math.max(1, exam.questionIds.filter((id) => isScorable(questions.get(id)) && questions.get(id).type !== "solution").length) * 100),
    correct,
    results,
  });
  return exam;
}
export function dayKey(at = Date.now()) {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function stats(state, now = Date.now(), bank = null) {
  const index = getAttemptIndex(state, bank);
  const today = index.days.get(dayKey(now)) ?? { total: 0, correct: 0 };
  const days = index.days;
  let streak = 0;
  const cursor = new Date(now);
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return {
    total: index.answered.length,
    correct: index.correct,
    accuracy: index.answered.length ? Math.round(index.correct / index.answered.length * 100) : 0,
    today: today.total,
    todayCorrect: today.correct,
    streak,
    minutes: Math.floor(index.duration / 60000),
    activeDays: days.size,
  };
}
export function validateBackup(input, installedBank = null) {
  if (![BACKUP_FORMAT, "shijie.backup.v1", COMPACT_BACKUP_FORMAT, PROGRESS_BACKUP_FORMAT].includes(input?.format))
    throw new Error("这不是知行学习或 Local-NEUMathe 兼容备份文件");
  if (input.format === PROGRESS_BACKUP_FORMAT && (!installedBank || installedBank.managedBundle === false ||
      !installedBank.revision || !supportsRevision(installedBank, input.bankRevision)))
    throw new Error('进度备份与当前题库版本不一致，请使用对应版本题库或完整备份');
  let bank = normalizeBank(input.format === PROGRESS_BACKUP_FORMAT ? installedBank
    : input.format === COMPACT_BACKUP_FORMAT ? expandBank(input.bank) : input.bank, {
      allowEmpty: true, allowCatalog: input.format === PROGRESS_BACKUP_FORMAT && !!installedBank?.contentCatalog });
  const previousRevision = input.format === PROGRESS_BACKUP_FORMAT ? input.bankRevision : bank.revision;
  if (installedBank?.questions.length && installedBank.managedBundle !== false &&
      installedBank.revision?.startsWith('pdf-') && bank.managedBundle !== false &&
      bank.revision?.startsWith('pdf-') && bank.revision !== installedBank.revision)
    bank = upgradeBundledBank(bank, installedBank);
  const state = bank.revision !== previousRevision ? migrateQuestionIds(input.state, bank) : input.state;
  return { bank, state: validateStudyState(state, bank) };
}

// Peer transfers keep the installed bank. Reuse backup checks without re-normalizing all questions.
export function validateStudyState(data, bank) {
  const record = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  if (
    !data ||
    !Array.isArray(data.attempts) ||
    !Array.isArray(data.exams) ||
    !Array.isArray(data.favorites) ||
    !data.mistakes ||
    typeof data.mistakes !== "object" ||
    Array.isArray(data.mistakes)
  )
    throw new Error("备份中的学习数据格式错误");
  const ids = new Set(bank.questions.map((q) => q.id));
  if (
    data.attempts.some(
      (a) =>
        !a ||
        !ids.has(a.questionId) ||
        !Number.isFinite(a.at) ||
        (a.uncertain !== undefined && typeof a.uncertain !== "boolean") ||
        (a.practiceId !== undefined && (typeof a.practiceId !== "string" || !a.practiceId ||
          !Number.isInteger(a.round) || a.round < 0 || !Number.isInteger(a.sessionSize) || a.sessionSize < 1 || a.sessionSize > 20)) ||
        ![true, false, null].includes(a.correct),
    ) ||
    data.favorites.some((id) => !ids.has(id)) ||
    Object.entries(data.mistakes).some(([id, value]) => !ids.has(id) || !record(value))
  )
    throw new Error("备份中的题目关联或答题记录不完整");
  if (
    data.exams.some(
      (e) =>
        !e ||
        !Array.isArray(e.questionIds) ||
        !e.questionIds.length ||
        new Set(e.questionIds).size !== e.questionIds.length ||
        e.questionIds.some((id) => !ids.has(id)) ||
        !["active", "submitted"].includes(e.status) ||
        !Number.isFinite(e.endsAt) ||
        typeof e.id !== "string" ||
        !Number.isInteger(e.index) || e.index < 0 || e.index >= e.questionIds.length ||
        !Number.isFinite(e.startedAt) ||
        !Number.isFinite(e.minutes) || e.minutes < 1 || e.minutes > 240 ||
        (e.uncertainIds !== undefined && (!Array.isArray(e.uncertainIds) || e.uncertainIds.some((id) => !e.questionIds.includes(id)))) ||
        (e.questionTimes !== undefined && (!record(e.questionTimes) || Object.entries(e.questionTimes).some(([id, ms]) => !e.questionIds.includes(id) || !Number.isFinite(ms) || ms < 0))) ||
        (e.chapters !== undefined && e.chapters !== null &&
          (!Array.isArray(e.chapters) || !e.chapters.length || e.chapters.some((c) =>
            !record(c) || typeof c.subjectId !== "string" || typeof c.chapterId !== "string"))) ||
        !record(e.answers) ||
        (e.status === "submitted" && (!record(e.results) || !Number.isFinite(e.score))),
    )
  )
    throw new Error("备份中的考试记录不完整");
  const state = { ...emptyState(), ...data, version: VERSION };
  state.questionNotes = normalizeQuestionNotes(data.questionNotes, ids);
  state.questionFeedback = normalizeQuestionFeedback(data.questionFeedback, ids);
  state.questionAnnotations = normalizeQuestionAnnotations(data.questionAnnotations, ids);
  state.examTemplates = normalizeExamTemplates(data.examTemplates, bank);
  state.revisionPlan = normalizeRevisionPlan(data.revisionPlan, bank);
  state.exams = state.exams.map((exam) => ({ ...exam, questionStartedAt: null }));
  for (const key of ["knowledgeRead", "knowledgeFavorites", "knowledgeRecalled"]) {
    if (
      data[key] !== undefined &&
      (!Array.isArray(data[key]) ||
        data[key].some((id) => typeof id !== "string"))
    )
      throw new Error("备份中的知识点学习记录格式错误");
    state[key] = [...new Set(data[key] || [])];
  }
  state.dailyGoal = Math.min(200, Math.max(1, Number(data.dailyGoal) || 20));
  state.theme = ["light", "dark", "system"].includes(data.theme) ? data.theme : "system";
  state.studySettings = normalizeStudySettings(data.studySettings);
  if (data.knowledgeRecallDrafts !== undefined && (!record(data.knowledgeRecallDrafts) ||
    Object.values(data.knowledgeRecallDrafts).some((text) => typeof text !== "string" || text.length > 10000)))
    throw new Error("备份中的回忆自测格式错误");
  state.knowledgeRecallDrafts = data.knowledgeRecallDrafts ?? {};
  state.knowledgePositions = normalizeReadingPositions(data.knowledgePositions);
  if (data.readingHistory !== undefined && (!Array.isArray(data.readingHistory) || data.readingHistory.length > 10 ||
    data.readingHistory.some(row => !record(row) || typeof row.id !== 'string' || row.id.length > 150 || !Number.isFinite(row.at))))
    throw new Error('备份中的最近阅读记录格式错误');
  state.readingHistory = data.readingHistory || [];
  if (data.lastBackupAt !== undefined && data.lastBackupAt !== null && (!Number.isFinite(data.lastBackupAt) || data.lastBackupAt < 0))
    throw new Error('备份导出时间格式错误');
  state.lastBackupAt = data.lastBackupAt || null;
  state.lastBackupKind = ['full','progress'].includes(data.lastBackupKind) ? data.lastBackupKind : null;
  const validPractice = (p) => record(p) &&
    Array.isArray(p.questionIds) && p.questionIds.length > 0 &&
    new Set(p.questionIds).size === p.questionIds.length &&
    p.questionIds.every((id) => ids.has(id)) &&
    Number.isInteger(p.index) && p.index >= 0 && p.index < p.questionIds.length &&
    (p.batch === undefined || record(p.batch) && Number.isSafeInteger(p.batch.size) && p.batch.size > 0 &&
      (p.batch.number === undefined || Number.isSafeInteger(p.batch.number) && p.batch.number > 0) &&
      Array.isArray(p.batch.rest) && p.batch.rest.every(id => ids.has(id)) &&
      new Set([...p.questionIds, ...p.batch.rest]).size === p.questionIds.length + p.batch.rest.length) &&
    record(p.responses) && Object.values(p.responses).every(record) &&
    (p.questionTimes === undefined || record(p.questionTimes) && Object.entries(p.questionTimes).every(([id, ms]) =>
      p.questionIds.includes(id) && Number.isFinite(ms) && ms >= 0));
  state.sectionSelfChecks = Object.fromEntries(Object.entries(record(data.sectionSelfChecks) ? data.sectionSelfChecks : {}).filter(
    ([key, row]) => /^[a-z0-9-]+:[\w-]+:\d+$/.test(key) && record(row) &&
      typeof row.answer === "string" && row.answer.length <= 2000 && ["", "known", "review"].includes(row.result)));
  state.suspendedPractice = validPractice(data.suspendedPractice) && !data.suspendedPractice.preparationId
    ? { ...data.suspendedPractice, questionStartedAt: null } : null;
  if (state.practice && !validPractice(state.practice)) state.practice = null;
  if (state.practice) state.practice = { ...state.practice, questionStartedAt: null };
  const prep = state.preparation;
  const index = getBankIndex(bank);
  if (!Array.isArray(state.preparationHistory) || state.preparationHistory.some((p) =>
    !record(p) || typeof p.id !== "string" || !p.id || !Number.isFinite(p.startedAt) ||
    !index.subjects.has(p.subjectId) || !Array.isArray(p.chapterIds) || !p.chapterIds.length ||
    p.chapterIds.some((id) => !index.chapters.get(p.subjectId).has(id)) ||
    !Array.isArray(p.diagnosticIds) || !p.diagnosticIds.length || p.diagnosticIds.length > 20 ||
    new Set(p.diagnosticIds).size !== p.diagnosticIds.length || p.diagnosticIds.some((id) => !ids.has(id) ||
      !p.chapterIds.some((chapterId) => index.chapterQuestions.get(p.subjectId).get(chapterId).some((q) => q.id === id)))) ||
    new Set(state.preparationHistory.map((p) => p.id)).size !== state.preparationHistory.length)
    throw new Error("备份中的备考历史格式错误");
  if (!prep) state.preparation = null;
  if (prep && (!record(prep) || typeof prep.id !== "string" || !prep.id ||
    (prep.roundPolicy !== undefined && !["adaptive", "fixed"].includes(prep.roundPolicy)) ||
    typeof prep.diagnosticPracticeId !== "string" || !prep.diagnosticPracticeId ||
    !index.subjects.has(prep.subjectId) ||
    !Array.isArray(prep.chapterIds) || !prep.chapterIds.length ||
    prep.chapterIds.some((id) => !index.chapters.get(prep.subjectId).has(id)) ||
    !Array.isArray(prep.diagnosticIds) || !prep.diagnosticIds.length || prep.diagnosticIds.length > 20 ||
    new Set(prep.diagnosticIds).size !== prep.diagnosticIds.length ||
    prep.diagnosticIds.some((id) => !ids.has(id) ||
      !prep.chapterIds.some((chapterId) => index.chapterQuestions.get(prep.subjectId).get(chapterId).some((q) => q.id === id))) ||
    !Number.isFinite(prep.startedAt) || !Number.isInteger(prep.round) || prep.round < 0))
    state.preparation = null;
  const scopeIds = new Set(state.preparation?.chapterIds.flatMap((id) =>
    index.chapterQuestions.get(state.preparation.subjectId).get(id).map((q) => q.id)) ?? []);
  const eligibleDiagnosticIds = state.preparation?.diagnosticIds.filter((id) => isScorable(index.questions.get(id))) ?? [];
  const validPreparationPractice = (p) => validPractice(p) && state.preparation &&
    (p.auditQuestionIds === undefined || Array.isArray(p.auditQuestionIds) && p.auditQuestionIds.length <= 3 &&
      new Set(p.auditQuestionIds).size === p.auditQuestionIds.length && p.auditQuestionIds.every(id => p.questionIds.includes(id))) &&
    typeof p.id === "string" && p.preparationId === state.preparation.id && p.questionIds.length <= 20 &&
    p.questionIds.every((id) => scopeIds.has(id)) &&
    (p.mode === "prepare-diagnostic" ? p.id === state.preparation.diagnosticPracticeId &&
      [state.preparation.diagnosticIds, eligibleDiagnosticIds].some((selected) =>
        p.questionIds.length === selected.length && p.questionIds.every((id, i) => id === selected[i]))
      : p.mode === "prepare-training" && Number.isInteger(p.round) && p.round > 0);
  if (state.preparation?.session && !validPreparationPractice(state.preparation.session))
    state.preparation = { ...state.preparation, session: null };
  if (state.preparation?.session)
    state.preparation = { ...state.preparation, session: { ...state.preparation.session, questionStartedAt: null } };
  if (typeof state.practice?.mode === "string" && state.practice.mode.startsWith("prepare-") && !validPreparationPractice(state.practice))
    state.practice = null;
  return state;
}
