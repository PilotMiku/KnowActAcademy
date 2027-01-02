import { chromium, browserOptions, baseURL, afterWelcome } from './browser-helpers.mjs';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const { questions } = JSON.parse(await readFile('习概题库/习概题库_原始数据.json', 'utf8'));
const browser = await chromium.launch(browserOptions);
try {
  for (const [width, type] of [[1440, 'single'], [390, 'multiple']]) {
    const page = await browser.newPage({ ...afterWelcome, reducedMotion: "reduce", viewport: { width, height: 900 } });
    page.on('pageerror', err => { throw err; });
    await page.goto(baseURL + '/#/');
    await page.locator('.course-tab[href*="xigai"]').click();
    await page.locator('.course-tab.active[href*="xigai"]').waitFor();
    await page.locator('.course-tabs').screenshot({ path: 'artifacts/xigai-tabs-' + width + '.png' });
    const homeIcons = await page.locator('.chapter-glyph .xigai-icon path').evaluateAll(paths => paths.map(p => p.getAttribute('d')));
    assert.equal(homeIcons.length, 3);
    assert.deepEqual(await page.locator('.chapter-title > span').allTextContents(), ['INTRODUCTION', 'CHAPTER 01', 'CHAPTER 02']);
    await page.locator('.chapter-grid').screenshot({ path: 'artifacts/xigai-home-' + width + '.png' });
    await page.locator('.dashboard-chapters a').click();
    await page.locator('.subject-chapters').waitFor();
    assert.equal(await page.locator('.chapter-card').count(), 18);
    const icons = await page.locator('[data-directory-key] .xigai-icon path').evaluateAll(paths => paths.map(p => p.getAttribute('d')));
    assert.equal(new Set(icons).size, 18);
    assert.deepEqual(icons.slice(0, 3), homeIcons);
    await page.locator('.directory-index').screenshot({ path: 'artifacts/xigai-list-' + width + '.png' });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.goto(baseURL + '/#/practice?subject=xigai&chapter=xigai-0&type=' + type);
    await page.getByRole('link', { name: '习概资料', exact:true }).waitFor();
    assert.equal(await page.locator('.practice-knowledge-link').getAttribute('href'), '#/knowledge?group=xigai');
    const steps = await page.locator('.practice-step-no').evaluateAll(nodes => nodes.map(e => e.getBoundingClientRect().toJSON()));
    assert.equal(steps.length, 2);
    assert.equal(width > 900 ? steps[0].top : steps[0].left, width > 900 ? steps[1].top : steps[1].left);
    await page.getByRole('button', { name: '顺序练习' }).click();
    await page.locator('.option').first().waitFor();
    const row = questions.find(q => q.type === (type === 'multiple' ? 'multi' : 'single'));
    assert.equal(await page.locator('.question-main').getAttribute('data-question-id'), 'xigai-' + row.id);
    for (const key of row.answer) await page.locator('.option').filter({ has: page.getByText(key, {exact:true}) }).click();
    const submit = page.locator('[data-action="submit-answer"]');
    if (await submit.isVisible()) await submit.click();
    await page.locator('.result-box.correct .analysis').waitFor();
    assert.ok((await page.locator('.analysis').innerText()).includes(row.analysis.slice(0, 12)));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: 'artifacts/xigai-answer-' + width + '.png' });
    await page.close();
  }
  console.log('习概章节、单选、多选和解析检查通过');
} finally {
  await browser.close();
}
