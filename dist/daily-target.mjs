import { stats } from './core.mjs';
import { revisionSchedule } from './revision-planner.mjs';

// Calendar targets count distinct questions in scope. Ordinary goals count attempts.
export function dailyTarget(bank, state, now = Date.now(), today) {
  const revision = revisionSchedule(bank, state, now);
  const calendar = revision && !revision.expired ? revision : null;
  const completed = calendar ? calendar.completedToday : today ?? stats(state, now, bank).today;
  const remaining = calendar ? calendar.days[0].questionIds.length : Math.max(0, state.dailyGoal - completed);
  const goal = calendar ? completed + remaining : state.dailyGoal;
  return { completed, remaining, goal, calendar };
}
