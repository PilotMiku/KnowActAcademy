import assert from 'node:assert/strict';
import test from 'node:test';
import { fixture } from './fixture.mjs';
import { normalizeBank, emptyState, recordAttempt, createPractice, createExam, finishExam } from '../dist/core.mjs';
import { createBackup } from '../dist/backup-codec.mjs';
import { snapshot, previewFile, negotiate, receiveProgress, nextJournal, restorePoint } from '../dist/peer-progress.mjs';
import { studyRows, changes, applyChanges, mergeStudy } from '../dist/peer-merge.mjs';
import { checkCet } from '../dist/peer-cet.mjs';
import { encode, decode } from '../dist/peer-codec.mjs';
import { readCode } from '../dist/peer-link.mjs';
import { newInvite, exchangeSignal, PairingUnavailable } from '../dist/peer-signal.mjs';
import { createPreparation } from '../dist/preparation.mjs';

const bank = normalizeBank({ ...fixture, revision:'pdf-123abc' });
const q = bank.questions[0];
const fresh = (state = emptyState(), cet = {}, current = bank) => snapshot(current, state, cet, { bases:[], history:[] });
const note = (text, updatedAt) => ({ text, reasons:[], updatedAt });
const sync = async (a, b) => {
  const first = await negotiate(a, b.hello, true), second = await negotiate(b, a.hello, false);
  const x = await receiveProgress(a, first, await decode(await encode(second.packet)));
  const y = await receiveProgress(b, second, await decode(await encode(first.packet)));
  assert.equal(x.signature, y.signature, 'both ends must independently produce the same result');
  const save = async (old, result) => snapshot(result.bank, result.state, result.cet, await nextJournal(old, result, '扫码同步'));
  return { x, y, first, second, left:await save(a, x), right:await save(b, y) };
};

test('two-way union retains independent answers, counts each error once and preserves device preferences', async () => {
  const one = emptyState(), two = emptyState();
  for (const state of [one, two]) recordAttempt(state, q, 'A', false, { id:'shared', at:1 });
  recordAttempt(one, q, 'A', false, { at:2 });
  recordAttempt(two, q, 'B', true, { at:3 });
  one.theme = 'dark'; one.dailyGoal = 40; one.lastBackupAt = 123;
  two.favorites = [q.id]; two.knowledgeFavorites = ['reading'];
  const { left, right, first } = await sync(await fresh(one), await fresh(two));
  assert.deepEqual(left.state.attempts.map(a => a.at), [1,2,3]);
  assert.equal(right.state.mistakes[q.id].wrongCount, 2);
  assert.equal(left.state.dailyGoal, 40);
  assert.equal(right.state.dailyGoal, 20);
  assert.equal(right.state.theme, 'system');
  assert.equal(right.state.lastBackupAt, null);
  assert.doesNotMatch(JSON.stringify(first.packet), /theme|studySettings|lastBackup|dailyGoal/);
  assert.deepEqual(left.state.knowledgeFavorites, ['reading']);
  const again = await sync(left, right);
  assert.deepEqual(again.first.packet.patch, []);
  assert.equal(again.y.diff.length, 0);
});

test('incremental updates transfer only changes, propagate intentional removals and archive conflicting edits', async () => {
  const a = emptyState();
  a.favorites.push(q.id);
  a.questionNotes[q.id] = note('original',1);
  a.knowledgeRecallDrafts.reading = 'text';
  a.knowledgeRead = ['one'];
  const {left, right} = await sync(await fresh(a), await fresh());
  left.state.favorites = [];
  left.state.questionNotes[q.id] = note('left',10);
  right.state.questionNotes[q.id] = note('right',20);
  delete right.state.knowledgeRecallDrafts.reading;
  const load = old => snapshot(bank, old.state, {}, old.journal);
  const result = await sync(await load(left), await load(right));
  assert.equal(result.first.packet.patch.length,2);
  assert.equal(result.second.packet.patch.length,2);
  assert.deepEqual(result.y.state.favorites,[]);
  assert.deepEqual(result.x.state.knowledgeRecallDrafts,{});
  assert.equal(result.x.state.questionNotes[q.id].text,'right');
  const entry = result.left.journal.history[0];
  const [conflict] = await decode(entry.copies);
  assert.equal(conflict.local.text,'left');
  assert.equal(conflict.incoming.text,'right');
  const restored = await restorePoint(result.left, entry);
  assert.equal(restored.state.questionNotes[q.id].text,'left');
  assert.equal(restored.state.knowledgeRecallDrafts.reading, 'text');
});

test('a large log sends a one-record patch on the next connection, even in reverse order', async () => {
  const source = emptyState();
  for (let i = 0; i < 4000; i++) recordAttempt(source,q,'A',false,{at: 1000+i});
  const {left, right, first} = await sync(await fresh(source), await fresh());
  recordAttempt(right.state,q,'B',true,{at:9999});
  const r = await snapshot(bank, right.state, {}, right.journal);
  const second = await sync(r, left);
  assert.equal(second.first.packet.patch.length, 1);
  assert.equal(second.second.packet.patch.length, 0);
  assert.equal(second.y.state.attempts.length, 4001);
  assert.ok((await encode(second.first.packet)).length * 100 < (await encode(first.packet)).length);
});

test('simultaneous practice responses retain two distinct trials, repeat merges are stable', async () => {
  const first = emptyState();
  first.practice = createPractice([q.id]);
  const second = structuredClone(first);
  for (const [state,answer,at] of [[first,'B',1],[second,'A',2]]) {
    state.practice.updatedAt = at;
    state.practice.responses[q.id] = {answer,graded:true,correct:answer === 'B'};
    recordAttempt(state,q,answer,answer === 'B',{id:'practice:'+state.practice.id+':'+q.id,at});
  }
  const {left, right} = await sync(await fresh(first),await fresh(second));
  assert.equal(left.state.attempts.length, 2);
  assert.equal(left.state.practice.responses[q.id].answer,'A');
  const retry = await sync(left, right);
  assert.equal(retry.y.state.attempts.length, 2);
  assert.equal(retry.y.state.mistakes[q.id].wrongCount,1);
});

test('CET merges independent answers, recent audio positions, retries and writing without transferring unrelated storage', async () => {
  const listening = 'listening:451a0a9470c043cd6e54', exam = 'exam:cet4:451a0a9470c043cd6e54';
  const a = { [listening]:{ answers:Array(25).fill(''),index:3,time:40, updatedAt:5 }, [exam]:{1:'D'},'draft:cet4':'alpha' };
  a[listening].answers[3]='B';
  const b = structuredClone(a);
  b[listening].time = 88;
  b[listening].updatedAt = 6;
  b[listening].answers[3]=''; b[listening].answers[5]='A';
  b[exam]={30:'O'}; b['draft:cet4']='beta';
  const {x,y} = await sync(await fresh(emptyState(),a),await fresh(emptyState(),b));
  assert.equal(x.cet[listening].answers[3],'B');
  assert.equal(x.cet[listening].answers[5],'A');
  assert.equal(x.cet[listening].time,88);
  assert.equal(y.cet[exam][1],'D'); assert.equal(y.cet[exam][30],'O');
  assert.equal(y.conflicts.length,1);
  assert.throws(()=>checkCet({ 'draft:other':'private' }),/四六级/);
  assert.throws(()=>checkCet({ [listening]:{answers:['Z']} }),/四六级/);
});

test('active exams, wrong revisions and malformed patches cannot replace local progress', async () => {
  const local = await fresh(), state = emptyState();
  const exam = createExam([q.id],60);
  state.exams.push(exam);
  await assert.rejects(fresh(state),/考试/);
  await assert.rejects(previewFile(local,createBackup(bank,state,true)),/考试/);
  finishExam(state,bank,exam);
  const {x} = await sync(local, await fresh(state));
  assert.equal(x.state.exams[0].status,'submitted');
  assert.equal(x.state.attempts.length,1);
  const other = await fresh(emptyState(), {}, { ...bank, revision:'pdf-456' });
  await assert.rejects(negotiate(local, other.hello,true),/题库不同/);
  assert.throws(()=>applyChanges(new Map(),[['x',true],['x',false]]),/无效/);
  for (const key of ['theme:dark','questionNotes:__proto__','favorites:missing']) {
    assert.throws(()=>mergeStudy(bank,local.rows,new Map([[key,true]])));
  }
  assert.equal(local.rows.size,0);
});

test('custom bank is sent to a new device once and never replaces an occupied bank', async () => {
  const custom = normalizeBank({ ...fixture, managedBundle:false });
  const a = emptyState();
  a.favorites=[q.id];
  const ready = await fresh(a, {}, custom);
  const {first,left,right} = await sync(ready, await fresh());
  assert.ok(first.packet.bank);
  assert.equal(right.bank.managedBundle, false);
  assert.deepEqual(right.state.favorites, [q.id]);
  const again = await sync(left,right);
  assert.equal(again.first.packet.bank, undefined);
  await assert.rejects(negotiate(await fresh(a),ready.hello,false), /题库不同/);
});

test('old file backups merge without deleting local content, invalid revisions fail and preparation can resume', async () => {
  const state = emptyState();
  state.favorites = [q.id];
  const source = emptyState();
  const prep = createPreparation(bank,{subjectId:'math', chapterIds:['limits']});
  Object.assign(source,prep);
  const local = await fresh(state,{'draft:cet6':'draft'});
  const result = await previewFile(local,createBackup(bank,source,true));
  assert.equal(result.state.preparation.id, prep.preparation.id);
  assert.deepEqual(result.state.favorites,[q.id]);
  assert.deepEqual(result.cet,local.cet);
  await assert.rejects(previewFile(local,createBackup({...bank,revision:'pdf-different'},source,true)), /版本/);
  const original = studyRows(state);
  assert.deepEqual(applyChanges(original,changes(result.rows,original)),result.rows);
});

test('wrong, expired and unrelated pairing codes are rejected and decompression is bounded', async () => {
  const code = async ticket => 'ZX1.' + Buffer.from(await encode(ticket)).toString('base64');
  const id = crypto.randomUUID(), at = Date.now();
  await assert.rejects(readCode('wrong'), /连接码/);
  await assert.rejects(readCode(await code([id,at-310000,'offer',''])),/过期/);
  await assert.rejects(readCode(await code([id,at,'answer','']), {id:crypto.randomUUID(), at}), /回传码/);
  await assert.rejects(readCode(await code([id,at,'offer','garbage'])),/无效/);
  await assert.rejects(decode(await encode('a'.repeat(50000)),16000), /过长/);
});

test('one-scan pairing passes only encrypted connection codes and rejects invalid or expired invitations', async t => {
  const invite = newInvite(Date.now());
  const signal = new AbortController().signal;
  const offer = { type:'offer', code:'ZX1.' + crypto.randomUUID() };
  assert.deepEqual(await readCode(invite.code), invite);
  assert.throws(() => newInvite(Date.now() - 310000), /过期/);
  await assert.rejects(readCode(invite.code.slice(0,-1)), /无效/);
  await assert.rejects(readCode(invite.code, offer), /连接码/);
  let body, status = 200;
  const fetch = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.match(url, /^https:\/\/ppng\.io\/knowact-v2-[a-f0-9]{64}$/);
    assert.equal(options.credentials,'omit');
    assert.equal(options.referrerPolicy,'no-referrer');
    if (options.method === 'POST') body = options.body;
    return new Response(options.method === 'POST' ? 'OK' : body, {status});
  });
  await assert.rejects(exchangeSignal(invite, 'offer', signal, {type:'offer', code:'unrelated'}), /无效/);
  assert.equal(fetch.mock.callCount(), 0);
  await exchangeSignal(invite, 'offer', signal, offer);
  assert.ok(!body.includes(offer.code) && !body.includes(invite.code));
  assert.equal(await exchangeSignal(invite, 'offer', signal), offer.code);
  await assert.rejects(exchangeSignal(invite, 'answer', signal), /无效/);
  await assert.rejects(exchangeSignal(newInvite(Date.now()), 'offer', signal), /无效/);
  status = 503;
  await assert.rejects(exchangeSignal(invite, 'offer', signal), PairingUnavailable);
  await assert.rejects(exchangeSignal(invite, 'offer', AbortSignal.abort()), {name:'AbortError'});
});

test('reading position, independent paused sessions and repeated no-op sync retain the last useful snapshot',async () => {
  const a = emptyState(), b = emptyState();
  a.practice = { ...createPractice([q.id]), updatedAt: 40 };
  b.practice = { ...createPractice([bank.questions[1].id]), updatedAt: 50 };
  for (const [s, at, offset] of [[a,2,500],[b,3,100]]) {
    s.knowledgePositions.topic = { chapter:'all',anchor:'start',offset,revision:'a'.repeat(64) };
    s.readingHistory = [{id:'topic',at}];
  }
  const { left, right } = await sync(await fresh(a),await fresh(b));
  assert.equal(left.state.practice.id,b.practice.id);
  assert.equal(left.state.suspendedPractice.id,a.practice.id);
  assert.equal(right.state.knowledgePositions.topic.offset,100);
  const repeated = await sync(left,right);
  assert.equal(repeated.left.journal.history.length,1);
  const restored = await restorePoint(repeated.left,repeated.left.journal.history[0]);
  assert.equal(restored.state.practice.id,a.practice.id);
});

test('full file transfer can initialize an empty browser with a custom bank and undo restores the original', async () => {
  const bank2 = normalizeBank({ ...fixture, managedBundle:false });
  const local = await fresh();
  const result = await previewFile(local,createBackup(bank2,emptyState()));
  assert.equal(result.bank.managedBundle,false);
  const journal = await nextJournal(local,result,'文件合并');
  const updated = await snapshot(result.bank,result.state,result.cet,journal);
  assert.equal((await restorePoint(updated,journal.history[0])).bank.revision,bank.revision);
});

test('a third device retains its common checkpoint while the other two sync repeatedly', async () => {
  const start = emptyState();
  start.favorites = [q.id];
  start.questionNotes[q.id] = note('before', 1);
  const {left: pc, right: tablet} = await sync(await fresh(start), await fresh());
  const reload = old => snapshot(old.bank, old.state, old.cet, old.journal);
  pc.state.favorites = [];
  delete pc.state.questionNotes[q.id];
  let desktop = await reload(pc), phone = await fresh();
  for (let n = 0; n < 5; n++) {
    recordAttempt(phone.state, q,'B',true,{at:100+n});
    const round = await sync(desktop, await reload(phone));
    desktop = round.left;
    phone = round.right;
    assert.ok(desktop.journal.bases.length <= 3);
  }
  tablet.state.knowledgeRead = ['article'];
  const final = await sync(await reload(tablet), desktop);
  assert.deepEqual(final.left.state.favorites, []);
  assert.deepEqual(final.right.state.questionNotes, {});
  assert.equal(final.left.state.attempts.length, 5);
  assert.deepEqual(final.right.state.knowledgeRead, ['article']);
});

test('retrying after only one end saved keeps a deletion and both sets of work', async () => {
  const first = emptyState();
  first.favorites = [q.id];
  const {left, right} = await sync(await fresh(first), await fresh());
  left.state.favorites = [];
  recordAttempt(right.state, q, 'A', false, {at:12});
  const changed = await snapshot(bank, left.state, {}, left.journal);
  const stale = await snapshot(bank, right.state, {}, right.journal);
  const partial = await sync(changed, stale);
  recordAttempt(stale.state, q, 'B', true, {at:14});
  const retry = await sync(partial.left, await snapshot(bank, stale.state, {}, stale.journal));
  assert.deepEqual(retry.right.state.favorites, []);
  assert.equal(retry.left.state.attempts.length,2);
});

test('camera invites stay in the site fragment and reject unrelated sites',async () => {
  const { inviteText, scanText } = await import('../dist/peer-invite.mjs');
  const page = new URL('https://learn.example/test-repo/index.html?ignore=1#/data');
  const value = 'ZX1.abc+def/x==';
  const link = inviteText(value, page);
  assert.equal(link,'https://learn.example/test-repo/#/data?pair=ZX1.abc%2Bdef%2Fx%3D%3D');
  assert.equal(scanText(link,page),value);
  assert.equal(scanText(value,page),value);
  assert.throws(()=>scanText(link.replace('test-repo','unrelated'),page), /同一个/);
  assert.equal(inviteText(value, 'http://localhost:4500/'),value);
});
