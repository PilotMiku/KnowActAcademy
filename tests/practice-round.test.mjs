import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBank, emptyState, recordAttempt, createPractice, dayKey } from '../dist/core.mjs';
import { roundReport, splitRound } from '../dist/practice-round.mjs';
import { weeklyReport, sprintIds } from '../dist/study-insights.mjs';
import { practicePool } from '../dist/study-planning.mjs';
import { revisionSchedule } from '../dist/revision-planner.mjs';
import { fixture } from './fixture.mjs';
import { dailyTasksHTML } from '../dist/dashboard-tasks.mjs';

test('a chosen course follows new practice but never replaces an unfinished set', () => {
  const bank = normalizeBank(fixture), state = emptyState();
  const daily = () => dailyTasksHTML(bank, state, { today:0 }, Date.now(), 'linear');
  assert.match(daily(), /href="#\/practice\?subject=linear"/);
  const id = bank.questions[0].id;
  state.practice = createPractice([id]);
  assert.match(daily(), /data-action="resume-practice"/);
  assert.doesNotMatch(daily(), /data-new-practice/);
  state.practice.responses[id] = { graded:true, correct:true };
  assert.match(daily(), /data-new-practice href="#\/practice\?subject=linear"/);
});

test('batches preserve order, exclude reference entries and shorten the last group', () => {
  const bank = normalizeBank(fixture);
  const ids = bank.questions.map(q=>q.id).reverse();
  bank.questions[1].answerVerified = false;
  const first = splitRound(ids,3,bank);
  const final = splitRound(first.batch.rest,3,bank);
  assert.deepEqual([...first.ids,...final.ids],ids.filter(id=>id!==bank.questions[1].id));
  assert.equal(final.ids.length,2);
  assert.deepEqual(final.batch.rest,[]);
  assert.deepEqual(splitRound(ids,0,bank).ids,ids);
});

test('round review separates unanswered, self-assessment, uncertain and wrong responses', () => {
  const bank = normalizeBank(fixture);
  const p = createPractice(bank.questions.map(q=>q.id));
  p.responses[p.questionIds[0]] = {graded:true,correct:false};
  p.responses[p.questionIds[1]] = {graded:true,correct:true,uncertain:true};
  p.responses[p.questionIds[2]] = {graded:true,correct:null};
  p.batch = {size:3,rest:['next']};
  const report = roundReport(p,bank);
  assert.equal(report.pending,2);
  assert.equal(report.next,0);
  assert.deepEqual(report.review,p.questionIds.slice(0,2));
  assert.match(report.html,/正确率 50%/);
});

test('weekly targets use local calendar days and clear after a confident answer', () => {
  const bank = normalizeBank(fixture), state = emptyState();
  const at = day => new Date(2026,1,day,12).getTime();
  const [a,b,c] = bank.questions;
  recordAttempt(state,a,'A',false,{at:at(1)});
  recordAttempt(state,b,['B'],false,{at:at(2)});
  recordAttempt(state,b,['B'],false,{at:at(3)});
  recordAttempt(state,c,'true',true,{at:at(4)});
  recordAttempt(state,c,'true',true,{at:at(5)});
  const week = weeklyReport(bank,state,at(8));
  assert.deepEqual([week.practiced,week.repeated,week.stable,week.review],[2,1,1,1]);
  assert.deepEqual([...week.ids],[b.id]);
  recordAttempt(state,b,['B'],true,{at:at(6)});
  assert.equal(weeklyReport(bank,state,at(8)).review,0);
  assert.deepEqual(practicePool(bank,{status:'fragile'},state).map(q=>q.id),[a.id]);
});

test('sprint respects rest days and remaining daily capacity and prioritizes mistakes', () => {
  const bank=normalizeBank(fixture),state=emptyState(),now=Date.now();
  state.revisionPlan={subjectId:'math',chapterIds:['limits'],title:'复习',minutesPerDay:10,examDate:dayKey(now+4*86400000),createdAt:now,updatedAt:now};
  recordAttempt(state,bank.questions[0],'A',false,{at:now-2*86400000});
  recordAttempt(state,bank.questions[2],'true',true,{at:now});
  const summary=revisionSchedule(bank,state,now), ids=sprintIds(bank,state,summary);
  assert.equal(ids.length,4);
  assert.equal(ids[0],bank.questions[0].id);
  assert.ok(!ids.includes(bank.questions[2].id));
  state.revisionPlan.skippedDates=[dayKey(now)];
  assert.deepEqual(sprintIds(bank,state,revisionSchedule(bank,state,now)),[]);
});

test('next group keeps its draw order while excluding stale unseen and weak questions', () => {
  const bank = normalizeBank(fixture), state = emptyState();
  const [first, multiple, boolean, fill] = bank.questions;
  const p = createPractice([first.id], 'random');
  p.batch = {size:2,rest:[fill.id,boolean.id,multiple.id]};
  p.setupQuery = 'status=unseen';
  p.responses[first.id] = {graded:true,correct:false};
  p.questionTimes[first.id] = 72500;
  recordAttempt(state,boolean,'true',true);
  let report = roundReport(p,bank,state);
  assert.deepEqual(report.remaining,[fill.id,multiple.id]);
  assert.equal(report.next,2);
  assert.match(report.html,/1 分 13 秒/);
  assert.match(report.html,/已跳过/);
  p.setupQuery = 'status=fragile';
  recordAttempt(state,multiple,['B'],false);
  assert.deepEqual(roundReport(p,bank,state).remaining,[multiple.id]);
  recordAttempt(state,multiple,['A','B'],true);
  assert.equal(roundReport(p,bank,state).next,0);
  assert.deepEqual(p.batch.rest,[fill.id,boolean.id,multiple.id]);
  p.setupQuery = '';
  assert.deepEqual(roundReport(p,bank,state).remaining,p.batch.rest);
});

test('expired weekly items do not come back in the next group', () => {
  const bank = normalizeBank(fixture), state = emptyState();
  const [a,b,c] = bank.questions;
  const p = createPractice([a.id]);
  p.batch = {size:2, rest:[b.id,c.id]};
  p.setupQuery = 'status=weekly';
  p.responses[a.id] = {graded:true,correct:true};
  recordAttempt(state,b,['B'],false,{at:Date.now()-8*86400000});
  recordAttempt(state,c,'true',true,{uncertain:true});
  assert.deepEqual(roundReport(p,bank,state).remaining,[c.id]);
});

test('round summary shares the calendar target including unique in-scope questions', () => {
  const bank = normalizeBank(fixture), state = emptyState();
  const now = Date.now(), q = bank.questions[0], p = createPractice([q.id]);
  state.revisionPlan = {subjectId:'math',chapterIds:['limits'],title:'复习',minutesPerDay:10,
    examDate:dayKey(now+4*86400000),createdAt:now,updatedAt:now};
  recordAttempt(state,q,'A',false,{at:now});
  recordAttempt(state,q,'B',true,{at:now});
  p.responses[q.id] = {graded:true,correct:true};
  assert.match(roundReport(p,bank,state).html,/今日计划 · 1 \/ 5 题/);
  state.revisionPlan = null;
  assert.match(roundReport(p,bank,state).html,/今日目标 · 2 \/ 20 题/);
});
