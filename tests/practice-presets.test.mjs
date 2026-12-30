import test from 'node:test';
import assert from 'node:assert/strict';
import { presetQuery, describePreset } from '../dist/practice-presets.mjs';

const bank = {
  subjects:[{ id:'linear', name:'线性代数', chapters:[{id:'matrix', name:'矩阵'}, {id:'det', name:'行列式'}] }],
  questions:[],
};

test('saved practice only keeps choices, including repeated chapters and custom set size', () => {
  const params = new URLSearchParams({
    page:'5', view:'chapters', session:'1', summary:'1', subject:'linear', chapter:'stale',
    type:'single', q:'&', status:'unseen', difficulty:'3', concept:'秩', distribution:'balanced', batch:'17',
  });
  for (const id of ['matrix', 'det', 'matrix']) params.append('scopeChapter', JSON.stringify(['linear',id]));
  const saved = presetQuery(params);
  assert.deepEqual([...saved.keys()], [
    'subject','type','q','status','difficulty','concept','distribution','batch','scopeChapter','scopeChapter',
  ]);
  const restored = presetQuery(new URLSearchParams(saved.toString()));
  assert.deepEqual([...saved], [...restored]);
  assert.equal(describePreset(bank, restored, {single:'单选题'}),
    '线性代数 · 矩阵、行列式 · 单选题 · 只练未做题 · 3 星 · 秩 · “&” · 按章交替 · 每组 17 题');
  restored.append('scopeChapter', JSON.stringify(['linear','missing']));
  assert.equal(describePreset(bank, restored, {}), '');
});

test('preset defaults match the round picker and missing scopes never expand to all questions', () => {
  const label = search => describePreset(bank, presetQuery(new URLSearchParams(search)), {});
  assert.equal(label(''), '全部科目 · 每组 10 题');
  assert.equal(label('subject=linear&chapter=matrix'), '线性代数 · 矩阵 · 连续练习');
  assert.equal(label('subject=linear&batch=0'), '线性代数 · 连续练习');
  for (const invalid of ['subject=removed', 'chapter=removed', 'scopeChapter=bad']) assert.equal(label(invalid), '');
});
