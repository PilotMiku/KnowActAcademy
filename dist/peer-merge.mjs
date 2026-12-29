import { emptyState, validateStudyState } from './core.mjs';
import { syncPreparationMistakes } from './preparation.mjs';
import { checkCet } from './peer-cet.mjs';

const lists = ['attempts', 'exams', 'preparationHistory', 'examTemplates', 'readingHistory'];
const sets = ['favorites', 'knowledgeFavorites', 'knowledgeRead', 'knowledgeRecalled'];
const maps = ['questionNotes', 'questionAnnotations', 'questionFeedback', 'mistakes', 'knowledgePositions',
  'knowledgeRecallDrafts', 'sectionSelfChecks'];
const single = ['practice', 'preparation', 'suspendedPractice', 'revisionPlan'];
const kinds = new Set([...lists, ...sets, ...maps, ...single, 'cet']);
const forbidden = new Set(['__proto__', 'prototype', 'constructor']);
const invalid = () => new Error('同步记录不完整或含有无效字段，已停止合并');
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const stamp = v => v?.updatedAt ?? v?.session?.updatedAt ?? v?.at ?? v?.lastAt ?? v?.startedAt ?? 0;
const recent = (a, b) => stamp(a) === stamp(b)
  ? (JSON.stringify(a) > JSON.stringify(b) ? a : b) : stamp(a) > stamp(b) ? a : b;
const sorted = rows => [...rows].sort(([a], [b]) => compare(a, b));

export function assertIdle(state) {
  if (state.exams.some(e => e.status !== 'submitted'))
    throw new Error('请先在原设备完成进行中的考试，再同步学习进度');
}

// The wire format is an allowlist. Appearance, credentials, export times and local-only
// settings never participate. Split collections by record ID so one edit costs one row.
export function studyRows(state, cet = {}) {
  assertIdle(state);
  const rows = new Map();
  function put(kind, id, value) {
    const key = kind + ':' + id;
    if (typeof id !== 'string' || !id || id.length > 2048 || forbidden.has(id) || rows.has(key)) throw invalid();
    rows.set(key, value);
  }
  for (const k of lists) for (const row of state[k]) put(k, row.id, row);
  for (const k of sets) for (const id of new Set(state[k])) put(k, id, true);
  for (const k of maps) for (const [id, value] of Object.entries(state[k])) put(k, id, value);
  for (const k of single) if (state[k]) put(k, 'current', state[k]);
  for (const [id, value] of Object.entries(checkCet(cet))) put('cet', id, value);
  return rows;
}

export function changes(rows, base = new Map()) {
  const patch = [];
  for (const [key, value] of rows) if (!same(value, base.get(key))) patch.push([key, value]);
  for (const key of base.keys()) if (!rows.has(key)) patch.push([key, null]);
  return sorted(patch);
}

export function applyChanges(base, patch) {
  if (!Array.isArray(patch)) throw invalid();
  const result = new Map(base), seen = new Set();
  for (const entry of patch) {
    if (!Array.isArray(entry) || entry.length !== 2) throw invalid();
    const [key, value] = entry;
    if (typeof key !== 'string' || key.length > 2100 || seen.has(key)) throw invalid();
    seen.add(key);
    if (value === null) {
      if (!result.delete(key)) throw invalid();
    } else result.set(key, value);
  }
  return result;
}

function unpack(rows, bank) {
  const state = emptyState(), cet = {};
  for (const [key, value] of sorted(rows)) {
    const split = key.indexOf(':'), k = key.slice(0, split), id = key.slice(split + 1);
    if (!kinds.has(k) || !id || forbidden.has(id) || value == null) throw invalid();
    if (sets.includes(k)) {
      if (value !== true) throw invalid();
      state[k].push(id);
    } else if (lists.includes(k)) {
      if (value.id !== id) throw invalid();
      if (k === 'attempts' && (value.durationMs != null && (!Number.isFinite(value.durationMs) || value.durationMs < 0) ||
          value.selfAssessment && !Number.isFinite(value.selfAssessment.at))) throw invalid();
      state[k].push(value);
    } else if (k === 'cet') cet[id] = value;
    else if (maps.includes(k)) state[k][id] = value;
    else if (id === 'current') state[k] = value;
    else throw invalid();
  }
  assertIdle(state);
  state.attempts.sort((a, b) => a.at - b.at);
  state.exams.sort((a, b) => a.startedAt - b.startedAt);
  state.preparationHistory.sort((a, b) => a.startedAt - b.startedAt);
  state.examTemplates.sort((a, b) => a.updatedAt - b.updatedAt);
  state.readingHistory.sort((a, b) => b.at - a.at);
  state.readingHistory.length = Math.min(state.readingHistory.length, 10);
  const clean = validateStudyState(state, bank);
  for (const k of ['practice', 'preparation', 'suspendedPractice'])
    if (state[k] && !clean[k]) throw invalid();
  return { state: clean, cet: checkCet(cet) };
}

function combineAnswers(a, b, old, resolve) {
  const best = recent(a, b);
  function pick(x, y, before) {
    if (x === y || y === before) return x;
    if (x === before) return y;
    if (x && y) resolve();
    return (best === a ? x : y) || x || y;
  }
  function sheet(left, right, base, primary) {
    const answers = left.answers.map((v, i) => pick(v, right.answers[i], base?.answers[i]));
    return { ...primary, answers, graded: primary.graded && same(primary.answers, answers) };
  }
  if (a.answers) return { ...sheet(a, b, old, best), retry: sheet(a.retry, b.retry, old?.retry, best.retry) };
  const result = { ...best };
  for (let i = 1; i <= 55; i++) {
    const answer = pick(a[i], b[i], old?.[i]);
    if (best[i] !== answer) result.graded = false;
    if (answer) result[i] = answer;
    else delete result[i];
  }
  return result;
}

function combinePractice(a, b, conflict) {
  const best = recent(a, b);
  if (a.id !== b.id || !same(a.questionIds, b.questionIds)) { conflict(); return best; }
  const other = best === a ? b : a;
  const responses = { ...best.responses };
  for (const [id, answer] of Object.entries(other.responses)) {
    if (forbidden.has(id)) throw invalid();
    if (!responses[id] || !responses[id].graded && answer.graded) responses[id] = answer;
    else if (!same(responses[id].answer, answer.answer)) conflict();
  }
  return { ...best, responses };
}

function recount(state) {
  const wrong = new Map();
  for (const attempt of state.attempts) {
    if (attempt.correct !== false) continue;
    const id = attempt.questionId, at = attempt.selfAssessment?.at ?? attempt.at;
    const row = wrong.get(id) ?? { firstAt: at, lastAt: at, wrongCount: 0 };
    row.firstAt = Math.min(row.firstAt, at);
    row.lastAt = Math.max(row.lastAt, at);
    row.wrongCount++;
    wrong.set(id, row);
  }
  for (const [id, row] of wrong) {
    const saved = state.mistakes[id];
    state.mistakes[id] = { ...row, resolved: !!saved?.resolved && saved.lastAt >= row.lastAt };
  }
}

// Compare both snapshots to the last *shared* result. An absence on a first
// encounter is unknown, whereas a removal since a common snapshot is deliberate.
export function mergeStudy(bank, local, incoming, base = new Map()) {
  const remote = unpack(incoming, bank);
  incoming = studyRows(remote.state, remote.cet);
  const merged = new Map(), conflicts = [];
  for (const key of new Set([...local.keys(), ...incoming.keys()])) {
    const kind = key.split(':', 1)[0];
    const a = local.get(key), b = incoming.get(key), old = base.get(key);
    let conflict = false;
    const warn = () => { conflict = true; };
    let result;
    if (same(a, b)) result = a;
    else if ((kind === 'attempts' || kind === 'exams' || kind === 'preparationHistory') && (!a || !b)) result = a || b;
    else if (same(a, old)) result = b;
    else if (same(b, old)) result = a;
    else if (a === undefined || b === undefined) { result = a ?? b; warn(); }
    else if (kind === 'attempts') {
      if (a.questionId !== b.questionId || a.examId !== b.examId) throw invalid();
      if (a.at === b.at && same(a.answer, b.answer) && (a.selfAssessment || b.selfAssessment)) {
        result = a.selfAssessment && b.selfAssessment
          ? recent(a.selfAssessment, b.selfAssessment) === a.selfAssessment ? a : b
          : a.selfAssessment ? a : b;
      } else {
        // Two devices independently answered the same resumed practice item.
        if (!a.id.startsWith('practice:') || a.at === b.at) throw new Error('相同作答编号对应不同内容，请先导出两端备份核对');
        const later = a.at > b.at ? a : b;
        const copy = { ...later, id: 'repeat:' + later.at + ':' + a.id };
        const extra = 'attempts:' + copy.id;
        for (const rows of [local, incoming]) if (rows.has(extra) && !same(rows.get(extra), copy)) throw invalid();
        merged.set(extra, copy);
        result = later === a ? b : a;
        warn();
      }
    } else if (kind === 'exams') throw new Error('同一场考试有两份不同的交卷记录，请先保留两端备份');
    else if (kind === 'mistakes') {
      result = a.lastAt === b.lastAt ? { ...recent(a, b), resolved: !!(a.resolved || b.resolved) } : recent(a, b);
    } else if (kind === 'cet' && !key.startsWith('cet:draft:')) result = combineAnswers(a, b, old, warn);
    else if (kind === 'practice' || kind === 'suspendedPractice') result = combinePractice(a, b, warn);
    else if (kind === 'knowledgePositions') {
      const history = 'readingHistory:' + key.slice(kind.length + 1);
      const left = stamp(local.get(history)), right = stamp(incoming.get(history));
      result = left === right ? recent(a, b) : left > right ? a : b;
    } else {
      result = recent(a, b);
      if (kind !== 'readingHistory') warn();
    }
    if (conflict) conflicts.push({ key, local: a, incoming: b, result });
    if (result !== undefined) merged.set(key, result);
  }
  const prep = merged.get('preparation:current'), practice = merged.get('practice:current');
  // A second ordinary, unfinished session can use the existing "resume" slot.
  const active = [local.get('practice:current'), incoming.get('practice:current')];
  if (practice && !merged.has('suspendedPractice:current') && active.every(Boolean)) {
    const other = active.find(p => p.id !== practice.id && !p.preparationId && !p.temporary &&
      p.questionIds.some(id => !p.responses[id]?.graded));
    if (other && !same(other, base.get('practice:current'))) merged.set('suspendedPractice:current', other);
  }
  // Preparation and its nested session must survive together.
  if (practice?.preparationId && practice.preparationId !== prep?.id)
    throw new Error('两端的备考任务不同，请先结束其中一个任务再合并');
  if (practice?.preparationId) merged.set('preparation:current', { ...prep, session: practice });
  const { state, cet } = unpack(merged, bank);
  recount(state);
  syncPreparationMistakes(bank, state);
  const rows = studyRows(state, cet);
  return { state, cet, rows, conflicts, diff: changes(rows, local) };
}
