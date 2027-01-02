import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { webkit } from 'playwright';
import { afterWelcome, chromium, browserOptions, baseURL, revealQuestionTools, assertMobileStemPosition } from './browser-helpers.mjs';

// page.evaluate (including frame waits) and browser shutdown do not inherit
// Playwright's action timeout. Bound each stage from Node, outside WebKit.
let watchdog;
function checkpoint(stage) {
  clearTimeout(watchdog);
  console.log('[mobile]', stage);
  watchdog = setTimeout(() => {
    console.error('Mobile navigation stalled for 120s:', stage);
    process.exit(1);
  }, 120000);
  watchdog.unref();
}

const practiceSwipeTarget = '.practice-question .question-top .pill';

async function ready(page, index) {
  await page.waitForFunction(index => {
    const question = document.querySelector('.question-main');
    return question && document.querySelector('.index-btn.current')?.dataset.index === String(index) &&
      [...question.querySelectorAll('img')].every(image => !image.dataset.figureLoading && image.complete && image.naturalWidth > 0);
  }, index);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
// WebKit can expose the new innerHeight and a clamped scrollY before the
// native resize event runs. Wait for delivery and the two layout retry frames
// independently of the scroll position being asserted.
async function resizeViewport(page, width, height) {
  await page.evaluate(height => {
    window.mobileResizeComplete = false;
    function resized(event) {
      if (!event.isTrusted || innerHeight !== height) return;
      window.removeEventListener('resize', resized);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        window.mobileResizeComplete = true;
      }));
    }
    window.addEventListener('resize', resized);
  }, height);
  await page.setViewportSize({width,height});
  await page.waitForFunction(() => window.mobileResizeComplete);
}

async function swipe(page, name, selector, dx, dy = 0, {cancel = false, edge = false, multi = false, slow = false} = {}) {
  const target = page.locator(selector).first();
  await target.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
  const box = await target.boundingBox(), width = page.viewportSize().width;
  const startX = dx < 0 ? width - 70 : 70;
  const x = edge ? 20 : Math.max(box.x + 2, Math.min(startX, box.x + box.width - 2));
  const y = box.y + box.height / 2;
  const before = await page.evaluate(() => scrollY);
  if (name === 'chromium') {
    const client = await page.context().newCDPSession(page);
    const points = (x, y) => multi ? [{x,y,id:1},{x:x - 50,y:y + 10,id:2}] : [{x,y,id:1}];
    await client.send('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:points(x,y)});
    for (let step = 1; step <= 8; step++) {
      await client.send('Input.dispatchTouchEvent', {type:'touchMove',touchPoints:points(x + dx * step / 8,y + dy * step / 8)});
      await page.waitForTimeout(slow ? 130 : 20);
    }
    await client.send('Input.dispatchTouchEvent', {type:cancel ? 'touchCancel' : 'touchEnd',touchPoints:[]});
    await client.detach();
  } else {
    // Playwright exposes native WebKit taps but no drag API; also exercise its
    // DOM touch handlers. Chromium above covers trusted native swipe/pan events.
    await target.evaluate((el, {x,y,dx,dy,cancel,multi}) => {
      const send = (type, point, ended = false) => {
        const event = new Event(type, {bubbles:true,cancelable:true});
        const points = multi ? [point,{...point,identifier:2,clientX:point.clientX - 50,clientY:point.clientY + 10}] : [point];
        Object.defineProperties(event, {touches:{value:ended ? [] : points},changedTouches:{value:points}});
        el.dispatchEvent(event);
      };
      send('touchstart',{identifier:1,clientX:x,clientY:y});
      for (let step = 1; step <= 8; step++) send('touchmove',{identifier:1,clientX:x + dx * step / 8,clientY:y + dy * step / 8});
      send(cancel ? 'touchcancel' : 'touchend',{identifier:1,clientX:x + dx,clientY:y + dy},true);
    }, {x,y,dx,dy,cancel,multi});
  }
  return before;
}
async function unchanged(page, index) {
  await page.waitForTimeout(250);
  assert.equal(await page.locator('.index-btn.current').getAttribute('data-index'), String(index));
}
async function submitLongQuestion(page) {
  await page.locator('#practice-question-title').evaluate(el => {
    const paragraph = document.createElement('p');
    paragraph.textContent = '长题题干与计算条件。'.repeat(160);
    el.append(paragraph);
  });
  await page.locator('.option').first().tap();
  await page.locator('[data-action="submit-answer"]').tap();
  await page.locator('.result-summary').waitFor();
  await page.waitForFunction(() => scrollY > 600);
}
async function frozenViewportUnit(browser, name) {
  const width = 390, height = 844;
  const page = await browser.newPage({ ...afterWelcome, viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:3});
  try {
    await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value:{saveData:true} }));
    // Emulate a viewport unit that remains at its old value after resize.
    // Native viewport events and innerHeight still come from the browser.
    await page.route('**/study-motion.mjs', async route => {
      const response = await route.fetch();
      await route.fulfill({response,body:(await response.text()).replaceAll('100lvh', `${height}px`)});
    });
    await page.goto(baseURL + '/#/practice?subject=calculus&chapter=s-6b82188494c1');
    await page.locator('[data-action="start-practice"][data-mode="sequential"]').tap();
    await ready(page,0);
    await page.locator('[data-action="next-question"]').tap();
    await ready(page,1);
    await assertMobileStemPosition(page);
    // Going back still preserves the reader's position across a delayed resize.
    await page.evaluate(() => scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
    const before = await page.evaluate(() => scrollY);
    await page.locator('.question-actions [data-action="navigate-question"]').tap();
    await ready(page,0);
    await page.waitForTimeout(1200);
    await resizeViewport(page, width, height + 120);
    const after = await page.evaluate(() => scrollY);
    assert.ok(Math.abs(after - before) < 3, `${name} stale viewport unit must retain reading position (${before} → ${after})`);
    checkpoint(name + ' frozen viewport delayed content');
    await page.locator('.nav-pages [data-index="40"]').evaluate(el => el.click());
    await ready(page, 40);
    await page.locator('.index-btn[data-index="50"]').evaluate(el => el.click());
    await ready(page, 50);
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    await page.route('**/question-content/*.json', async route => { await gate; await route.continue(); });
    try {
      await submitLongQuestion(page);
      await page.getByRole('button', {name:'下一题', exact:true}).tap();
      await page.getByRole('status').filter({hasText:'正在加载题目'}).waitFor();
      const loading = await page.locator('.question-placeholder p').boundingBox();
      assert.ok(loading.y > 0 && loading.y + loading.height < height, 'loading message is on screen after a long question');
      // Simulate a heading losing a line after the initial scroll, before paint.
      await page.evaluate(() => {
        const style = document.createElement('style');
        style.textContent = '.practice-question .question-top { padding-top:25px }';
        document.head.append(style);
        const observer = new MutationObserver(() => {
          if (!document.querySelector('#practice-question-title')) return;
          observer.disconnect();
          style.remove();
        });
        observer.observe(document.body, {childList:true, subtree:true});
      });
    } finally { release(); }
    await ready(page, 51);
    await assertMobileStemPosition(page);
    await page.locator('.local-header [data-action="toggle-study-fullscreen"]').tap();
    await page.locator('[data-action="next-question"]').tap();
    await ready(page, 52);
    await assertMobileStemPosition(page);
    await page.locator('.local-header [data-action="toggle-study-fullscreen"]').tap();
    await page.locator('.practice-session-heading').waitFor({state:'visible'});
    const headingGap = await page.evaluate(() => document.querySelector('.practice-session-heading').getBoundingClientRect().top
      - document.querySelector('.local-header').getBoundingClientRect().bottom);
    assert.ok(headingGap >= 0 && headingGap < 40, 'fullscreen spacing must not push the restored header down');
    await resizeViewport(page, height, width);
    await page.locator('[data-action="next-question"]').tap();
    await ready(page, 53);
    await assertMobileStemPosition(page);
  } finally {
    checkpoint(name + ' close frozen viewport page');
    await page.close();
  }
  console.log('Frozen viewport unit passed:',name);
}
const report = [], errors = [];
const engines = [['chromium', chromium, browserOptions]];
if (existsSync(webkit.executablePath())) engines.push(['webkit', webkit, {headless:true}]);
for (const [name, engine, options] of engines) {
  checkpoint(name + ' frozen viewport');
  let browser = await engine.launch(options);
  let activePage, activeCase;
  try {
    await frozenViewportUnit(browser,name);
    for (const width of [390,320]) {
      const progress = step => checkpoint(name + ' ' + width + 'px ' + step);
      // Do not reuse the WebKit process after tearing down an emulated mobile
      // viewport. A stalled compositor must not carry over to the next case.
      if (name === 'webkit') {
        progress('close previous browser');
        await browser.close();
        progress('launch fresh browser');
        browser = await engine.launch(options);
      }
      progress('open practice');
      const height = width === 320 ? 568 : 844;
      const page = await browser.newPage({ ...afterWelcome, viewport:{width,height}, isMobile:true, hasTouch:true, deviceScaleFactor:3});
      // On Linux CI WebKit composites the 3x viewport on the CPU. Let the
      // menu animation settle before tapping. Each stage still has a watchdog.
      if (name === 'webkit' && process.env.GITHUB_ACTIONS === 'true') page.setDefaultTimeout(90000);
      activePage = page; activeCase = {engine:name,width};
      await page.addInitScript(() => {
        const events = window.mobileViewportEvents = [];
        const record = event => {
          events.push({type:event.type, time:Math.round(performance.now()), y:scrollY,
            width:innerWidth, height:innerHeight, visualHeight:window.visualViewport?.height,
            minHeight:document.querySelector('.local-main')?.style.minHeight});
          if (events.length > 80) events.shift();
        };
        for (const type of ['scroll','resize','touchstart','pointerdown','keydown'])
          window.addEventListener(type, record, {capture:true,passive:true});
        window.visualViewport?.addEventListener('resize', record);
      });
      page.on('pageerror', error => errors.push(`${name}: ${error.message}`));
      // Request two full navigation pages and a partial one, regardless of subsection edits.
      await page.goto(baseURL + '/#/practice?subject=calculus&chapter=chapter-1&batch=85');
      progress('start session');
      await page.locator('[data-action="start-practice"][data-mode="sequential"]').tap();
      await ready(page, 0);
      await page.evaluate(() => window.scrollTo({top:350,behavior:'instant'}));
      progress('tap through questions');
      for (const index of [1,2,3]) {
        const rect = await page.locator('[data-action="next-question"]').boundingBox();
        await page.touchscreen.tap(rect.x + rect.width / 2, rect.y + rect.height / 2);
        await ready(page, index);
        await page.waitForTimeout(400);
        await assertMobileStemPosition(page);
      }
      await page.evaluate(() => window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
      progress('viewport expansion');
      await page.locator('[data-action="next-question"]').tap();
      await ready(page, 4);
      await assertMobileStemPosition(page);
      // Toolbar changes can arrive after slow content/figure decoding or a pause
      // to read. They must not depend on a short wall-clock window after a tap.
      await page.waitForTimeout(1200);
      // Reproduce Linux WebKit's ordering: the temporary clamp is reported as
      // scrolling before the resize event has updated the viewport dimensions.
      progress('scroll before resize');
      const orderedResize = await page.evaluate(async () => {
        const before = scrollY;
        scrollTo({top:before - 120,behavior:'instant'});
        dispatchEvent(new Event('scroll'));
        dispatchEvent(new Event('resize'));
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return {before,after:scrollY};
      });
      assert.ok(Math.abs(orderedResize.before - orderedResize.after) < 3, `${name} ${width}px scroll-before-resize must retain reading position (${orderedResize.before} → ${orderedResize.after})`);
      await resizeViewport(page, width, height + 120);
      await assertMobileStemPosition(page);
      // Reproduce a slow WebKit frame: the resize reached its target, but a new
      // scroll arrives before any queued animation frames can run.
      progress('new reading position');
      const scrolledPosition = await page.evaluate(() => {
        dispatchEvent(new Event('resize'));
        window.scrollTo({top:scrollY + 240,behavior:'instant'});
        return scrollY;
      });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const afterFrames = await page.evaluate(() => scrollY);
      assert.ok(Math.abs(afterFrames - scrolledPosition) < 3, `${name} ${width}px pending resize frames must yield to a new position (${scrolledPosition} → ${afterFrames})`);
      await resizeViewport(page, width, height + 160);
      const afterSecondResize = await page.evaluate(() => scrollY);
      assert.ok(Math.abs(afterSecondResize - scrolledPosition) < 3, `${name} ${width}px a new reading position must not snap back on resize (${scrolledPosition} → ${afterSecondResize})`);
      await resizeViewport(page, width, height);
      await page.locator('.index-btn[data-index="0"]').evaluate(el => el.click());
      await ready(page, 0);
      progress('swipe forward and back');
      // Cover a continuous gesture lasting over a second on slower phones.
      await swipe(page, name, practiceSwipeTarget, -150, 0, {slow:width === 390});
      await ready(page, 1);
      await assertMobileStemPosition(page);
      await swipe(page, name, practiceSwipeTarget, 150);
      await ready(page, 0);
      await swipe(page, name, practiceSwipeTarget, 150);
      await unchanged(page, 0);
      await swipe(page, name, practiceSwipeTarget, -30);
      await unchanged(page, 0);
      progress('vertical and cancelled gestures');
      const beforeVertical = await swipe(page, name, practiceSwipeTarget, -15, -120);
      await unchanged(page, 0);
      if (name === 'chromium') assert.ok(await page.evaluate(() => scrollY) > beforeVertical + 30, 'vertical touch still scrolls the page');
      await swipe(page, name, practiceSwipeTarget, -150, 0, {cancel:true});
      await unchanged(page, 0);
      await swipe(page, name, practiceSwipeTarget, -100, 0, {multi:true});
      await unchanged(page, 0);
      await swipe(page, name, practiceSwipeTarget, 100, 0, {edge:true});
      await unchanged(page, 0);
      progress('option gestures');
      await swipe(page, name, '.option', -150);
      await ready(page, 1);
      const saved = await page.evaluate(async () => (await import('./storage.mjs')).readSavedState());
      assert.equal(saved.practice.questionIds.length, 85);
      assert.ok(!saved.practice.responses[saved.practice.questionIds[0]]?.answer, 'swiping over an option must not also select it');
      assert.equal(await page.locator('#dialog').evaluate(el => el.open), false);
      await page.locator('.option').first().tap();
      await page.locator('.option.selected').waitFor();
      await swipe(page, name, practiceSwipeTarget, 150);
      await ready(page, 0);
      await swipe(page, name, practiceSwipeTarget, -150);
      await ready(page, 1);
      assert.equal(await page.locator('.option.selected').count(), 1, 'normal taps and saved answers still work');

      progress('horizontal formula scrolling');
      // A genuinely overflowing formula keeps native horizontal panning.
      await page.locator('.question-title').evaluate(el => {
        const scroller = document.createElement('div'); scroller.id = 'mobile-formula-scroll';
        scroller.style.cssText = 'overflow-x:auto;width:100%;height:48px';
        scroller.innerHTML = '<div style="width:1000px;height:48px">长公式横向阅读测试</div>';
        el.append(scroller);
      });
      await swipe(page, name, '#mobile-formula-scroll', -150);
      await unchanged(page, 1);
      if (name === 'chromium') assert.ok(await page.locator('#mobile-formula-scroll').evaluate(el => el.scrollLeft) > 30);
      progress('notes and dialogs');
      await page.locator('.question-notes').evaluate(el => { el.open = true; });
      await page.locator('[data-question-note]').fill('保留笔记');
      await swipe(page, name, '[data-question-note]', -150);
      await unchanged(page, 1);
      await page.locator('[data-question-note]').blur();
      await revealQuestionTools(page);
      assert.equal(await page.locator('.glass-popup [data-action="question-feedback"]').getAttribute('data-id'),
        await page.locator('.practice-question').getAttribute('data-question-id'), 'tools must follow the current question');
      await page.locator('[data-action="shortcut-help"]').tap();
      await page.locator('#dialog[open]').waitFor();
      await swipe(page, name, practiceSwipeTarget, -150);
      await unchanged(page, 1);
      await page.locator('#dialog [data-action="close-dialog"]').first().tap();

      progress('question navigation pages');
      await page.locator('.index-btn[data-index="39"]').evaluate(el => el.click());
      await ready(page, 39);
      await swipe(page, name, practiceSwipeTarget, -150);
      await ready(page, 40);
      await swipe(page, name, practiceSwipeTarget, 150);
      await ready(page, 39);
      await page.locator('.nav-pages [data-index="40"]').evaluate(el => el.click());
      await ready(page, 40);
      await page.locator('.nav-pages [data-index="80"]').evaluate(el => el.click());
      await ready(page, 80);
      await page.locator('.index-btn[data-index="84"]').evaluate(el => el.click());
      await ready(page, 84);
      await swipe(page, name, practiceSwipeTarget, -150);
      await unchanged(page, 84);
      assert.equal(await page.locator('#dialog').evaluate(el => el.open), false, 'swiping past the end must not finish the session');
      await swipe(page, name, practiceSwipeTarget, 150);
      await ready(page, 83);
      await page.reload();
      await ready(page, 83);

      progress('long stem and grading');
      await submitLongQuestion(page);
      await page.getByRole('button', {name:'下一题', exact:true}).tap();
      await ready(page, 84);
      await assertMobileStemPosition(page);

      progress('exam swipes');
      await page.goto(baseURL + '/#/exams');
      await page.getByRole('button', {name:'新建模拟考试'}).tap();
      await page.locator('#exam-subject').selectOption('calculus');
      await page.locator('#exam-count').fill('5');
      await page.getByRole('button', {name:'开始考试'}).tap();
      await ready(page, 0);
      await swipe(page, name, '.question-main > .question-top', -150);
      await ready(page, 1);
      await assertMobileStemPosition(page);
      await swipe(page, name, '.question-main > .question-top', 150);
      await ready(page, 0);
      report.push({engine:name,width,taps:true,viewportExpansion:true,delayedViewportExpansion:true,scrollBeforeResize:true,scrollTakeover:true,swipes:true,boundaries:true,nativeVerticalAndFormulaScroll:name === 'chromium',notesAndDialogs:true,exam:true});
      console.log('Mobile navigation passed:', JSON.stringify(report.at(-1)));
      progress('close page');
      await page.close();
    }
  } catch (error) {
    console.error('Mobile navigation error:', activeCase, error);
    const viewport = await activePage?.evaluate(() => ({y:scrollY, width:innerWidth,height:innerHeight,
      visualHeight:window.visualViewport?.height, active:document.activeElement?.outerHTML?.slice(0,300),
      scrollHeight:document.documentElement.scrollHeight, computedMinHeight:getComputedStyle(document.querySelector('.local-main')).minHeight,
      events:window.mobileViewportEvents?.slice(-30)})).catch(() => null);
    console.error('Mobile navigation failure:', JSON.stringify({case:activeCase,viewport}));
    throw error;
  } finally {
    checkpoint(name + ' browser shutdown');
    await browser.close();
    clearTimeout(watchdog);
  }
}
assert.deepEqual(errors, []);
await writeFile('artifacts/mobile-navigation-report.json', JSON.stringify(report, null, 2));
