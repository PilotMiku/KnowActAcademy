import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { emptyState, normalizeBank, recordAttempt, createExam, finishExam, BACKUP_FORMAT, validateBackup, getBankIndex } from '../dist/core.mjs';
import { createPreparation, createTraining, preparationMastery, preparationMetrics, trainingCount } from '../dist/preparation.mjs';
import { practicePool, balancedSample, collectionQueue, collectionPageSlice, reviewBatchSize, similarFreshQuestions, rootChapter } from '../dist/study-planning.mjs';
import { methodMixCount, methodMixRound, methodMixFeedback, chapterMethodMixes, chapterMethodMixRound } from '../dist/method-mix.mjs';
import { questionSkill } from '../dist/question-skills.mjs';
import { spacedReview, DAY_MS } from '../dist/study.mjs';
import { pauseExamQuestion, resumeExamQuestion } from '../dist/exam-timing.mjs';
import { resolvedTheme } from '../dist/preferences.mjs';
import { createSaveScheduler } from '../dist/save-scheduler.mjs';
import { fixture } from './fixture.mjs';
function setup(count = 6) {
  const raw = structuredClone(fixture);
  raw.subjects[0].chapters.push({ id: 'other', name: '另一章' });
  raw.questions = Array.from({length: count}, (_, i) => ({ ...raw.questions[0], id: `q${i}`, chapterId: i < count - 1 ? 'limits' : 'other' }));
  const bank = normalizeBank(raw);
  return { bank, state: { ...emptyState(), ...createPreparation(bank, {subjectId:'math', chapterIds:['limits', 'other']}) } };
}
function attempt(state, q, correct, i, extra = {}) {
  recordAttempt(state, q, correct ? 'B' : 'A', correct, { id:`practice:g${i}:${q.id}`, practiceId:`g${i}`, mode:'prepare-diagnostic', preparationId:state.preparation.id, at:1000+i, ...extra });
}
test('small pools reinforce mistakes and reserve limited spaced checks instead of filling with successes', () => {
  const {bank, state} = setup();
  bank.questions.forEach((q, i) => attempt(state, q, i !== 0, i));
  assert.equal(trainingCount(bank, state.preparation), 4);
  let wrong = 0, other = 0, seed = 1;
  const rng = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 2**32);
  for(let i=0;i<200;i++) {
    const p = createTraining(bank, state, rng);
    assert.equal(new Set(p.questionIds).size, 2);
    assert.equal(p.auditQuestionIds.length, 1);
    wrong += p.questionIds.includes('q0'); other += p.questionIds.includes('q1');
  }
  assert.ok(wrong > other);
  state.preparation.roundPolicy='fixed';
  assert.equal(createTraining(bank,state).questionIds.length,2);
});
test('training reserves a quarter for unseen questions while reinforcing mistakes', () => {
  const {bank, state} = setup(60);
  for(const [i,id] of state.preparation.diagnosticIds.entries()) attempt(state, bank.questions.find(q=>q.id===id), false, i);
  const p = createTraining(bank,state);
  const seen = new Set(state.preparation.diagnosticIds);
  assert.equal(p.questionIds.length,20);
  assert.ok(p.questionIds.filter(id=>!seen.has(id)).length>=5);
  assert.ok(p.questionIds.filter(id=>seen.has(id)).length>=10);
});
test('uncertain success retains mastery and resets review interval; a later-day success records retention', () => {
  const {bank,state}=setup(1), q=bank.questions[0];
  attempt(state,q,true,0); attempt(state,q,true,1,{mode:"prepare-training",round:2});
  assert.equal(preparationMastery(bank,state).mastered,1);
  assert.equal(preparationMastery(bank,state).stableMastered,0);
  attempt(state,q,true,2,{uncertain:true});
  assert.equal(preparationMastery(bank,state).mastered,1);
  assert.equal(spacedReview(bank,state).schedule.get(q.id).intervalDays,1);
  attempt(state,q,true,3);
  attempt(state,q,true,4,{at:DAY_MS+1003});
  assert.equal(preparationMastery(bank,state).stableMastered,1);
});
test('forecast stays pending with sparse samples and uses only recent in-scope mock exams', () => {
  const {bank,state}=setup(),q=bank.questions[0];
  attempt(state,q,true,0);
  assert.equal(preparationMetrics(bank,state).estimatedScore,null);
  const base={id:'mock',status:'submitted',score:80,submittedAt:state.preparation.startedAt+1,questionIds:bank.questions.map(q=>q.id)};
  state.exams=[{...base,submittedAt:state.preparation.startedAt-1}];
  assert.equal(preparationMetrics(bank,state).estimatedScore,null);
  state.exams=[{...base,questionIds:[...base.questionIds,'outside']}];
  assert.equal(preparationMetrics(bank,state).estimatedScore,null);
  state.exams=[base];
  const m=preparationMetrics(bank,state);
  assert.equal(m.evidence,'样本不足');
  assert.equal(m.estimatedScore,null);
  assert.equal(m.referenceExamScore,80);
  for (const q of bank.questions) for (const round of [1,2]) attempt(state,q,true,round);
  const sufficient=preparationMetrics(bank,state);
  assert.equal(sufficient.evidence,'模拟成绩参考');
  assert.equal(sufficient.estimatedScore,Math.round((sufficient.trainingScore+80)/2*10)/10);
});
test('unseen and unmastered practice filters keep independent meaning', () => {
  const {bank,state}=setup();
  attempt(state,bank.questions[0],true,0); attempt(state,bank.questions[0],true,1);
  attempt(state,bank.questions[1],true,2,{uncertain:true});
  assert.equal(practicePool(bank,{status:'unseen'},state).length,4);
  const pending=practicePool(bank,{status:'unmastered'},state);
  assert.equal(pending.length,4); assert.ok(!pending.some(q=>q.id==='q1'));
});
test('balanced practice samples small chapters and queues reach questions after the first page', () => {
  const {bank,state}=setup(65);
  assert.ok(balancedSample(bank,bank.questions,2).some(q=>q.chapterId==='other'));
  state.favorites=bank.questions.map(q=>q.id);
  attempt(state,bank.questions[0],true,0);
  const queue=collectionQueue(bank,{},state,'favorites','priority',DAY_MS+1001);
  assert.notEqual(queue[0].id,'q0');
  const last=collectionPageSlice(queue,3);
  assert.equal(last.items.length,5);
  assert.equal(collectionPageSlice(queue,999).page,3);
  assert.equal(collectionPageSlice(queue,-1).page,1);
  assert.equal(reviewBatchSize(state,5),5);
  state.attempts[0].durationMs=120000;
  assert.equal(reviewBatchSize(state,5),2);
});
test('integral method practice balances methods and prioritizes unseen questions with worked clues', async () => {
  const bank = normalizeBank(JSON.parse(await readFile(new URL('../dist/data/bank.json', import.meta.url), 'utf8')));
  const state = emptyState(), index = getBankIndex(bank);
  assert.equal(methodMixCount(bank), 8);
  const first = methodMixRound(bank, state, () => 0.5);
  assert.equal(new Set(first).size, 8);
  for (let i = 0; i < first.length; i += 2) {
    const pair = first.slice(i, i + 2).map(id => index.questions.get(id));
    assert.notEqual(pair[0].chapterId, pair[1].chapterId);
    for (const q of pair) recordAttempt(state, q, q.answer, true, { at: 1000 + i });
  }
  const second = methodMixRound(bank, state, () => 0.5);
  assert.equal(new Set([...first, ...second]).size, 16);
  const renderer = {};
  vm.runInNewContext(await readFile(new URL('../dist/vendor/katex/katex.min.js', import.meta.url), 'utf8'), renderer);
  for (const id of [...first, ...second]) {
    const q = index.questions.get(id);
    const method = q.chapterId === 's-6dbdf44fd58a' ? '换元积分' : '分部积分';
    const feedback = methodMixFeedback(q);
    assert.ok(feedback.includes(`选法依据 · ${method}`));
    const formulas = [...feedback.matchAll(/\\\((.+?)\\\)/g)];
    assert.ok(formulas.length);
    for (const [, formula] of formulas) renderer.katex.renderToString(formula);
  }
  assert.equal(methodMixCount({ ...bank, managedBundle: false }), 0);
  assert.deepEqual(methodMixRound(normalizeBank(fixture), state), []);
  const chapters = chapterMethodMixes(bank, bank.questions, state.questionAnnotations);
  const roots = bank.subjects.flatMap(s => s.chapters.filter(c => !c.parentId).map(c => JSON.stringify([s.id, c.id])));
  assert.deepEqual(chapters.map(chapter => chapter.id), roots);
  for (const chapter of chapters) {
    const ids = chapterMethodMixRound(chapter, state, () => 0.5);
    assert.ok(ids.length >= 2 && ids.length <= 8);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.every(id => rootChapter(bank, index.questions.get(id)) === chapter.id));
    const groups = [...chapter.groups.values()];
    assert.notEqual(groups.findIndex(group => group.some(q => q.id === ids[0])), groups.findIndex(group => group.some(q => q.id === ids[1])));
  }
  const example = index.questions.get('s-6b82188494c1-q0001');
  const related = similarFreshQuestions(bank, state, example);
  assert.ok(related.includes('s-6b82188494c1-q0006'));
  assert.ok(related.every(id => questionSkill(index.questions.get(id)) === '复合函数求值'));
});
test('same section and broad tags do not substitute for a matching skill', () => {
  const raw = structuredClone(fixture);
  raw.questions = ['求函数的定义域', '求函数的最小正周期', '确定函数的定义域'].map((stem, i) => ({
    ...raw.questions[0], id: 'skill-' + i, stem, concepts: ['函数'],
  }));
  const bank = normalizeBank(raw), state = emptyState();
  assert.deepEqual(similarFreshQuestions(bank, state, bank.questions[0]), ['skill-2']);
  recordAttempt(state, bank.questions[2], bank.questions[2].answer, true);
  assert.deepEqual(similarFreshQuestions(bank, state, bank.questions[0]), []);
});
test('exam timing excludes inactive periods, caps at deadline, and exports uncertainty', () => {
  const {bank,state}=setup(2);
  const e=createExam(bank.questions.map(q=>q.id),1,'math',1000);state.exams.push(e);
  pauseExamQuestion(e,3000); resumeExamQuestion(e,10000); pauseExamQuestion(e,12000);
  e.index=1;resumeExamQuestion(e,13000);e.uncertainIds=[e.questionIds[1]];
  finishExam(state,bank,e,70000);
  assert.equal(e.questionTimes[e.questionIds[0]],4000);
  assert.equal(e.questionTimes[e.questionIds[1]],48000);
  assert.equal(state.attempts[1].durationMs,48000);
  assert.equal(state.attempts[1].uncertain,true);
});
test('new preferences and recall drafts roundtrip; malformed timing and uncertainty are rejected', () => {
  const {bank,state}=setup();
  state.studySettings={fontSize:'larger',lineSpacing:'relaxed',focus:true,motion:'reduced',fullscreen:'layout'};
  state.knowledgeRecallDrafts={note:'核心概念'}; state.knowledgeRecalled=['note'];
  const payload={format:BACKUP_FORMAT,bank,state};
  assert.deepEqual(validateBackup(structuredClone(payload)).state.studySettings,state.studySettings);
  assert.equal(validateBackup(structuredClone(payload)).state.knowledgeRecallDrafts.note,'核心概念');
  assert.equal(resolvedTheme('system',true),'dark'); assert.equal(resolvedTheme('light',true),'light');
  const e=createExam(['q0'],1,'math'); e.questionTimes.q0=-1;state.exams=[e];
  assert.throws(()=>validateBackup(structuredClone(payload)));
  e.questionTimes.q0=0;e.uncertainIds=['outside'];
  assert.throws(()=>validateBackup(structuredClone(payload)));
});
test('typing saves coalesce and critical actions flush once', async () => {
  let saves=0;
  const scheduler=createSaveScheduler(()=>{saves++},()=>{},20);
  scheduler.schedule();scheduler.schedule();scheduler.schedule();
  await scheduler.flush();assert.equal(saves,1);
  await new Promise(resolve=>setTimeout(resolve,30));assert.equal(saves,1);
  scheduler.schedule();await new Promise(resolve=>setTimeout(resolve,30));assert.equal(saves,2);
  scheduler.schedule();scheduler.cancel();await scheduler.flush();assert.equal(saves,2);
});
