import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import vm from 'node:vm';
import {normalizeBank, emptyState, validateBackup, BACKUP_FORMAT} from '../dist/core.mjs';
import {questionGuidance, normalizeQuestionAnnotations, difficultyBadge, difficultyDetails, editorialGuidance} from '../dist/question-guidance.mjs';
import {estimatedDifficulty} from '../dist/question-difficulty.mjs';
import {practicePool, collectionQueue} from '../dist/study-planning.mjs';
import {readableFormulas, readableFormula} from '../dist/readable-formulas.mjs';
import {favoriteButton} from '../dist/favorite-button.mjs';
const raw=JSON.parse(readFileSync('dist/data/bank.json','utf8'));

test('approved reviews follow the source through hydration without exposing solution notes',()=>{
  const questions = new Map(raw.questions.map(q=>[q.id,q]));
  const dir = 'data/difficulty-reviews';
  const published = new Set();
  for (const name of readdirSync(dir).filter(s=>s.endsWith('.json'))) {
    for (const row of JSON.parse(readFileSync(dir+'/'+name,'utf8')).ratings) {
      if (!row.publish) continue;
      const q = questions.get(row.id);
      assert.ok(!published.has(q.id) && row.status==='reviewed');
      published.add(q.id);
      assert.equal(row.sourceSha256,q.source.sha256);
      for (const record of [q, {...q,source:{format:q.source.format},contentChunk:'1234567890abcdef'}]) {
        const guide = questionGuidance(record);
        assert.equal(guide.stars,row.stars,q.id);
        assert.equal(guide.origin,'批次复评');
        assert.ok(!difficultyDetails(record).includes(row.reason));
        assert.equal(questionGuidance(record,{[q.id]:{stars:5,difficulty:'hard'}}).origin,'个人标注');
      }
      assert.notEqual(questionGuidance({...q,source:{...q.source,sha256:'stale'}}).origin,'批次复评');
    }
  }
  assert.equal(published.size,366);
});

test('compact difficulty indexes reject aliases for numbered and fixed-width question IDs',()=>{
  const numbered = raw.questions.find(q => q.id.endsWith('-q0001'));
  const hashed = raw.questions.find(q => /-[0-9a-f]{16}$/.test(q.id));
  for (const [q, suffixes] of [
    [numbered, ['0', 'q1', 'q0000', 'q00001', 'q0001 ', 'length', 'toString']],
    [hashed, [hashed.id.slice(-15), hashed.id.slice(-16) + '0', '__proto__', 'constructor']],
  ]) {
    const section = q.id.slice(0, q.id.lastIndexOf('-'));
    assert.ok(estimatedDifficulty(q));
    for (const suffix of suffixes)
      assert.equal(estimatedDifficulty({ ...q, id: section + '-' + suffix }), null, suffix);
  }
});

test('every bundled question has a source-bound star estimate before and after hydration',()=>{
  const before=JSON.stringify(raw);
  assert.equal(estimatedDifficulty({id:'toString'}),null);
  assert.equal(questionGuidance({id:'toString',difficulty:'medium'}).stars,3);
  const distribution = new Map();
  for(const q of raw.questions){
    const value=estimatedDifficulty(q);
    assert.ok(value && value.stars>=1 && value.stars<=5 && Number.isInteger(value.stars),q.id);
    assert.deepEqual(estimatedDifficulty({...q,source:{format:q.source.format},contentChunk:'1234567890abcdef'}),value);
    assert.equal(estimatedDifficulty({...q,source:{...q.source,sha256:'changed'}}),null);
    assert.equal(estimatedDifficulty({...q,source:{format:q.source.format}}),null);
    const guide=questionGuidance(q);
    assert.ok(guide.stars>=1 && guide.stars<=5);
    distribution.set(guide.stars, (distribution.get(guide.stars) ?? 0) + 1);
    assert.match(difficultyBadge(q),/aria-label="[1-5]\/5 星/);
  }
  assert.equal(distribution.size, 5);
  assert.ok((distribution.get(2) ?? 0) < raw.questions.length / 2);
  assert.equal(JSON.stringify(raw),before);
});

test('personal stars survive backups and drive practice and collection filters',()=>{
  const bank=normalizeBank({...raw,questions:raw.questions.slice(0,3)}),state=emptyState(),id=bank.questions[0].id;
  state.questionAnnotations[id]={difficulty:'hard',stars:5,concepts:[],method:'个人判断',updatedAt:1};
  state.favorites=[id];
  assert.deepEqual(validateBackup({format:BACKUP_FORMAT,bank,state}).state.questionAnnotations,state.questionAnnotations);
  assert.equal(questionGuidance(bank.questions[0],state.questionAnnotations).stars,5);
  assert.deepEqual(practicePool(bank,{difficulty:'5'},state).map(q=>q.id),[id]);
  assert.deepEqual(collectionQueue(bank,{difficulty:'5'},state,'favorites').map(q=>q.id),[id]);
  assert.equal(practicePool(bank,{difficulty:'1'},state).some(q=>q.id===id),false);
  assert.throws(()=>normalizeQuestionAnnotations({[id]:{...state.questionAnnotations[id],stars:6}},new Set([id])));
  assert.throws(()=>normalizeQuestionAnnotations({[id]:{...state.questionAnnotations[id],difficulty:'easy'}},new Set([id])));
  const legacy={...state.questionAnnotations[id]};delete legacy.stars;
  assert.equal(questionGuidance(bank.questions[0],{[id]:legacy}).stars,4);
});

test('readable formulas require the exact original pack and parse in the shipped renderer',()=>{
  const context={module:{exports:{}}};context.exports=context.module.exports;
  vm.runInNewContext(readFileSync('dist/vendor/katex/katex.min.js','utf8'),context);
  for(const [id,row] of Object.entries(readableFormulas)){
    assert.equal(readableFormula(id,row.version),row.latex);
    assert.equal(readableFormula(id,'different-source'),null);
    assert.doesNotThrow(()=>context.module.exports.renderToString(row.latex,{throwOnError:true,trust:false}),id);
  }
});

test('favorite controls have explicit persistent state and visible labels',()=>{
  assert.match(favoriteButton('x',true),/class="icon-btn favorite-button is-favorite"/);
  assert.match(favoriteButton('x',true),/aria-pressed="true"/);
  assert.match(favoriteButton('x',true),/已收藏/);
  assert.match(favoriteButton('x'),/aria-pressed="false"/);
  assert.doesNotMatch(favoriteButton('x'),/is-favorite/);
});

test('difficulty disclosure excludes solutions and leaves unknown questions unrated',()=>{
  const id = 's-f3c2285366b2-q0001';
  for (const render of [difficultyBadge, difficultyDetails]) {
    const html = render({id});
    assert.match(html,/编辑标注/);
    assert.ok(!html.includes(editorialGuidance[id].evidence));
    assert.ok(!html.includes(editorialGuidance[id].method));
  }
  const unknown = difficultyDetails({id:'unknown',source:{format:'pdf'}});
  assert.match(unknown,/待标注/);
  assert.doesNotMatch(unknown,/aria-current|data-difficulty-stars/);
});
