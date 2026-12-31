import assert from 'node:assert/strict';
import { afterWelcome, chromium, browserOptions, baseURL } from './browser-helpers.mjs';

const browser = await chromium.launch(browserOptions);
try {
  const page = await browser.newPage({ ...afterWelcome, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errors = [];
  const wasmRequests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    if (request.url().endsWith('/linear-engine/engine.wasm')) wasmRequests.push(request.url());
  });

  await page.goto(baseURL + '/#/practice');
  const link = page.getByRole('link', { name: '线代随机练习' });
  await link.waitFor();
  assert.equal(wasmRequests.length, 0);
  await link.click();
  const chapter = page.getByLabel('练习章节');
  await chapter.selectOption('1');
  assert.equal(await chapter.locator('option').count(), 8);
  const preview = page.locator('.linear-preview');
  assert.match(await preview.innerText(), /预计 9 题/);
  await preview.locator('summary').click();
  assert.match(await preview.innerText(), /克拉默法则/);
  assert.doesNotMatch(await preview.innerText(), /逆矩阵/);
  await page.getByRole('button', { name: '随机出题' }).click();
  const chapterCount = Number((await chapter.locator('option:checked').textContent()).match(/（(\d+) 种/)[1]);
  const cards = page.locator('section[aria-labelledby^="linear-question-"]');
  const first = cards.first();
  const second = cards.nth(1);
  await first.getByRole('heading', { name: '第 1 题 · 行列式' }).waitFor();
  assert.equal(await preview.isVisible(), false);
  assert.ok(await first.evaluate(node => node.getBoundingClientRect().top < innerHeight / 2));
  assert.equal(await cards.count(), chapterCount);
  const stem = first.locator('[data-linear-math]').first();
  await stem.locator('.katex').first().waitFor();
  assert.equal(await stem.locator('.katex-error').count(), 0);
  const input = first.getByLabel(/^第 1 空/);
  await input.fill('1e1000');
  await input.press('Enter');
  await page.getByRole('alert').filter({ hasText: '每空请输入一个整数' }).waitFor();
  assert.equal(await input.inputValue(), '1e1000');
  await input.fill('9999');
  await second.getByRole('button', { name: '查看答案和解析' }).click();
  await second.getByRole('heading', { name: '解析', exact: true }).waitFor();
  assert.equal(await second.getByRole('heading', { name: '参考答案' }).count(), 1);
  assert.equal(await first.getByRole('heading', { name: '参考答案' }).count(), 0);
  assert.equal(await input.inputValue(), '9999');
  await second.getByRole('button', { name: '收起答案和解析' }).click();
  assert.equal(await second.getByRole('heading', { name: '参考答案' }).count(), 0);
  await first.getByRole('button', { name: '提交答案' }).click();
  await first.locator('[id^="linear-result-"]').waitFor();
  await first.getByRole('heading', { name: '解析', exact: true }).waitFor();
  await chapter.selectOption('0');
  await page.getByRole('button', { name: '重新出题' }).click();
  await cards.nth(69).waitFor();
  assert.equal(await cards.count(), 70);
  assert.equal(await input.inputValue(), '');
  assert.equal(await page.getByRole('heading', { name: '参考答案' }).count(), 0);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
  assert.equal(wasmRequests.length, 1);

  // Exercise the full published catalog through the same browser worker.
  const tally = await page.evaluate(async () => {
    const { createLinearEngine } = await import('./linear-practice.mjs');
    const { renderMath } = await import('./rich-content.mjs');
    const call = createLinearEngine();
    const catalog = await call({ action: 'catalog' });
    const formulaErrors = [];
    let count = 0;
    for (const chapter of catalog) {
      for (const key of chapter.keys) {
        const seed = 'browser-bank-test:' + key;
        const question = await call({ action: 'roll', key, seed });
        const ids = new Set([...question.title.matchAll(/\{\{blank:([^}]+)\}\}/g)].map(match => match[1]));
        if (ids.size !== question.blanks.length || question.blanks.some(blank => !ids.has(blank.id))) {
          throw new Error(key + ' has a mismatch between the stem and the answer fields');
        }
        const reference = await call({ action: 'grade', key, seed, answers: {} });
        const answers = Object.fromEntries(reference.result.fields.map(field => [field.id, field.expected]));
        const check = await call({ action: 'grade', key, seed, answers });
        if (!check.result.all_correct || !check.solution) throw new Error(key + ' lacks valid grading or a solution');
        if (key === 'Chapter3_11') {
          // The final three terms may be interleaved or grouped by coefficient and index.
          const blanks = [...question.blanks].sort((a, b) => a.order - b.order);
          const values = blanks.map(blank => answers[blank.id]);
          const gradeLayout = async sequence => {
            const layout = Object.fromEntries(blanks.map(({ id }, i) => [id, sequence[i] ?? '0']));
            return (await call({ action:'grade', key, seed, answers:layout })).result.all_correct;
          };
          const unpadded = [...values.slice(0, 5), ...values.slice(6)];
          const grouped = [...values.slice(0, 7), values[7], values[9], values[11], values[8], values[10], values[12]];
          if (!await gradeLayout(unpadded)) throw new Error('Unpadded basis rejected');
          if (!await gradeLayout(grouped)) throw new Error('Grouped coefficients rejected');
          grouped[7] = grouped[7] === '0' ? '1' : '0';
          if (await gradeLayout(grouped)) throw new Error('Wrong basis coefficient accepted');
        }
        for (const [part, value] of [['题干', question.title.replace(/\{\{blank:[^}]+\}\}/g, '0')], ['解析', check.solution]]) {
          const math = document.createElement('div');
          math.textContent = value;
          renderMath(math);
          for (const broken of math.querySelectorAll('.katex-error')) {
            formulaErrors.push([key, part, broken.title]);
          }
        }
        count++;
      }
    }

    const key = 'Chapter4_3_1';
    const seed = 'equivalent-basis';
    const first = await call({ action: 'roll', key, seed });
    const rerolled = await call({ action: 'roll', key, seed: 'new-basis' });
    if (first.title === rerolled.title) throw new Error('A new seed did not change the question');
    const reference = await call({ action: 'grade', key, seed, answers: {} });
    // Negating each basis vector gives a different basis for the same nullspace.
    const equivalent = Object.fromEntries(reference.result.fields.map(({ id, expected }) => [
      id, expected === '0' ? '0' : expected.startsWith('-') ? expected.slice(1) : '-' + expected,
    ]));
    const alternative = await call({ action: 'grade', key, seed, answers: equivalent });
    if (!alternative.result.all_correct) throw new Error('An equivalent basis was rejected');
    return { count, formulaErrors };
  });
  assert.equal(tally.count, 70);
  assert.deepEqual(tally.formulaErrors, []);
  assert.deepEqual(errors, []);
  console.log('Linear practice: lazy loading, chapter selection, mobile entry, grading, solutions and 70 templates verified.');
} finally {
  await browser.close();
}
