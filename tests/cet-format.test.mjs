import test from 'node:test';
import assert from 'node:assert/strict';
import { formatCetPage } from '../dist/cet-format.mjs';

function keys(html) {
  return [...html.matchAll(/cet-option-key">([A-O])</g)].map(match => match[1]);
}

test('Directions do not swallow the passage that follows them', () => {
  const html = formatCetPage(`Directions: In this section, you will hear three news reports. Both the news report and the questions will be spoken only once.
The City of Fayetteville is making a special effort to recognize its bus drivers ahead of the newly proclaimed Transit Driver Appreciation Day.
Questions 1 and 2 are based on the news report you have just heard.`);
  const direction = html.match(/<p class="cet-direction">[\s\S]*?<\/p>/);
  assert.ok(direction, 'expected a directions block');
  assert.ok(!direction[0].includes('Fayetteville'), 'passage text leaked into Directions');
  assert.ok(!direction[0].includes('Questions 1 and 2'), 'group header leaked into Directions');
  assert.match(html, /class="cet-passage">The City of Fayetteville/);
});

test('Directions stop at a Chinese heading or a word bank', () => {
  const html = formatCetPage(`Directions: In this section, there is a passage with ten blanks.
参考范文：
A) affectionate      I) predominates
B) approximately     J) propagate`);
  const direction = html.match(/<p class="cet-direction">[\s\S]*?<\/p>/);
  assert.ok(direction);
  assert.ok(!direction[0].includes('参考范文'));
  assert.ok(!direction[0].includes('affectionate'));
  assert.match(html, /cet-subhead">参考范文/);
});

test('wrapped Directions prose still joins correctly', () => {
  const html = formatCetPage(`Directions: In this section, you will hear three news reports. At the end of each news report, you will hear two or three
questions. Both the news report and the questions will be spoken only once.`);
  assert.match(html, /two or three questions\. Both the news report/);
});

test('options printed in two columns come back in A–D order', () => {
  const html = formatCetPage(`1.  A)  See a doctor about her shoulder.      C)  Replace the cupboard.
  B)  Use a ladder to reach the tea.          D)  Place the tea on a low shelf.`);
  assert.deepEqual(keys(html), ['A', 'B', 'C', 'D']);
  assert.equal((html.match(/<ul class="cet-options"/g) || []).length, 1);
  assert.match(html, /data-cols="2"/);
});

test('a question number and its first option on the same line stay together', () => {
  const html = formatCetPage('3. A) Budgeted $56.7 million.      C) Proposed a 5.99% increase.\nB) Requested a 3% raise.      D) Kept raising funds.');
  assert.match(html, /cet-question-number" aria-hidden="true">3</);
  assert.deepEqual(keys(html), ['A', 'B', 'C', 'D']);
  assert.match(html, /Budgeted \$56\.7 million\./);
});

test('directions absorb their wrapped lines and stop at the next banner', () => {
  const html = formatCetPage(`Directions: In this section, you will hear three news reports. At the end of each news report you will hear two or three
questions. Both the news report and the questions will be spoken only once.
Part II       Listening Comprehension       (25 minutes)`);
  const directions = html.match(/<p class="cet-direction">[\s\S]*?<\/p>/);
  assert.ok(directions, 'expected a directions block');
  assert.match(directions[0], /spoken only once\./);
  assert.match(html, /cet-part-number">Part II</);
  assert.match(html, /cet-part-time">25 分钟</);
});

test('question group headers are separated from the questions', () => {
  const html = formatCetPage(`Questions 1 and 2 are based on the news report you have just heard.
1. What is the report mainly about?
A) A bus driver.
B) A school.
C) A city.
D) A library.`);
  assert.match(html, /<p class="cet-question-group">Questions 1 and 2/);
  assert.match(html, /cet-question-number" aria-hidden="true">1</);
  assert.equal(keys(html).length, 4);
});

test('Chinese margin notes leave the English paragraph and become a note list', () => {
  const html = formatCetPage(`The express delivery industry has undergone
1 从总体上指出最新
remarkable development in recent years.
发展及其影响。
The boom has changed daily life.`);
  const passage = html.match(/<p class="cet-passage">[\s\S]*?<\/p>/);
  assert.ok(passage, 'expected a passage');
  assert.match(passage[0], /undergone remarkable development in recent years\./);
  assert.ok(!passage[0].includes('从总体上'));
  const notes = html.match(/<ul class="cet-margin-notes">[\s\S]*?<\/ul>/);
  assert.ok(notes, 'expected margin notes');
  assert.match(notes[0], /data-n="1"/);
  assert.match(notes[0], /从总体上指出最新发展及其影响。/);
});

test('答案详解 becomes a labelled explanation block', () => {
  const html = formatCetPage(`2. What did city officials want drivers to be aware of?
费耶特维尔市的官员希望公交司机知道什么？
A）他们的服务对城市的重要性。
B）他们在该市服务乘客数量。
C）本周初发布新公告。
D）3月18日活动意义。
解→新闻最后一句提到，官员们表示司机对城市很重要。
析｜这些司机每年为近160万名乘客提供服务。`);
  assert.match(html, /<span class="cet-explain-label">解析<\/span>/);
  assert.match(html, /这些司机每年为近160万名乘客提供服务。/);
  assert.equal((html.match(/cet-explain-label/g) || []).length, 1);
  assert.deepEqual(keys(html), ['A', 'B', 'C', 'D']);
});

test('答案 lines keep the 定位/详解 text that follows them', () => {
  const html = formatCetPage(`51. 答案：D
定位：由题干中的 the problem with women 定位到第一段第二句。
详解：第四段第二句提到，这种行为会伤害女性的健康和事业。
52. 答案：A`);
  assert.match(html, /cet-answer-key" aria-label="答案 D">D</);
  assert.match(html, /定位到第一段第二句。/);
  assert.match(html, /cet-explain-label">定位</);
  assert.match(html, /cet-explain-label">解析</);
  assert.match(html, /cet-answer-key" aria-label="答案 A">A</);
});

test('a detached word bank becomes a compact grid', () => {
  const html = formatCetPage(`A) bond
B) contemplated
C) dawned
D) hierarchy
E) insight
F) legislative`);
  assert.match(html, /<ul class="cet-wordbank">/);
  assert.equal(keys(html).length, 6);
});

test('a question number joined to option A is still parsed as a question', () => {
  const html = formatCetPage(`9. A) Parents' talking raises curiosity.
  B) Television exposure cuts conversation.
10.A) Kids' enhanced learning.                    C) Kids' reading and math.
  B) Kids' curiosity levels.                       D) Kids' behavioral development.`);
  assert.match(html, /cet-question-number" aria-hidden="true">10</);
  assert.match(html, /enhanced learning\./);
  assert.equal((html.match(/cet-question-number/g) || []).length, 2);
});

test('running footers are dropped and hard-wrapped lines rejoin', () => {
  const html = formatCetPage(`Conversations also lose balance when one partner's opinions count more than the other's. One person's

input may carry more sway because their style of expression is more formal.
                                2024 年12 月英语六级真题第2 套 第1 页，共9 页`);
  assert.ok(!html.includes('第1 页，共9 页'));
  assert.match(html, /person&#39;s input may carry more sway/);
});

test('running headers and bare page numbers are dropped', () => {
  const html = formatCetPage(`• 2023年12月四级真题（第三套）                    20
The passage begins here.
21`);
  assert.ok(!html.includes('2023年12月四级真题'));
  assert.ok(!/<p class="cet-passage">21<\/p>/.test(html));
  assert.match(html, /The passage begins here\./);
});

test('answer mode turns the paper options into a selectable answer sheet', () => {
  const text = `1. A) First option.      C) Third option.
  B) Second option.       D) Fourth option.`;
  const plain = formatCetPage(text);
  assert.ok(!plain.includes('data-cet-q'));
  const html = formatCetPage(text, {answers: true});
  assert.match(html, /<input type="radio" name="cet-q-1" value="A" data-cet-q="1"/);
  assert.deepEqual(keys(html), ['A', 'B', 'C', 'D']);
});

test('answer mode adds a 26–35 grid for the word bank', () => {
  const html = formatCetPage(`A) bond
B) dawned
C) insight
D) hierarchy`, {answers: true});
  assert.match(html, /选词填空作答 · 26–35/);
  assert.equal((html.match(/data-cet-q="(2[6-9]|3\d)"/g) || []).length, 10);
});

test('answer mode hides a printed KEYS appendix', () => {
  const text = 'Question text.\nKEYS\nPart II Listening\n1 A 2 B';
  assert.match(formatCetPage(text), /KEYS/);
  assert.ok(!formatCetPage(text, {answers: true}).includes('KEYS'));
  assert.ok(!formatCetPage('KEYS\nPart II Listening', {answers: true}).includes('KEYS'));
});

test('source text is escaped before it reaches the page', () => {
  const html = formatCetPage('<script>alert(1)</script> & <b>bold</b>');
  assert.ok(!html.includes('<script>'));
  assert.match(html, /&lt;script&gt;/);
});
