import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeBank } from '../dist/core.mjs';
import { evidenceMeta, evidenceSummary, evidenceStatuses, questionEvidence, evidenceMapForBank } from '../dist/question-evidence.mjs';

const raw = JSON.parse(readFileSync('dist/data/bank.json', 'utf8'));

test('evidence index covers every bundled question and stays aligned with the bank', () => {
  assert.equal(evidenceMeta.revision, raw.revision);
  assert.equal(evidenceMeta.questions, raw.questions.length);
  assert.equal(evidenceSummary.total, raw.questions.length);
  assert.deepEqual(Object.keys(evidenceSummary.counts).sort(), [...evidenceStatuses].sort());
  assert.equal(Object.values(evidenceSummary.counts).reduce((sum, count) => sum + count, 0), raw.questions.length);
  const bank = normalizeBank(raw), map = evidenceMapForBank(bank);
  assert.equal(map.size, raw.questions.length);
  for (const [index, question] of bank.questions.entries()) {
    const status = questionEvidence(index);
    assert.ok(evidenceStatuses.includes(status), question.id);
    assert.equal(map.get(question.id), status);
  }
  assert.equal(evidenceSummary.counts['independently-reviewed-derivation'], 502);
  assert.equal(evidenceSummary.counts['not-independently-recomputed'], 7822);
  const audit = JSON.parse(readFileSync('data/question-audit.json','utf8'));
  for (const row of audit.questions) {
    const expected = row.mathematics === 'symbolic-result-matches-draft'
      ? 'not-independently-recomputed' : row.mathematics;
    assert.equal(map.get(row.questionId), expected, row.questionId);
  }
});

test('evidence index is unavailable for a bank with a different revision', () => {
  const custom = normalizeBank({ ...raw, revision: 'custom-bank', questions: raw.questions.slice(0, 3) });
  assert.equal(evidenceMapForBank(custom).size, 0);
});
