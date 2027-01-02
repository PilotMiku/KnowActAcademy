import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { normalizeBank, validateBackup, emptyState, createPractice, createExam, filterQuestions, getBankIndex,
  upgradeBundledBank, isScorable } from '../dist/core.mjs';
import { createBackup } from '../dist/backup-codec.mjs';
import { migrateQuestionIds } from '../dist/question-aliases.mjs';
import { evidenceMapForBank } from '../dist/question-evidence.mjs';
import { snapshot, previewFile, restorePoint } from '../dist/peer-progress.mjs';
import { encode } from '../dist/peer-codec.mjs';

const read = name => JSON.parse(readFileSync(name, 'utf8'));
const raw = read('dist/data/bank.json');
const byId = new Map(raw.questions.map(q => [q.id,q]));
const reviewed = Object.entries(read('data/confirmed-duplicates.json'));
const [old, [kept, order]] = reviewed.find(([id, [target]]) =>
  byId.get(id).answer !== byId.get(target).answer && byId.get(id).chapterId !== byId.get(target).chapterId);
const a = byId.get(old), b = byId.get(kept);
const previous = normalizeBank({ ...raw, questions:[a,b] });
const current = normalizeBank({ ...raw, revision:'pdf-abcde', previousRevisions:[raw.revision],
  questions:[{ ...b, alsoInChapters:[a.chapterId] }], questionAliases:{ [old]:{ id:kept, options:order } } });

test('every retired question is graded, has a directly reachable equivalent and maps to the verified correct option', () => {
  const retired = new Set(reviewed.map(([id]) => id));
  assert.equal(retired.size,760);
  for (const [id,[target,letters]] of reviewed) {
    const q = byId.get(id), canonical = byId.get(target);
    assert.ok(!retired.has(target));
    assert.ok(isScorable(q) && isScorable(canonical));
    assert.equal(q.subjectId,canonical.subjectId);
    assert.equal(letters['ABCD'.indexOf(q.answer)],canonical.answer);
    assert.equal([...letters].sort().join(''),'ABCD');
    assert.ok(!canonical.analysisMissing || q.analysisMissing);
  }
  const evidence = evidenceMapForBank(raw);
  const remaining = raw.questions.filter(q=>!retired.has(q.id));
  const active = evidenceMapForBank({...raw,questions:remaining});
  assert.equal(active.size,7665);
  for (const q of remaining) assert.equal(active.get(q.id),evidence.get(q.id));
});

test('a shared question stays accessible in both sections, without appearing twice', () => {
  const next = upgradeBundledBank(previous,current);
  for (const chapterId of [a.chapterId,b.chapterId]) {
    assert.deepEqual(filterQuestions(next,{chapterId}).map(q=>q.id),[kept]);
    assert.equal(getBankIndex(next).chapterQuestions.get(b.subjectId).get(chapterId).length,1);
  }
  assert.deepEqual(filterQuestions(next,{chapterIds:[a.chapterId,b.chapterId]}).map(q=>q.id),[kept]);
  assert.throws(()=>upgradeBundledBank(previous,{...current,questionAliases:undefined}),/移除/);
  assert.throws(()=>upgradeBundledBank(previous,{...current,questionAliases:{[old]:{id:'x',options:'ABCD'}}}),/映射/);
  const custom = {...previous,managedBundle:false};
  assert.equal(upgradeBundledBank(custom,current),custom);
});

function legacyState() {
  const state = emptyState();
  state.attempts = [a,b].map((q,i)=>({id:'attempt-'+i,questionId:q.id,at:i+1,correct:true,answer:q.answer,chapterId:q.chapterId}));
  state.mistakes = {[old]:{firstAt:1,lastAt:3,wrongCount:2,resolved:true},[kept]:{firstAt:2,lastAt:5,wrongCount:3,resolved:false}};
  state.questionNotes = {[old]:{text:'前',reasons:['method'],updatedAt:1},[kept]:{text:'后',reasons:['reading'],updatedAt:2}};
  state.favorites = [old,kept];
  const p = createPractice([old,kept]);
  p.index = 1;
  p.questionTimes = {[old]:3,[kept]:7};
  p.responses = {[old]:{answer:a.answer,graded:true,correct:true},[kept]:{answer:'',graded:false}};
  state.practice = p;
  state.suspendedPractice = {...createPractice([old]),batch:{size:1,rest:[kept]}};
  state.exams = [{...createExam([old],10),answers:{[old]:a.answer},results:{[old]:true},score:100,
    uncertainIds:[old],status:'submitted'}];
  return state;
}

test('full and lightweight backups migrate notes, wrong counts, sessions and letters without mutating the originals', () => {
  for (const progress of [true,false]) {
    const original = legacyState();
    const {state} = validateBackup(createBackup(previous,original,progress),current);
    assert.deepEqual(original.favorites,[old,kept]);
    assert.deepEqual(state.favorites,[kept]);
    assert.deepEqual(state.mistakes[kept],{firstAt:1,lastAt:5,wrongCount:5,resolved:false});
    assert.deepEqual(state.attempts.map(q=>q.answer),[b.answer,b.answer]);
    assert.deepEqual(state.attempts.map(q=>q.id),['attempt-0','attempt-1']);
    assert.equal(state.questionNotes[kept].text,'前\n\n后');
    assert.deepEqual(state.questionNotes[kept].reasons,['method','reading']);
    assert.equal(state.practice.index,0);
    assert.deepEqual(state.practice.questionIds,[kept]);
    assert.equal(state.practice.responses[kept].answer,b.answer);
    assert.equal(state.practice.questionTimes[kept],10);
    assert.deepEqual(state.suspendedPractice.batch.rest,[]);
    assert.deepEqual(state.exams[0].answers,{[kept]:b.answer});
    assert.deepEqual(state.exams[0].uncertainIds,[kept]);
    assert.deepEqual(migrateQuestionIds(state,current),state);
  }
  assert.throws(()=>validateBackup({...createBackup(previous,legacyState(),true),bankRevision:'pdf-000'},current),/版本/);
});

test('old file merges and local snapshot restoration use the same migration', async () => {
  const local = await snapshot(current,emptyState(),{},{bases:[],history:[]});
  const state = legacyState();
  const result = await previewFile(local,createBackup(previous,state));
  assert.deepEqual(result.state.favorites,[kept]);
  const restored = await restorePoint(local,{bank:previous.revision,previous:await encode({state,cet:{}})});
  assert.deepEqual(restored.state.favorites,[kept]);
});

test('retiring the bundled chemistry pack archives its records and keeps math progress', () => {
  const revision = 'pdf-ec14562e87420e87';
  const id = '019165-ex-12.11';
  const prior = { ...previous, revision, questions: [...previous.questions, { id, subjectId:'chemistry' }] };
  const candidate = { ...current, previousRevisions:[revision] };
  const next = upgradeBundledBank(prior, candidate);
  const data = legacyState();
  data.favorites.push(id);
  data.attempts.push({questionId:id, at:3, correct:true});
  data.questionNotes[id] = {text:'旧笔记', reasons:[], updatedAt:3};
  data.revisionPlan = {subjectId:'chemistry'};
  const { state } = validateBackup(createBackup(prior, data, true), next);
  assert.deepEqual(state.favorites, [kept]);
  assert.deepEqual(state.attempts.map(a => a.questionId), [kept, kept]);
  assert.equal(state.revisionPlan, null);
  assert.equal(state.archivedChemistry.questionNotes[id].text, '旧笔记');
  assert.deepEqual(state.archivedChemistry.favorites, [id]);
  assert.equal(state.archivedChemistry.attempts.length, 1);
  assert.equal(data.favorites.length, 3);
  assert.throws(() => upgradeBundledBank({...prior,revision:'pdf-ffff'}, candidate), /移除/);
});
