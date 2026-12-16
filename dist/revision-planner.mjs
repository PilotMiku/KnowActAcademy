import { getAttemptIndex } from './attempt-index.mjs';
import { revisionPriorities, newQuestionPicker } from './revision-priorities.mjs';
import { dayKey, getBankIndex, isScorable } from './core.mjs';
import { spacedReview } from './study.mjs';

// Calendar arithmetic uses civil dates, independently of DST and device offsets.
const DAY = 86400000;
export function dateNumber(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const time = Date.parse(value + 'T00:00:00Z');
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? time / DAY : NaN;
}
export const dateFromNumber = number => new Date(number * DAY).toISOString().slice(0, 10);

export function normalizeRevisionPlan(value, bank) {
  if (value == null) return null;
  const subject = bank.subjects.find(s => s.id === value.subjectId);
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      typeof value.title !== 'string' || !value.title.trim() || value.title.length > 80 ||
      !Number.isFinite(dateNumber(value.examDate)) || value.examDate < '2000-01-01' || value.examDate > '2100-12-31' ||
      !subject || !Array.isArray(value.chapterIds) || !value.chapterIds.length ||
      new Set(value.chapterIds).size !== value.chapterIds.length ||
      value.chapterIds.some(id => !subject.chapters.some(c => c.id === id)) ||
      !Number.isInteger(value.minutesPerDay) || value.minutesPerDay < 10 || value.minutesPerDay > 240 ||
      (value.weekendMinutes !== undefined && (!Number.isInteger(value.weekendMinutes) || value.weekendMinutes < 0 || value.weekendMinutes > 240)) ||
      (value.skippedDates !== undefined && (!Array.isArray(value.skippedDates) || value.skippedDates.length > 730 ||
        value.skippedDates.some(date => !Number.isFinite(dateNumber(date))))) ||
      !Number.isFinite(value.createdAt) || !Number.isFinite(value.updatedAt))
    throw new Error('复习日历的日期、章节或每日时间无效');
  return { title: value.title.trim(), examDate: value.examDate, subjectId: subject.id,
    chapterIds: [...value.chapterIds], minutesPerDay: value.minutesPerDay,
    ...(value.weekendMinutes === undefined ? {} : { weekendMinutes: value.weekendMinutes }),
    ...(value.skippedDates?.length ? { skippedDates: [...new Set(value.skippedDates)].sort() } : {}),
    createdAt: value.createdAt, updatedAt: value.updatedAt };
}

export function revisionSchedule(bank, state, now = Date.now()) {
  const plan = normalizeRevisionPlan(state.revisionPlan, bank);
  if (!plan) return null;
  const today = dayKey(now), first = dateNumber(today), end = dateNumber(plan.examDate);
  const daysLeft = Math.max(0, end - first), index = getBankIndex(bank);
  const ids = new Set(plan.chapterIds.flatMap(id => (index.chapterQuestions.get(plan.subjectId)?.get(id) ?? []).filter(isScorable).map(q => q.id)));
  const attempts = getAttemptIndex(state, bank).answered
    .filter(a => ids.has(a.questionId) && a.at <= now).sort((a, b) => a.at - b.at);
  const doneToday = new Set(attempts.filter(a => dayKey(a.at) === today).map(a => a.questionId));
  const recent = attempts.filter(a => Number.isFinite(a.durationMs) && a.durationMs >= 10000)
    .slice(-100).map(a => a.durationMs).sort((a, b) => a - b);
  const secondsPerQuestion = Math.max(30, Math.min(480, Math.ceil((recent[Math.floor(recent.length / 2)] ?? 120000) / 1000)));
  const skipped = new Set(plan.skippedDates);
  const minutesFor = day => {
    if (skipped.has(dateFromNumber(day))) return 0;
    const weekday = new Date(day * DAY).getUTCDay();
    return weekday === 0 || weekday === 6 ? (plan.weekendMinutes ?? plan.minutesPerDay) : plan.minutesPerDay;
  };
  const capacity = minutes => Math.floor(minutes * 60 / secondsPerQuestion);
  const dailyCapacity = capacity(minutesFor(first));
  const schedule = spacedReview(bank, state, now).schedule;
  const { items, repeated, mastered, sections } = revisionPriorities(bank, state, ids, attempts, schedule, today);
  const pickNew = newQuestionPicker(sections);
  const queues = [[], [], [], []];
  for (const item of items.values()) {
    const { id, weak } = item;
    const dueDay = weak ? first + Number(doneToday.has(id)) : dateNumber(dayKey(schedule.get(id)?.dueAt ?? now));
    if (dueDay < end && (weak || !doneToday.has(id))) queues[item.rank].push({ id, dueDay, errors:item.errors });
  }

  const days = [];
  const remaining = ids.size - items.size + queues.reduce((n, q) => n + q.length, 0);
  let unscheduled = remaining;
  // Process the highest tier first, then the oldest eligible date within each tier.
  queues.reverse();
  for (const queue of queues) queue.sort((a, b) => b.dueDay - a.dueDay || a.errors - b.errors);
  // Large imported dates cannot create an unbounded page or allocation loop.
  for (let day = first; day < Math.min(end, first + 730); day++) {
    const completed = day === first ? doneToday.size : 0;
    const budget = minutesFor(day);
    let slots = Math.max(0, capacity(budget) - completed);
    const reviewIds = [];
    for (const queue of queues) {
      while (slots && queue.length && queue.at(-1).dueDay <= day) {
        reviewIds.push(queue.pop().id);
        slots--;
      }
    }
    const newIds = pickNew(slots, end - day);
    unscheduled -= reviewIds.length + newIds.length;
    days.push({ date: dateFromNumber(day), budget, newIds, reviewIds, completed,
      questionIds: [...reviewIds, ...newIds], minutes: Math.ceil((reviewIds.length + newIds.length) * secondsPerQuestion / 60) });
  }
  let nextReviewAt = null;
  for (const row of schedule.values()) if (ids.has(row.questionId) && row.dueAt > now && (nextReviewAt === null || row.dueAt < nextReviewAt)) nextReviewAt = row.dueAt;
  return { plan, today, daysLeft, days, total: ids.size, covered: items.size, sections, repeated, mastered, dailyCapacity, nextReviewAt,
    secondsPerQuestion, completedToday: doneToday.size,
    remaining, unscheduled,
    expired: daysLeft === 0, truncated: daysLeft > 730 };
}
