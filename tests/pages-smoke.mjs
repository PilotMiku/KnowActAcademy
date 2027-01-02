import { chromium, browserOptions, baseURL } from './browser-helpers.mjs';
import assert from 'node:assert/strict';
const browser = await chromium.launch(browserOptions);
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(baseURL + '/');
  const manifestURL = await page.locator('link[rel=manifest]').evaluate(link => link.href);
  const manifest = await (await page.request.get(manifestURL)).json();
  assert.equal(new URL(manifest.start_url, manifestURL).href, baseURL + '/');
  await page.getByRole('heading', { name: '行是知之始 知是行之成' }).waitFor();
  await page.getByRole('link', { name: '开始学习', exact: true }).click();
  await page.locator('.local-hero').waitFor();
  assert.match(await page.title(), /知行学习/);
  await page.goto(baseURL + '/#/practice?subject=calculus&chapter=s-6b82188494c1');
  await page.getByRole('button', { name: /顺序练习/ }).click();
  await page.waitForFunction(() => document.querySelectorAll('.question-title .katex').length >= 2 ||
    [...document.querySelectorAll('.original-pdf-image')].length === 5 && [...document.querySelectorAll('.original-pdf-image')].every(image => image.complete && image.naturalWidth > 0));
  assert.deepEqual(errors, []);
  console.log('Root deployment smoke passed.');
} finally { await browser.close(); }
