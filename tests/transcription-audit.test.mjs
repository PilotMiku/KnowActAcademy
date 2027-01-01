import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const bankPath = 'dist/data/bank.json';
const bank = JSON.parse(readFileSync(bankPath, 'utf8'));
const report = JSON.parse(readFileSync('data/transcription-duplicates.json', 'utf8'));

test('transcription audit stays bound to the current bank and review baseline', () => {
  assert.equal(report.format, 'zhixing.transcription-audit.v1');
  assert.equal(report.revision, bank.revision);
  assert.equal(report.bankSha256, createHash('sha256').update(readFileSync(bankPath)).digest('hex'));
  assert.equal(report.verifiedBaseline.unverified, 8177);
  assert.equal(report.verifiedBaseline.answerConflictGroups, 32);
  assert.equal(report.verifiedBaseline.answerConflictQuestions, 65);
  assert.equal(report.verifiedBaseline.optionScreeningInScope, 41);
  assert.equal(report.verifiedBaseline.combinedSlotsInScope, 178);
  assert.equal(report.summary.optionScreeningInScope, 41);
  assert.equal(report.summary.answerConflictCandidates, 39);
  assert.equal(report.summary.sameAnswerGroups, 16);
  assert.equal(report.summary.unverifiedWithFigures,
    report.summary.unverifiedWithReadableFormula + report.summary.unverifiedWithoutReadableFormula);
  const ids = new Set(bank.questions.map(question => question.id));
  for (const row of report.questions) assert.ok(ids.has(row.id), row.id);
  for (const group of report.groups) {
    assert.ok(group.count >= 2);
    assert.equal(group.count, group.questionIds.length);
    for (const id of group.questionIds) assert.ok(ids.has(id), id);
  }
});

test('stem matches are compared by option content even with matching answer letters', () => {
  const stems = report.groups.filter(group => group.kind === 'stem-only');
  assert.equal(stems.length,54);
  assert.deepEqual(report.summary.optionComparisons,{'different-options':29,'same-choice':25});
  const keys = new Map(bank.questions.map(q => [q.id,q.answer]));
  const letters = group => new Set(group.questionIds.map(id => keys.get(id))).size;
  assert.equal(stems.filter(g=>g.comparison==='same-choice' && letters(g)>1).length,19);
  assert.equal(stems.filter(g=>g.comparison==='different-options' && letters(g)===1).length,9);
  assert.equal(report.summary.readableFormulaRecords,842);
  assert.equal(report.summary.unverifiedFullyReadable,27);
});

test('variant review distinguishes numeric agreement from complete answers and missing stems', () => {
  const questions = new Map(bank.questions.map(q => [q.id, q]));
  const counts = { matchingLetters: 0, numericOnly: 0, unassessable: 0, concerns: 0 };
  for (const {questionIds, review} of report.groups.filter(g => g.comparison === 'different-options')) {
    assert.ok(review.reason.trim());
    assert.equal(review.answers.length, questionIds.length);
    questionIds.forEach((id, i) => {
      const q = questions.get(id);
      if (review.concerns?.[id]) counts.concerns++;
      if (!q.answerVerified) {
        assert.equal(review.answers[i], null);
        counts.unassessable++;
      } else {
        assert.equal(review.answers[i], q.answer);
        if (review.numericOnly?.includes(id)) {
          assert.ok(review.concerns[id]);
          counts.numericOnly++;
        } else counts.matchingLetters++;
      }
    });
  }
  assert.deepEqual(counts, report.summary.variantReview);
  assert.deepEqual(counts, {matchingLetters: 57, numericOnly: 1, unassessable: 2, concerns: 5});
});
