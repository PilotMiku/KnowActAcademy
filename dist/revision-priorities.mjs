import { dayKey, getBankIndex } from './core.mjs';
import { questionGuidance } from './question-guidance.mjs';

const confident = a => a?.correct && !a.uncertain;
function evidence(name) {
  return { name, total: 0, covered: 0, stable: 0, weak: 0, repeated: 0, due: 0 };
}

function count(row, item) {
  row.total++;
  if (!item) return;
  row.covered++;
  if (item.stable) row.stable++;
  if (item.weak) row.weak++;
  if (item.repeated) row.repeated++;
  if (item.due) row.due++;
}

export function revisionPriorities(bank, state, ids, attempts, schedule, today) {
  const index = getBankIndex(bank), items = new Map(), sections = new Map(), concepts = new Map();
  for (const a of attempts) {
    const id = a.questionId;
    const item = items.get(id) ?? { id, errors: 0 };
    if (!a.correct) item.errors++;
    item.previous = item.last;
    item.last = a;
    items.set(id, item);
  }
  const repeated = [];
  for (const id of ids) {
    const q = index.questions.get(id), item = items.get(id);
    const chapter = index.chapters.get(q.subjectId)?.get(q.chapterId);
    if (!sections.has(q.chapterId)) sections.set(q.chapterId, {
      ...evidence(chapter?.name || q.chapterId), id: q.chapterId, unseen: [],
    });
    const section = sections.get(q.chapterId);
    if (item) {
      const { last, previous } = item;
      item.weak = !confident(last);
      item.stable = !item.weak && confident(previous) && dayKey(previous.at) !== dayKey(last.at);
      item.repeated = item.weak && item.errors >= 2;
      item.due = !item.weak && dayKey(schedule.get(id)?.dueAt ?? last.at) <= today;
      item.rank = item.repeated ? 3 : !last.correct ? 2 : item.weak ? 1 : 0;
      if (item.repeated) repeated.push({ id, errors: item.errors, label: q.sourceLabel || section.name + ' · ' + id });
    } else section.unseen.push(id);
    count(section, item);
    // Use explicit labels only. A chapter association alone cannot establish mastery.
    if (!items.size) continue;
    const names = new Set([...(questionGuidance(q, state.questionAnnotations).concepts ?? []),
      ...(q.tags ?? []).filter(t => /^知识点[:：]/.test(t)).map(t => t.slice(4))]);
    for (const name of names) {
      if (!name) continue;
      if (!concepts.has(name)) concepts.set(name, evidence(name));
      count(concepts.get(name), item);
    }
  }
  repeated.sort((a, b) => b.errors - a.errors);
  const order = [...sections.values()].sort((a, b) =>
    b.repeated - a.repeated || b.weak - a.weak || b.due - a.due || a.covered / a.total - b.covered / b.total);
  const mastered = [...concepts.values(), ...order].filter(s =>
    s.stable >= 2 && !s.weak && s.stable / s.total >= 0.8);
  return { items, repeated, mastered, sections: order };
}

// Rotate the selected sections after each day. In the last week keep new work
// concentrated, opening more sections only if the current ones run out.
export function newQuestionPicker(sections) {
  const waiting = sections.filter(s => s.unseen.length).map(s => ({ ids:s.unseen, cursor:0 }));
  return (slots, daysLeft) => {
    if (!slots || !waiting.length) return [];
    const active = waiting.splice(0, Math.min(slots, daysLeft <= 7 ? 3 : 5));
    const selected = [];
    while (selected.length < slots && active.length) {
      const row = active.shift();
      selected.push(row.ids[row.cursor++]);
      if (row.cursor < row.ids.length) active.push(row);
      else if (!active.length && selected.length < slots && waiting.length) active.push(waiting.shift());
    }
    waiting.push(...active);
    return selected;
  };
}

export function dailyFocus(summary, bank, day = summary.days[0]) {
  const counts = new Map(), index = getBankIndex(bank);
  for (const id of day?.questionIds ?? []) {
    const key = index.questions.get(id).chapterId;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const sections = new Map(summary.sections.map(s => [s.id, s]));
  return Array.from(counts, ([id, count]) => ({ ...sections.get(id), count }));
}

export function focusReason(s) {
  if (s.repeated) return s.repeated + ' 道反复错题';
  if (s.weak) return s.weak + ' 道答错或拿不准';
  if (s.due) return s.due + ' 道到期';
  return s.covered ? '已练 ' + s.covered + '/' + s.total + ' 题' : '尚未练习，先摸底';
}

export function sprintCount(summary) {
  return Math.min(10, Math.floor(600 / summary.secondsPerQuestion));
}
