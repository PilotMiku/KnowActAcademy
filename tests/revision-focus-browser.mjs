import assert from 'node:assert/strict';
import { afterWelcome, chromium, browserOptions, baseURL } from './browser-helpers.mjs';

const browser = await chromium.launch(browserOptions);
try {
  const page = await browser.newPage({ ...afterWelcome, viewport:{width:1360,height:900}, reducedMotion:'reduce' });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(baseURL + '/#/calendar');
  await page.locator('[data-action="revision-week"]').click();
  await page.locator('#revision-plan-form [type=submit]').click();
  await page.locator('.revision-focus').waitFor();
  assert.equal(await page.locator('.revision-day').count(),7);
  const repeat = await page.evaluate(async () => {
    const storage = await import('./storage.mjs'), { recordAttempt } = await import('./core.mjs');
    const { bank, state } = await storage.readSavedData();
    const qs = ['s-f3c2285366b2-q0001','s-f3c2285366b2-q0004','s-73cc3a94d49a-q0001']
      .map(id => bank.questions.find(q => q.id === id));
    for (const days of [3,2]) for (const q of qs) {
      const correct = q !== qs[2], date = new Date();
      date.setDate(date.getDate()-days);
      recordAttempt(state,q,correct ? q.answer : 'B',correct,{at:date.getTime(), durationMs:120000});
    }
    await storage.saveStorage(bank,state);
    return qs[2].id;
  });
  await page.reload();
  await page.locator('.revision-focus').waitFor();
  assert.match(await page.locator('.revision-focus li').first().innerText(),/反复错题/);
  await page.locator('.focus-evidence summary').last().click();
  assert.match(await page.locator('.focus-evidence').innerText(),/重要极限/);
  await page.locator('.focus-evidence summary').first().click();
  await page.screenshot({path:'artifacts/revision-focus.png'});
  await page.locator('.focus-preview').click();
  await page.locator('.question-preview-content').waitFor();
  await page.keyboard.press('Escape');
  await page.setViewportSize({width:360,height:800});
  await page.locator('[data-action="toggle-theme"]').first().click();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:'artifacts/revision-focus-mobile.png'});
  await page.goto(baseURL+'/#/prepare');
  await page.locator('.revision-summary').waitFor();
  assert.match(await page.locator('.revision-summary').innerText(),/反复错题/);
  await page.goto(baseURL+'/#/');
  await page.locator('.daily-tasks').waitFor();
  assert.match(await page.locator('.daily-tasks').innerText(),/反复错题/);
  await page.goto(baseURL+'/#/calendar');
  await page.locator('[data-action=revision-sprint]').click();
  await page.locator('.question-main').waitFor();
  const {questionIds} = await page.evaluate(async () => (await (await import('./storage.mjs')).readSavedState()).practice);
  assert.equal(questionIds[0],repeat);
  assert.equal(questionIds.length,5);
  await page.goto(baseURL+'/#/calendar');
  await page.locator('[data-action=revision-section]').first().click();
  await page.locator('.question-main').waitFor();
  const section = await page.evaluate(async () => (await (await import('./storage.mjs')).readSavedState()).practice);
  assert.equal(section.questionIds[0],repeat);
  assert.ok(section.questionIds.length > 1);
  const inScope = await page.evaluate(async () => {
    const { bank, state } = await (await import('./storage.mjs')).readSavedData();
    return state.practice.questionIds.every(id => bank.questions.find(q=>q.id===id).chapterId === 's-73cc3a94d49a');
  });
  assert.ok(inScope);
  assert.deepEqual(errors,[]);
  console.log('Seven-day revision flow passed.');
} finally { await browser.close(); }
