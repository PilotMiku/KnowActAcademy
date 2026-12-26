import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { paperOptions, listeningOptions } from '../dist/cet-listening-options.mjs';

const json = path => JSON.parse(readFileSync(new URL('../dist/'+path, import.meta.url)));
const sets = json('data/cet-listening-sets.json');

test('every listening set has four options per question from its own paper', () => {
  for (const set of sets) {
    const options = paperOptions(json(set.paper));
    assert.equal(options.length, set.answers.length);
    options.forEach((row,i) => {
      assert.equal(row?.length, 4, `${set.name} Q${i+1}`);
      for (const text of row) assert.doesNotMatch(text, /Questions? \d|Comprehension|Directions:|第\d+页/);
    });
    if (set.audio?.endsWith('/listening.mp3')) assert.deepEqual(options, listeningOptions[set.level]);
  }
});

test('recover interleaved columns, split numbers and page breaks without borrowing an option', () => {
  const rows = paperOptions([{text:`1.
A) A1
C) C1
2.A) A2
C) C2
B) B1
D) D1
B) B2
D) D2
3. A） A3
B B3
第1页/共2页`}, {text:`C） C3
D） D3 4.A) A4 B) B4 D) D4
Part III Reading Comprehension
5. A) Wrong B) Wrong C) Wrong D) Wrong`}]);
  for (let i = 1; i <= 3; i++) assert.deepEqual(rows[i-1], ['A','B','C','D'].map(letter => letter+i));
  assert.equal(rows[3], null);
  assert.equal(rows[4], null);
});
