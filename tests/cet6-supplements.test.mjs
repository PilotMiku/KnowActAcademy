import test from 'node:test';
import assert from 'node:assert/strict';
import { checkAnswers, december, supplementSessions } from '../dist/cet6-supplements.mjs';

test('December 2026 separates listening and reading versions', () => {
  assert.deepEqual(december.map(row => row[3].length), [30,30,30,25,25]);
  december.forEach(([, , , key], i) => {
    assert.match(checkAnswers(i, key), new RegExp('答对 ' + key.length + ' / ' + key.length));
  });
  assert.match(checkAnswers(0, 'k ? a'), /答对 1 \/ 2 · 未答 28 · 错题 28（A → L）/);
  assert.match(checkAnswers(3, 'E'), /第 1 题/);
  assert.match(checkAnswers(1, '?'.repeat(20)+'E'), /第 46 题/);
  assert.match(checkAnswers(4, 'a'.repeat(26)), /最多输入/);
});

test('three missing historical sessions have three separate topic links each', () => {
  const sessions = new Map();
  supplementSessions(sessions);
  for (const date of ['2014.12','2021.12','2023.03']) {
    const sets = sessions.get(date);
    assert.equal(new Set([...sets.values()].map(([item]) => item.url)).size, 3);
  }
});
