import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { BACKUP_FORMAT, emptyState, normalizeBank, validateBackup } from '../dist/core.mjs';
import { evidenceMapForBank, evidenceMeta } from '../dist/question-evidence.mjs';
import { optionPrompt } from '../dist/practice-round.mjs';

test('normalizeBank preserves subject symbol, sourceRevision, and question answerOrigin', () => {
  const raw = {
    subjects: [
      { id: 'chemistry', name: '普通化学', symbol: 'C', chapters: [{ id: 'ch1', name: '气体' }] },
    ],
    questions: [
      {
        id: 'chem-1',
        subjectId: 'chemistry',
        chapterId: 'ch1',
        type: 'solution',
        stem: '<p>PV = nRT</p>',
        options: [],
        answer: '<p>n = PV/RT</p>',
        analysis: '<p>代入即可。</p>',
        answerOrigin: 'ai',
        answerVerified: true,
        source: { format: 'pack', packId: 'chemistry' },
      },
    ],
    revision: 'pdf-abc12345678',
    sourceRevision: evidenceMeta.revision,
  };
  const bank = normalizeBank(raw);
  assert.equal(bank.subjects[0].symbol, 'C');
  assert.equal(bank.sourceRevision, evidenceMeta.revision);
  assert.equal(bank.questions[0].answerOrigin, 'ai');
  assert.equal(bank.questions[0].type, 'solution');

  const validated = validateBackup({
    format: BACKUP_FORMAT,
    version: 1,
    bank: raw,
    state: {
      ...emptyState(),
      sectionSelfChecks: {
        'chemistry:ch1:0': { answer: 'done', result: 'known' },
      },
    },
  }, bank);
  assert.deepEqual(validated.state.sectionSelfChecks['chemistry:ch1:0'], { answer: 'done', result: 'known' });
});

test('evidenceMapForBank preserves base math evidence when composed with course packs', () => {
  const base = JSON.parse(fs.readFileSync(new URL('../dist/data/bank.json', import.meta.url), 'utf8'));
  const merged = {
    ...base,
    sourceRevision: base.revision,
    revision: 'pdf-0123456789abcdef',
    managedBundle: true,
    questions: [
      ...base.questions,
      {
        id: '019165-ex-2.1',
        subjectId: 'chemistry',
        chapterId: 'gnc.gas_liquid.ideal_gas',
        type: 'solution',
        source: { format: 'pack' },
      },
    ],
  };
  const map = evidenceMapForBank(merged);
  assert.equal(map.size, base.questions.length);
  assert.equal(map.has('019165-ex-2.1'), false);
  assert.ok(map.get(base.questions[0].id));
  const wrong = { correct: false, answer: 'A' };
  assert.match(optionPrompt(base.questions[0], wrong, merged), /一次项的符号/);
  assert.equal(optionPrompt(base.questions[0], wrong, { ...merged, sourceRevision: 'pdf-other' }), '');
});

test('feedbackHTML labels AI-origin reference derivations transparently', async () => {
  globalThis.window ??= { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }) };
  const { feedbackHTML } = await import('../dist/question-view.mjs');
  const html = feedbackHTML(
    {
      id: '019165-ex-2.1',
      type: 'solution',
      answer: '$N=1.9\\times10^{11}$',
      analysis: '<p>推导步骤</p>',
      answerOrigin: 'ai',
      answerVerified: true,
    },
    { answer: '', correct: null },
    { mode: 'practice' },
    {
      icon: () => '',
      attr: (s) => String(s).replace(/"/g, '&quot;'),
      button: (label) => `<button>${label}</button>`,
    },
  );
  assert.match(html, /非原书签发/);
  assert.match(html, /AI 参考推导/);
  assert.match(html, /AI 参考答案/);
});
