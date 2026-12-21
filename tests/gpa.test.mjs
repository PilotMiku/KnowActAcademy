import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateGpa } from '../dist/gpa.mjs';

const row = (grade, credit = '1', scale = '百分制') => ({ name: '高数', grade, credit, scale });

test('NEU percentage boundaries and repeated assessments', () => {
  const result = calculateGpa(['0', '59.99', '60', '100'].map(g => row(g, '1.5')));
  assert.deepEqual(result.entries.map(e => e.points), ['0.0000', '0.0000', '1.0000', '5.0000']);
  assert.equal(result.gpa, '1.5000');
  assert.equal(result.credits, 6);
});

test('NEU scales, decimal credits and rounding', () => {
  const five = ['优秀','良好','中等','及格','不及格'].map(g => row(g,'1','五级制'));
  const two = ['合格','不合格'].map(g => row(g,'1','两级制'));
  assert.deepEqual(calculateGpa([...five,...two]).entries.map(e => Number(e.points)), [4.5,3.5,2.5,1.5,0,3,0]);
  assert.equal(calculateGpa([row('95','2.5'),row('合格','1','两级制')]).gpa, '4.0714');
  assert.equal(calculateGpa([row('80.001'),row('80')]).gpa, '3.0001');
});

test('invalid or incomplete assessments do not change totals', () => {
  const result = calculateGpa([row(''), row('101'), row('-1'), row('60','0'), row('abc'), row('90','')]);
  assert.equal(result.count, 0);
  assert.equal(result.gpa, '—');
  assert.ok(result.entries.every(e => e.error));
});
