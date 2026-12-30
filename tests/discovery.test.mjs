import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { filterQuestions, normalizeBank } from '../dist/core.mjs';
import { questionExcerpt, highlightedText, paginationHTML, questionPage, questionPreviewHTML } from '../dist/question-discovery.mjs';
import { practiceListHTML } from '../dist/practice-setup.mjs';

test('preview preserves a complete formula and removes repeated source metadata', () => {
  const formula = '\\(\\frac{x^2+1}{x-1}\\)';
  assert.equal(questionExcerpt({ sourceLabel: '来源', searchText: `来源 求 ${formula} 的极限` }, 10), `求 ${formula}…`);
});
test('search highlight treats query and question text as untrusted prose, preserving TeX', () => {
  assert.equal(highlightedText('<img> a.b aXb', 'a.b'), '&lt;img&gt; <mark>a.b</mark> aXb');
  assert.equal(highlightedText('求 x，公式 \\(x+1\\)', 'x'), '求 <mark>x</mark>，公式 \\(x+1\\)');
});
test('preview text is present and escaped before math rendering, including repeated matches', () => {
  const html = questionPreviewHTML({ previewText: '</p><img src=x onerror=alert(1)> Aa aA $Aa$' }, 'aa');
  assert.ok(html.includes('&lt;/p&gt;&lt;img src=x onerror=alert(1)&gt; <mark>Aa</mark> <mark>aA</mark> $Aa$'));
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /data-preview-math/);
  assert.doesNotMatch(questionPreviewHTML({ previewText:'普通文字' }), /data-preview-math/);
});
test('pagination preserves search and chapter and reaches the last page', () => {
  const html = paginationHTML(2, 51, new URLSearchParams({ q: '极限', chapter: 'c' }));
  assert.match(html, /page=3/);
  assert.match(html, /chapter=c/);
  assert.match(html, /aria-current="page">2/);
});

test('bundled question search resolves compact source numbers, IDs and course terminology', () => {
  const bank = normalizeBank(JSON.parse(readFileSync(new URL('../dist/data/bank.json', import.meta.url))));
  const ids = (search) => filterQuestions(bank, { search }).map(q => q.id);
  assert.deepEqual(ids('３．５：第２３题'), ['s-5213d062494c-q0023']);
  assert.deepEqual(ids('s-5213d062494c-q0023'), ['s-5213d062494c-q0023']);
  assert.ok(ids('第23题').length > 30);
  for (const [alias, name] of [['函数最值', '函数的最值'], ['变上限积分', '积分上限'], ['罗尔定理', 'Roll定理']]) {
    assert.ok(ids(alias).length > 0, alias);
    assert.deepEqual(ids(alias), ids(name), alias);
  }
});

test('practice and quality lists share compact pages and preserve filters', () => {
  const questions = Array.from({length:25}, (_,i)=>i);
  for (const route of ['practice','quality']) {
    const query = new URLSearchParams('issue=open&page=2');
    const second = questionPage(questions, query, route);
    assert.equal(second.offset,12);
    assert.deepEqual(second.rows,questions.slice(12,24));
    assert.ok(second.pagination.includes('#/'+route+'?issue=open&page=3'));
    query.set('page','999');
    assert.deepEqual(questionPage(questions,query,route).rows,[24]);
  }
});

test('the practice list creates only the first batch or the rows reached on this page', () => {
  const rows = Array.from({length:25}, (_, i) => ({ id:'item-' + i }));
  const page = questionPage(rows, new URLSearchParams('page=2'));
  const calls = [];
  const render = (q, index, mode, search) => {
    calls.push([q.id, index, mode, search]);
    return '<article></article>';
  };
  const first = practiceListHTML(page, render, '<x>');
  assert.deepEqual(calls, [12,13,14].map(n => ['item-' + n, n, 'preview', '<x>']));
  assert.match(first, /加载更多/);
  assert.doesNotMatch(first, /<x>/);
  assert.ok(first.includes(page.pagination));
  calls.length = 0;
  assert.match(practiceListHTML(page, render, '', 9), /加载更多/);
  assert.equal(calls.length, 9);
  assert.doesNotMatch(practiceListHTML(page, render, '', 12), /加载更多/);
  assert.doesNotMatch(practiceListHTML(questionPage(rows, new URLSearchParams('page=3')), render), /加载更多/);
});
