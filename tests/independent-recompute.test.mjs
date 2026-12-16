import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const report = JSON.parse(readFileSync('data/independent-recompute.json', 'utf8'));
const bank = JSON.parse(readFileSync('dist/data/bank.json', 'utf8'));
const screening = JSON.parse(readFileSync('data/recompute-candidates.json', 'utf8'));

test('independent recompute covers exactly the symbolic candidates', () => {
  assert.equal(report.format, 'zhixing.independent-recompute.v1');
  const expected = screening.questions.map(q => q.questionId).sort();
  assert.deepEqual(report.rows.map(r => r.id).sort(), expected);
  assert.equal(report.summary.total, 47);
  assert.equal(report.summary.agree + report.summary.disagree + report.summary.needsManual, 47);
});

test('independent recompute found no answer disagreement', () => {
  assert.equal(report.summary.disagree, 0);
  assert.equal(report.summary.agree, 47);
  assert.equal(report.summary.needsManual, 0);
  for (const row of report.rows) {
    assert.ok(['agree', 'disagree', 'needs-manual'].includes(row.verdict), row.id);
    if (row.verdict === 'agree') assert.equal(row.independentAnswer, row.screeningAnswer, row.id);
  }
});

test('the visually checked Taylor limit matches a unique option in the current bank', () => {
  assert.equal(report.bankRevision, bank.revision);
  const row = report.rows.find(r => r.id === 'u-calculus-3d6fc969c3dc8132');
  const q = bank.questions.find(item => item.id === row.id);
  assert.ok(q.options.every(o => o.text.includes('/api/question-figure/')));
  assert.deepEqual(row.optionValues, [2, 1/3, 1/2, 1]);
  assert.ok(Math.abs(row.independentValue - 0.5) < 0.00001);
  assert.equal(row.independentAnswer, 'C');
  assert.equal(row.independentAnswer, q.answer);
});
