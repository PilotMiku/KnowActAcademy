import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { afterWelcome, chromium, browserOptions, baseURL } from './browser-helpers.mjs';

const browser = await chromium.launch(browserOptions), errors = [], report = {};

async function checkStudyEntry(viewport) {
  const page = await browser.newPage({viewport, hasTouch:viewport.width < 600, reducedMotion:'no-preference'});
  page.on('pageerror', error => errors.push(error.message));
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/practice-setup.mjs', async route => { await gate; await route.continue(); });
  try {
    await page.goto(baseURL + '/#/?subject=linear');
    await page.locator('.welcome-enter').click();
    const start = page.locator('.start-today .drop-action');
    await start.waitFor();
    assert.equal(await start.innerText(), '开始学习');
    await page.evaluate(() => {
      window.entryFrames = [];
      document.addEventListener('animationstart', event => {
        if (event.target.closest('.start-today')) entryFrames.push([event.animationName, location.hash]);
      });
      new MutationObserver(records => {
        for (const record of records) for (const node of record.addedNodes)
          if (node.matches?.('.route-loading,.boot') || node.querySelector?.('.route-loading,.boot'))
            entryFrames.push(['placeholder', location.hash]);
      }).observe(document.querySelector('#app'), { childList:true, subtree:true });
    });
    const request = page.waitForRequest('**/practice-setup.mjs');
    if (viewport.width < 600) await start.tap();
    else await start.press('Enter');
    await request;
    await page.waitForFunction(() => entryFrames.some(([name]) => name === 'entry-merge'));
    assert.equal(await start.innerText(), '正在准备');
    assert.equal(new URL(page.url()).hash, '#/?subject=linear');
    release();
    await page.locator('.practice-start').waitFor();
    assert.equal(new URL(page.url()).hash, '#/practice?subject=linear');
    assert.equal(await page.locator('#subject-filter').inputValue(), 'linear');
    const frames = await page.evaluate(() => entryFrames);
    assert.ok(frames.some(([name, hash]) => name === 'draw-tick' && hash === '#/?subject=linear'));
    assert.ok(!frames.some(([name]) => name === 'placeholder'));
  } finally {
    release();
    await page.close();
  }
}

async function checkFirstVisit() {
  const fresh = await browser.newPage({viewport:{width:320,height:568}, reducedMotion:'reduce'});
  fresh.on('pageerror', error => errors.push(error.message));
  await fresh.goto(baseURL + '/#/');
  await fresh.locator('.welcome-enter').click();
  const tutorial = fresh.locator('main .tutorial');
  const tryOne = tutorial.getByRole('button', {name:'试答一题'});
  await tryOne.waitFor();
  const start = await tryOne.boundingBox();
  assert.ok(start.y + start.height <= (await fresh.locator('.local-tabs').boundingBox()).y);
  const linear = fresh.locator('.course-tab[href="#/?subject=linear"]');
  const dailyLink = fresh.locator('.start-today .drop-action');
  assert.equal(await dailyLink.getAttribute('href'), '#/practice');
  await linear.click();
  await fresh.waitForSelector('[data-guide-practice][href*="subject=linear"]', { state:'attached' });
  assert.equal(await dailyLink.getAttribute('href'), '#/practice?subject=linear');
  await fresh.evaluate(() => scrollTo({top:0, behavior:'instant'}));
  // The expanded lesson can scroll into view below the goal on short phones.
  const dailyTop = async () => fresh.locator('.daily-tasks').evaluate(el=>el.getBoundingClientRect().top+scrollY);
  const top = await dailyTop();
  await tryOne.click();
  const check = tutorial.getByRole('button', {name:'确认答案'});
  assert.ok(await check.isDisabled());
  await tutorial.getByRole('radio').first().check();
  await check.click();
  assert.match(await tutorial.locator('.tutorial-result').innerText(), /正确答案是 B/);
  assert.equal(await dailyTop(), top);
  await tutorial.getByRole('button', {name:'上一步'}).click();
  await tutorial.getByRole('radio').first().press('ArrowRight');
  await check.press('Enter');
  assert.match(await tutorial.locator('.tutorial-result').innerText(), /答对了/);
  await tutorial.getByRole('button', {name:'完成教程'}).click();
  await tutorial.waitFor({state:'hidden'});
  const progress = await fresh.evaluate(async () => {
    const saved = await (await import('./storage.mjs')).readSavedState();
    return [saved.attempts.length, Object.keys(saved.mistakes).length, !!saved.practice];
  });
  assert.deepEqual(progress, [0,0,false], 'sample answers must stay out of real practice');
  await fresh.reload();
  await fresh.locator('.daily-tasks').waitFor();
  assert.equal(await tutorial.count(),0);
  await fresh.locator('.dashboard-links [data-action="open-guide"]').click();
  await fresh.locator('#dialog [data-action="tutorial-try"]').click();
  await fresh.keyboard.press('Escape');
  await fresh.locator('#dialog').waitFor({state:'hidden'});
  await dailyLink.click();
  await fresh.waitForSelector('#subject-filter', {state:'attached'});
  assert.equal(await fresh.locator('#subject-filter').inputValue(), 'linear');
  await fresh.close();

  const skip = await browser.newPage({reducedMotion:'reduce'});
  skip.on('pageerror', error => errors.push(error.message));
  await skip.goto(baseURL + '/#/');
  await skip.locator('.welcome-enter').click();
  await skip.getByRole('button',{name:'跳过',exact:true}).click();
  await skip.locator('.tutorial').waitFor({state:'hidden'});
  await skip.reload();
  await skip.locator('.daily-tasks').waitFor();
  assert.equal(await skip.locator('.tutorial').count(),0);
  await skip.close();
}

try {
  await checkStudyEntry({width:1280,height:840});
  await checkStudyEntry({width:390,height:844});
  await checkFirstVisit();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(baseURL + '/');
  await page.locator('.welcome-enter').click();
  await page.locator('.learning-guide').waitFor();
  assert.equal(await page.locator('.guide-options a').count(), 3);
  const intro = page.getByRole('region', { name:'新手教程' });
  await intro.getByRole('button', { name:'跳过' }).waitFor();
  // The tutorial is inline. Even first-time users can change tabs immediately.
  // Hold math and practice loading while switching through three destinations.
  // Reading data should start immediately, even with the math script blocked.
  const tabs = page.locator('.local-tabs');
  const currentTabs = await tabs.elementHandle();
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const hold = async route => { await gate; await route.continue(); };
  await page.route('**/katex.min.js', hold, {times:1});
  await page.route('**/study-aids.mjs', hold, {times:1});
  const reading = Promise.all([page.waitForRequest('**/katex.min.js'), page.waitForResponse('**/data/knowledge.json')]);
  const loaded = Promise.all([page.waitForResponse('**/study-aids.mjs'), page.waitForResponse('**/auto-render.min.js')]);
  try {
    await tabs.locator('a[href="#/knowledge"]').click();
    await reading;
    assert.equal(await page.locator('.local-nav [aria-current=page]').getAttribute('href'),'#/knowledge');
    const requested = page.waitForRequest('**/study-aids.mjs');
    await tabs.locator('a[href="#/practice"]').click();
    await requested;
    await page.locator('.local-main[aria-busy=true] .route-loading').waitFor();
    assert.equal(await tabs.locator('[aria-current=page]').getAttribute('href'),'#/practice');
    assert.match(await page.title(),/题库练习/);
    assert.equal(await page.locator('.practice-start,.learning-guide,.boot').count(),0);
    await tabs.locator('a[href="#/account"]').click();
    await page.locator('.account-groups').waitFor();
  } finally { release(); }
  await loaded;
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assert.equal(await tabs.locator('a.active').getAttribute('href'),'#/account');
  assert.equal(await page.locator('.account-groups').count(),1);
  assert.equal(await currentTabs.evaluate(node=>node.isConnected),true);
  await currentTabs.dispose();
  await tabs.locator('a[href="#/"]').click();
  await page.locator('.learning-guide').waitFor();
  assert.equal(await intro.count(), 0, 'the tutorial does not follow readers around');
  const overviewSettings = page.locator('.local-header [data-action="display-settings"]');
  await overviewSettings.click();
  await page.locator('#display-fullscreen').selectOption('layout');
  await page.getByRole('dialog').getByRole('button', { name:'进入全屏', exact:true }).click();
  await page.locator('html[data-study-fullscreen="layout"]').waitFor();
  await page.locator('.local-header .study-fullscreen-toggle').waitFor();
  await page.locator('.local-tabs').waitFor({ state:'hidden' });
  await overviewSettings.click();
  await page.locator('#display-fullscreen').selectOption('auto');
  await page.getByRole('dialog').getByRole('button', { name:'退出全屏', exact:true }).click();
  await page.locator('html[data-study-fullscreen]').waitFor({ state:'detached' });
  await page.locator('.local-tabs').waitFor();
  await page.screenshot({ path: 'artifacts/learning-guide-mobile.png', animations: 'disabled' });
  await page.locator('[data-action="dismiss-guide"]').click();
  assert.equal(await page.locator('.learning-guide').count(), 0);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator('.local-hero').waitFor();
  await page.screenshot({ path: 'artifacts/dashboard-overview-desktop.png', animations: 'disabled' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseURL + '/');
  await page.locator('.local-hero').waitFor();
  assert.equal(await page.locator('.welcome-shell').count(), 0);
  await page.locator('.dashboard-links [data-action="open-guide"]').click();
  await page.locator('#dialog .guide-options a[href="#/prepare"]').click();
  await page.locator('.preparation-setup').waitFor();
  const launch = await page.locator('[data-action="begin-preparation"]').boundingBox();
  assert.ok(launch.y + launch.height <= 844, JSON.stringify(launch));
  assert.equal(await page.locator('#preparation-trends').count(), 0);
  report.onboarding = true;
  report.preparationStartTop = launch.y;
  await page.locator('[data-action="prepare-select-none"]').click();
  assert.equal(await page.locator('[data-action="begin-preparation"]').isDisabled(), true);
  const root = page.locator('.preparation-scope-group').first();
  const parent = root.locator('.preparation-root input');
  await root.locator('details > summary').click();
  const child = root.locator('.preparation-subchapter input').first();
  const childId = await child.inputValue();
  await child.check();
  assert.equal(await parent.evaluate(el => el.indeterminate), true);
  assert.match(await root.locator('.scope-selection').innerText(), /部分已选/);
  await page.reload();
  await page.locator('.preparation-scope-group').first().waitFor();
  assert.equal(await parent.evaluate(el => el.indeterminate), true);
  await parent.check();
  assert.equal(await child.isChecked(), true);
  assert.equal(await child.isDisabled(), true);
  await parent.uncheck();
  assert.equal(await child.isChecked(), false);
  assert.equal(await child.isEnabled(), true);
  await child.check();
  assert.deepEqual(await page.evaluate(() => new URLSearchParams(location.hash.split('?')[1]).getAll('chapter')), [childId]);
  await page.locator('#prepare-subject').selectOption('linear');
  assert.equal(await page.locator('.preparation-root input:checked').count(), 7);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.screenshot({ path: 'artifacts/preparation-scope-mobile.png', animations: 'disabled' });
  report.hierarchicalScopes = true;

  await page.locator('.local-header-actions [data-action="display-settings"]').click();
  await page.locator('#display-motion').selectOption('reduced');
  await page.locator('#dialog [data-action="close-dialog"]').first().click();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(baseURL + '/#/welcome');
  await page.locator('.welcome-shell').waitFor();
  assert.equal(await page.locator('html').getAttribute('data-motion'), 'reduced');
  assert.equal(await page.locator('.welcome-sky').evaluate(el => el.getAnimations({ subtree: true }).length), 0);
  await page.goto(baseURL + '/#/library');
  await page.locator('.local-header-actions [data-action="display-settings"]').click();
  await page.locator('#display-motion').selectOption('system');
  await page.locator('#dialog [data-action="close-dialog"]').first().click();
  await page.goto(baseURL + '/#/welcome');
  await page.locator('.welcome-shell').waitFor();
  assert.ok(await page.locator('.welcome-sky').evaluate(el => el.getAnimations({ subtree: true }).length > 0));
  // Hide the tab with a live pointer transition as well as keyframe animations.
  await page.mouse.move(350, 160);
  await page.waitForFunction(() => document.querySelector('.welcome-sky').style.getPropertyValue('--sky-x'));
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const active = await page.locator('.welcome-sky').evaluate(el => el.getAnimations({ subtree: true })
    .filter(a => a.playState !== 'paused').map(a => a.animationName ?? a.transitionProperty));
  assert.deepEqual(active, [], 'hidden sky must have no running animations or transitions');
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  report.motion = true;

  await page.goto(baseURL + '/#/practice?subject=calculus&chapter=s-6b82188494c1');
  await page.locator('[data-action="practice-one"]').first().click();
  await page.locator('.question-main').waitFor();
  const actions = await page.locator('.question-actions').boundingBox();
  assert.ok(actions.y >= 0 && actions.y + actions.height <= 845, JSON.stringify(actions));
  assert.equal(await page.locator('.question-actions').evaluate(el => getComputedStyle(el).position), 'fixed');
  await page.locator('[data-action="answer-option"][data-value="B"]').click();
  const fullscreen = page.getByRole('button', { name: '全屏', exact: true });
  const exitFullscreen = page.getByRole('button', { name: '退出全屏', exact: true });
  const originalQuestion = await page.locator('.question-main').elementHandle();
  await fullscreen.click();
  await exitFullscreen.waitFor();
  assert.equal(await page.evaluate(() => document.fullscreenElement === document.documentElement), true);
  await page.evaluate(() => document.exitFullscreen());
  await fullscreen.waitFor();
  assert.equal(await page.locator('html').getAttribute('data-study-fullscreen'), null);

  await page.evaluate(() => Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: false }));
  await page.setViewportSize({ width: 320, height: 568 });
  await fullscreen.click();
  await exitFullscreen.waitFor();
  assert.equal(await page.locator('html').getAttribute('data-study-fullscreen'), 'layout');
  assert.equal(await page.locator('.practice-session-heading').isHidden(), true);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await exitFullscreen.click();
  await fullscreen.waitFor();
  assert.equal(await page.locator('.practice-session-heading').isVisible(), true);
  await fullscreen.click();
  await exitFullscreen.waitFor();
  await page.keyboard.press('Escape');
  await fullscreen.waitFor();
  await page.evaluate(() => { delete document.fullscreenEnabled; });
  await page.evaluate(() => { document.documentElement.requestFullscreen = () => new Promise(() => {}); });
  await fullscreen.click();
  await exitFullscreen.waitFor();
  assert.equal(await page.locator('html').getAttribute('data-study-fullscreen'), 'layout');
  await page.locator('.local-header [data-action="display-settings"]').click();
  await page.locator('#display-fullscreen').selectOption('layout');
  await page.getByRole('dialog').getByRole('button', { name:'退出全屏', exact:true }).click();
  await fullscreen.waitFor();
  await page.locator('.local-header .local-menu').click();
  await page.locator('.local-header [data-action="display-settings"]').click();
  await page.getByRole('dialog').getByRole('button', { name:'进入全屏', exact:true }).click();
  await exitFullscreen.waitFor();
  await exitFullscreen.click();
  await fullscreen.waitFor();
  await page.evaluate(() => { delete document.documentElement.requestFullscreen; });
  assert.ok(await originalQuestion.evaluate(el => el === document.querySelector('.question-main')));
  assert.equal(await page.locator('.option[data-value="B"]').getAttribute('aria-pressed'), 'true');
  await page.setViewportSize({ width: 390, height: 844 });
  report.studyFullscreen = true;

  await page.locator('[data-action="submit-answer"]').focus();
  await page.keyboard.press('Enter');
  await page.locator('.result-label').filter({ hasText: '本次答对了' }).waitFor();
  await page.waitForFunction(() => document.querySelector('#answer-announcement').textContent.includes('本次答对了'));
  assert.equal(await page.locator('[data-action="next-question"]').evaluate(el => document.activeElement === el), true);
  assert.match(await page.locator('[data-save-message]').innerText(), /已保存/);
  await page.waitForFunction(() => {
    const r = document.querySelector('.result-box').getBoundingClientRect();
    return r.y < innerHeight - 100 && r.bottom > 75;
  });
  const result = await page.locator('.result-box').boundingBox();
  assert.ok(result.y < 844 && result.y + result.height > 0, JSON.stringify(result));
  await page.screenshot({ path: 'artifacts/answer-feedback-mobile.png', animations: 'disabled' });
  await page.goto(baseURL + '/');
  await page.locator('.question-main').waitFor();
  assert.match(await page.evaluate(() => location.hash), /practice\?session=1/);
  report.fixedActionsAndResume = true;
  report.accessibleFeedbackAndSaveStatus = true;

  await page.locator('.question-notes > summary').click();
  await page.locator('[data-question-note]').focus();
  await page.evaluate(() => {
    Object.defineProperty(visualViewport, 'height', { configurable: true, value: 400 });
    visualViewport.dispatchEvent(new Event('resize'));
  });
  const keyboardActions = await page.locator('.question-actions').boundingBox();
  assert.ok(keyboardActions.y + keyboardActions.height <= 401, JSON.stringify(keyboardActions));
  await page.evaluate(() => { delete visualViewport.height; visualViewport.dispatchEvent(new Event('resize')); document.activeElement.blur(); });
  report.keyboardAvoidance = true;
  await page.evaluate(() => {
    const clone = structuredClone;
    globalThis.structuredClone = (...args) => {
      globalThis.structuredClone = clone;
      throw new DOMException('临时保存失败', 'DataCloneError');
    };
  });
  await page.locator('[data-action="toggle-theme"]').click();
  await page.locator('[data-save-message]').filter({ hasText: '保存失败' }).waitFor();
  await page.locator('[data-action="retry-save"]').click();
  await page.locator('[data-save-message]').filter({ hasText: '已保存' }).waitFor();
  assert.equal(await page.locator('[data-action="retry-save"]').isHidden(), true);
  assert.equal((await page.evaluate(async () => (await import('./storage.mjs')).readSavedState())).attempts.length, 1);
  report.saveRetryPreservesProgress = true;

  await page.goto(baseURL + '/#/practice?subject=linear&chapter=linear-chapter-1&view=questions');
  const rows = page.locator('.practice-question-list article');
  for (const count of [3, 6, 9]) {
    await rows.nth(count - 1).evaluate(row => row.scrollIntoView({block:'end',behavior:'instant'}));
    await rows.nth(count).waitFor();
  }
  const practiceButton = page.locator('[data-action="practice-one"]').nth(10);
  await practiceButton.scrollIntoViewIfNeeded();
  const questionId = await practiceButton.getAttribute('data-id');
  // Playwright may scroll again while waiting for an entrance animation before
  // clicking. Match the app's departure point, after that actionability scroll.
  await page.evaluate(() => {
    window.addEventListener('click', event => {
      const button = event.target.closest('[data-action="practice-one"]');
      window.practiceListDeparture = button ? { hash:location.hash, y:scrollY, questionId:button.dataset.id,
        top:button.closest('.collection-item').getBoundingClientRect().top } : null;
    }, { capture:true, once:true });
  });
  await practiceButton.click();
  const departure = await page.evaluate(() => window.practiceListDeparture);
  assert.equal(departure?.questionId, questionId);
  await page.locator('.question-main').waitFor();
  await page.locator('[data-action="exit-practice"]').click();
  await page.locator('.practice-start').waitFor();
  try {
    // Deferred formulas above the target can change the document height.
    // Match the question's position on screen, including after typesetting.
    await page.waitForFunction(({questionId, top}) => {
      const row = document.querySelector(`[data-action="practice-one"][data-id="${CSS.escape(questionId)}"]`)?.closest('.collection-item');
      return row && Math.abs(row.getBoundingClientRect().top - top) < 4 &&
        !document.querySelector('.local-main').style.overflowAnchor;
    }, departure);
    await page.evaluate(async () => {
      await Promise.allSettled([document.fonts.ready, ...document.querySelector('.local-main').getAnimations({subtree:true})
        .filter(animation => animation.effect?.getComputedTiming().iterations !== Infinity).map(animation => animation.finished)]);
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    assert.equal(await practiceButton.getAttribute('data-id'), departure.questionId);
    const restoredTop = await practiceButton.evaluate(el => el.closest('.collection-item').getBoundingClientRect().top);
    assert.ok(Math.abs(restoredTop - departure.top) < 4, 'the question stays at the departure point after layout settles');
  }
  catch(error) {
    console.log('Return scroll diagnostics:',JSON.stringify(await page.evaluate(departure=>({departure,current:scrollY,max:document.documentElement.scrollHeight-innerHeight,hash:location.hash,fonts:document.fonts.status,animations:document.querySelector('.local-main').getAnimations({subtree:true}).map(a=>({state:a.playState,timing:a.effect.getComputedTiming()}))}),departure)));
    await page.screenshot({path:'artifacts/return-scroll-failure.png',fullPage:true});
    throw error;
  }
  assert.equal(await page.locator('#subject-filter').inputValue(), 'linear');
  assert.equal(await page.locator('#chapter-filter').inputValue(), 'linear-chapter-1');
  assert.equal(await page.evaluate(() => location.hash), departure.hash);
  report.returnScroll = { departure:departure.y, restored:await page.evaluate(() => scrollY) };
  report.returnContext = true;
  for (const viewport of [{ width: 320, height: 568 }, { width: 1440, height: 1000 }]) {
    await page.setViewportSize(viewport);
    await page.goto(baseURL + '/#/prepare');
    await page.locator('.preparation-setup').waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.local-header-actions [data-action="display-settings"]').click();
  await page.locator('#display-theme').selectOption('dark');
  await page.locator('#dialog [data-action="close-dialog"]').first().click();
  await page.screenshot({ path: 'artifacts/preparation-scope-mobile-dark.png', animations: 'disabled' });
  const touchPage = await browser.newPage({ ...afterWelcome, viewport:{width:390,height:844}, isMobile:true, hasTouch:true, reducedMotion:'reduce' });
  await touchPage.addInitScript(() => {
    window.nativeFullscreenCalls = 0;
    Element.prototype.requestFullscreen = () => {
      window.nativeFullscreenCalls++;
      return new Promise(() => {});
    };
    Object.defineProperty(document, 'fullscreenEnabled', { configurable:true, value:true });
  });
  const touchErrors = [];
  touchPage.on('pageerror', error => touchErrors.push(error.message));
  await touchPage.goto(baseURL + '/#/practice?subject=calculus&chapter=s-6b82188494c1');
  await touchPage.locator('[data-action="start-practice"][data-mode="sequential"]').tap();
  const touchEnter = touchPage.getByRole('button', { name:'全屏', exact:true });
  const touchExit = touchPage.getByRole('button', { name:'退出全屏', exact:true });
  const readingTop = () => touchPage.locator('.question-main').evaluate(el => el.getBoundingClientRect().top);
  const tapToolbar = async button => {
    await button.waitFor();
    const { x,y,width,height } = await button.boundingBox();
    await touchPage.touchscreen.tap(x + width / 2,y + height / 2);
  };
  await touchEnter.waitFor();
  await touchPage.evaluate(() => scrollTo({top:230,behavior:'instant'}));
  const readingPosition = await readingTop();
  await tapToolbar(touchEnter);
  await touchExit.waitFor();
  assert.equal(await touchPage.locator('html').getAttribute('data-study-fullscreen'), 'layout');
  assert.equal(await touchPage.evaluate(() => window.nativeFullscreenCalls), 0);
  assert.ok(Math.abs(await readingTop() - readingPosition) <= 2);
  await tapToolbar(touchExit);
  await touchEnter.waitFor();
  assert.ok(Math.abs(await readingTop() - readingPosition) <= 2);
  await tapToolbar(touchEnter);
  await touchExit.waitFor();
  await touchPage.setViewportSize({width:844,height:390});
  await touchExit.tap();
  assert.equal(await touchPage.locator('html').getAttribute('data-study-fullscreen'), null);
  assert.deepEqual(touchErrors, []);
  await touchPage.close();
  assert.deepEqual(errors, []);
  report.originalBankQuestions = JSON.parse(await readFile('dist/data/bank.json', 'utf8')).questions.length;
  await writeFile('artifacts/learning-experience-report.json', JSON.stringify(report, null, 2));
  console.log('Learning experience passed:', JSON.stringify(report));
} finally { await browser.close(); }
