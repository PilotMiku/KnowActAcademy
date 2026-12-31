import assert from 'node:assert/strict';
import { afterWelcome, chromium, browserOptions, baseURL } from './browser-helpers.mjs';

const browser = await chromium.launch(browserOptions);
try {
  const page = await browser.newPage({ ...afterWelcome, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.goto(`${baseURL}/#/practice`);
  await page.getByRole('link', { name: '历年期末真题' }).click();
  await page.getByRole('heading', { name: '历年期末真题' }).waitFor();
  assert.equal(await page.locator('.final-exam-list li').count(), 42);
  assert.equal(await page.locator('.final-exam-year[open]').count(), 1);
  const revealView = () => page.locator('.final-view-mode > summary').click();
  await page.getByRole('link', { name: '线性代数', exact: true }).click();
  await page.waitForFunction(() => document.querySelectorAll('.final-exam-list li').length === 18);
  await page.getByRole('link', { name: '线性代数 · 2025-2026 · 春季 · A 卷', exact: true }).click();
  await page.getByRole('link', { name: '题答合订', exact: true }).waitFor();
  for (const [index, text] of [/极大无关组/, /空间的维数为 3/].entries()) {
    const transcript = page.locator('.final-exam-transcript');
    await transcript.filter({ hasText: text }).waitFor();
    assert.doesNotMatch(await transcript.innerText(), /速成课|速通线代|互助平台|翰林苑长|780307222/);
    assert.equal(await transcript.locator('.katex-error').count(), 0);
    assert.ok(await transcript.locator('.katex').count() > 40);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    if (index === 0) await page.getByRole('link', { name: '下一页', exact: true }).first().click();
  }
  await page.getByRole('link', { name: '返回真题目录' }).click();
  await page.getByRole('link', { name: '高等数学（上）', exact: true }).click();
  await page.getByRole('link', { name: '高等数学（上）', exact: true }).and(page.locator('[aria-current="page"]')).waitFor();
  assert.equal(await page.locator('.final-exam-list li').count(), 24);
  await page.getByLabel('学年').selectOption({ label: '2024-2025' });
  await page.waitForFunction(() => document.querySelectorAll('.final-exam-list li').length === 2);
  const a = page.locator('.final-exam-list li').filter({ hasText: 'A 卷' });
  const b = page.locator('.final-exam-list li').filter({ hasText: 'B 卷' });
  assert.match(await a.innerText(), /有自编参考答案/);
  assert.match(await b.innerText(), /有参考答案/);
  await a.getByRole('link').first().click();
  await page.locator('.final-exam-transcript .katex').first().waitFor();
  assert.doesNotMatch(await page.locator('.final-exam-transcript').first().innerText(), /速成课|速通高数|合集最后新加/);
  assert.equal(await page.getByRole('link', { name: '参考答案', exact: true }).count(), 0);
  await page.getByText('文字与 LaTeX 源码', { exact: true }).click();
  assert.match(await page.locator('.final-exam-latex pre').innerText(), /\\dfrac\{1\}\{n\^3\}/);
  await revealView();
  await page.getByRole('link', { name: '本页扫描' }).click();
  await page.waitForFunction(() => document.querySelector('.final-exam-scan img')?.naturalWidth > 0);
  const image = page.locator('.final-exam-scan img');
  assert.match(await image.getAttribute('src'), /\/1\.webp$/);
  await revealView();
  const pdf = new URL(await page.getByRole('link', { name: '原 PDF', exact: true }).getAttribute('href'), page.url());
  assert.equal((await page.request.head(pdf.href)).status(), 200);
  await page.getByRole('link', { name: '下一页', exact: true }).first().click();
  await page.waitForFunction(() => document.querySelector('.final-exam-scan img')?.src.endsWith('/2.webp'));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
  await page.getByRole('link', { name: '自编参考答案', exact: true }).click();
  await page.getByText('本站自编解答，页码和题号对应原卷。').waitFor();
  assert.match(await page.locator('.final-exam-transcript').innerText(), /无穷间断点/);
  await revealView();
  assert.match(await page.getByRole('link', { name: '对应原卷 PDF' }).getAttribute('href'), /#page=2$/);
  assert.equal(await page.getByRole('link', { name: '本页扫描' }).count(), 0);
  await page.getByRole('link', { name: '试卷', exact: true }).click();
  await page.getByText('本页题面已对照原扫描校对。').waitFor();
  assert.match(await page.url(), /part=paper&page=2$/);
  await page.getByRole('link', { name:'返回真题目录' }).click();
  await page.waitForFunction(() => document.querySelectorAll('.final-exam-list li').length === 2);
  assert.equal(await page.getByLabel('学年').evaluate(select => select.selectedOptions[0].textContent), '2024-2025');

  await page.goto(`${baseURL}/#/final-exams/calculus-2003-2004`);
  await page.locator('.final-exam-transcript').first().waitFor();
  assert.ok(await page.locator('.final-exam-transcript').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  assert.match(await page.locator('.final-exam-transcript').textContent(), /（　　）/);
  assert.equal(await page.getByRole('link', { name: '试卷', exact: true }).getAttribute('aria-current'), 'page');
  await revealView();
  assert.match(await page.getByRole('link', { name: '原 PDF（含答案）', exact: true }).getAttribute('href'), /#page=1$/);
  await page.getByRole('link', { name: '参考答案', exact: true }).click();
  await page.getByRole('link', { name: '参考答案', exact: true }).and(page.locator('[aria-current="page"]')).waitFor();
  await revealView();
  assert.match(await page.getByRole('link', { name: '原 PDF', exact: true }).getAttribute('href'), /#page=3$/);

  await page.goto(baseURL + '/#/final-exams/calculus-2018-2019?part=paper&page=3');
  const figure = page.getByRole('img', { name: /函数曲线和切线示意图/ });
  await figure.waitFor();
  await figure.evaluate(img => img.decode());
  assert.ok(await figure.evaluate(img => img.naturalWidth > 0 && img.width <= img.parentElement.clientWidth));
  assert.doesNotMatch(await page.locator('.final-exam-latex pre').textContent(), /base64|pdf:|待核/);
  assert.equal(await page.locator('.final-exam-transcript .katex-error').count(), 0);

  await page.goto(baseURL + '/#/final-exams/calculus-2025-2026-a');
  await page.getByText('本页题面已对照原扫描校对。').waitFor();
  assert.match(await page.locator('.final-exam-latex pre').textContent(), /k\\int_0\^\{\\frac1k\}/);

  await page.goto(baseURL + '/#/final-exams/calculus-2024-2025-b?part=answers&page=9');
  await page.locator('.final-exam-transcript .format-note').filter({ hasText: '原答案图后未写出面积' }).waitFor();
  assert.match(await page.locator('.final-exam-paper').innerText(), /部分解答有精简/);
  await revealView();
  assert.match(await page.getByRole('link', { name: '原 PDF', exact: true }).getAttribute('href'), /#page=9$/);
  await page.getByRole('link',{name:'试卷',exact:true}).click();
  await page.getByRole('link',{name:'参考答案',exact:true}).and(page.locator('[aria-current]')).waitFor({state:'detached'});
  await page.getByRole('link',{name:'参考答案',exact:true}).click();
  await page.waitForURL(/part=answers&page=9$/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);

  await page.goto(`${baseURL}/#/final-exams/linear-2015-2016-spring`);
  await page.getByText('这份原卷包含参考答案，可能与题目同页。').waitFor();
  assert.equal(await page.getByRole('link', { name: '试卷', exact: true }).count(), 0);
  await page.goto(`${baseURL}/#/final-exams/linear-2022-2023-fall`);
  await page.getByText('本页题面已对照原扫描校对。').waitFor();
  assert.match(await page.locator('.final-exam-transcript').innerText(), /极大线性无关组/);
  assert.ok(await page.locator('.final-exam-transcript .katex').count() > 20);
  assert.equal(await page.locator('.final-exam-transcript .final-exam-formula-scan').count(), 0);
  assert.ok(await page.locator('.final-exam-formula').evaluateAll(formulas =>
    formulas.some(formula => formula.scrollWidth > formula.clientWidth + 1
      && getComputedStyle(formula).overflowX === 'auto')));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);

  const desktop = await browser.newPage({ ...afterWelcome, viewport: { width: 1280, height: 900 } });
  desktop.on('pageerror', error => errors.push(error.message));
  await desktop.goto(`${baseURL}/#/final-exams/linear-2025-2026-fall?part=solutions&page=2`);
  await desktop.getByText('本站自编解答，页码和题号对应原卷。').waitFor();
  const solution = desktop.locator('.final-exam-transcript');
  assert.match(await solution.innerText(), /所有公共解为/);
  assert.ok(await solution.locator('.katex').count() > 20);
  assert.equal(await solution.locator('.katex-error').count(), 0);
  assert.equal(await desktop.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
  assert.deepEqual(errors, []);
  console.log('Final exam bank: directory, filters, authored solutions, OCR and LaTeX, original scans and mixed papers verified.');
} finally {
  await browser.close();
}
