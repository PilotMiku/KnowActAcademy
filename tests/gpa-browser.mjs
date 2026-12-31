import assert from 'node:assert/strict';
import { afterWelcome, chromium, browserOptions, baseURL } from './browser-helpers.mjs';

const browser = await chromium.launch(browserOptions);
try {
  const page = await browser.newPage({ ...afterWelcome, viewport: { width: 375, height: 810 } });
  page.setDefaultTimeout(8000);
  await page.goto(baseURL + '/#/account');
  await page.locator('main a[href="#/gpa"]').click();
  const grade = page.locator('[data-field=grade]');
  const credit = page.locator('[data-field=credit]');
  const gpa = page.locator('.gpa-summary strong').first();
  await credit.fill('2.5');
  await grade.fill('95');
  assert.equal(await gpa.textContent(), '4.5000');
  await page.locator('[data-add]').click();
  await credit.last().fill('1');
  await page.locator('[data-field=scale]').last().selectOption({ label:'两级制' });
  await grade.last().selectOption({ label:'合格' });
  assert.equal(await gpa.textContent(), '4.0714');
  await page.reload();
  assert.equal(await gpa.textContent(), '4.0714');
  assert.equal(await page.locator('[data-edit]:visible').count(), 2);
  await page.locator('[data-edit]').first().click();
  await grade.first().fill('105');
  assert.match(await page.locator('.gpa-row small').first().innerText(), /未计入.*0–100/);
  await grade.first().fill('95');
  await page.locator('[data-done]').first().click();
  for (let i = 3; i <= 5; i++) {
    await page.locator('[data-add]').click();
    await credit.last().fill('1');
    await grade.last().fill('90');
  }
  assert.equal(await page.locator('[data-edit]:visible').count(), 4);
  const summary = await page.locator('.gpa-summary').boundingBox();
  const current = await grade.last().boundingBox();
  assert.ok(summary.y > 0 && summary.y + summary.height < current.y && current.y < 810);
  for (const width of [320, 390, 851, 1280]) {
    await page.setViewportSize({ width, height: 810 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), String(width));
  }
  assert.ok(await page.locator('.gpa-columns').isVisible());
  for (let i = 0; i < 4; i++) await page.locator('[data-remove]').last().click();
  assert.equal(await gpa.textContent(), '4.5000');
  page.once('dialog', d => d.accept());
  await page.locator('[data-clear]').click();
  assert.equal(await gpa.textContent(), '—');
} finally {
  await browser.close();
}
