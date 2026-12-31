import assert from 'node:assert/strict';
import { afterWelcome, chromium, browserOptions, baseURL } from './browser-helpers.mjs';

const browser = await chromium.launch(browserOptions);
try {
  const page = await browser.newPage({ ...afterWelcome, viewport:{width:390,height:844}});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(9000);
  await page.goto(baseURL + '/#/practice');
  await page.getByRole('button',{name:'顺序练习',exact:true}).click();
  const choice = page.locator('.option[data-value="B"]');
  // Moving between answers and question numbers must not attach the shared
  // hover lens or start repainting the full navigation card under the pointer.
  for (const target of [page.locator('.index-btn:not(.current)').first(),choice]) {
    await target.hover();
    const glass = await page.locator('.question-main,.question-nav,.option,.index-btn').evaluateAll(async nodes => {
      await new Promise(requestAnimationFrame);
      // Resolve both rgb() and color-mix() results through the browser.
      const ctx = document.createElement('canvas').getContext('2d',{willReadFrequently:true});
      return nodes.filter(el => {
        const css = getComputedStyle(el);
        ctx.clearRect(0,0,1,1);
        ctx.fillStyle = css.backgroundColor;
        ctx.fillRect(0,0,1,1);
        return ctx.getImageData(0,0,1,1).data[3] !== 255 || css.backgroundImage !== 'none' ||
          css.backdropFilter !== 'none' || el.matches('[data-glass-preview],[data-glass-ready]') ||
          el.style.getPropertyValue('--glint-x');
      }).map(el => el.className);
    });
    assert.deepEqual(glass,[]);
  }
  await choice.click();
  assert.equal(await choice.evaluate(el => getComputedStyle(el).backdropFilter),'none');
  await page.getByRole('button',{name:'确认答案',exact:true}).click();
  await page.locator('.result-box.correct').waitFor();
  assert.equal(await choice.locator('.reward-star').count(),10);
  await page.locator('.reward-burst').waitFor({state:'detached'});
  assert.equal(await page.locator('.study-sky,.welcome-galaxy,.welcome-starfield').count(),0);
  await page.goto(baseURL + '/#/cet?level=cet6&view=papers');
  const latest = page.locator('.cet-latest button');
  await latest.waitFor();
  const bounds = await latest.boundingBox();
  assert.ok(bounds.y + bounds.height < 750);
  await page.locator('.cet-views a').nth(1).click();
  const player = page.locator('.cet-listening-main');
  await player.locator('.cet-wave').waitFor();
  await player.locator('.cet-play').click();
  await page.waitForFunction(() => document.querySelector('.cet-listening audio').currentTime > .1);
  await page.locator('.cet-transcript > summary').click();
  assert.equal(await page.locator('.cet-transcript').evaluate(el =>
    getComputedStyle(el, '::details-content').transitionProperty.includes('block-size')), false);
  const lines = page.locator('.cet-transcript-part li');
  await lines.nth(4).waitFor();
  await lines.nth(4).evaluate(el => el.scrollIntoView({block:'center'}));
  const mini = page.locator('.cet-mini');
  await mini.waitFor();
  const layers = await mini.evaluate(el => [el,...el.querySelectorAll('*')]
    .filter(node => getComputedStyle(node).backdropFilter !== 'none').map(node => node.tagName));
  assert.deepEqual(layers,await page.locator('html[data-light-effects]').count() ? [] : ['ASIDE']);
  assert.equal(await mini.locator('canvas').count(),0);
  await mini.locator('[data-mini-play]').click();
  await page.waitForFunction(() => document.querySelector('.cet-listening audio').paused);
  await lines.nth(4).locator('button').click();
  await lines.nth(4).filter({has:page.locator('button')}).waitFor();
  await page.waitForFunction(() => document.querySelectorAll('.cet-transcript-part li')[4].classList.contains('current'));
  await mini.locator('[data-mini-close]').click();
  await mini.waitFor({state:'detached'});
  await page.goto(baseURL + '/#/gpa');
  await page.locator('[data-field=credit]').fill('2');
  assert.equal(await page.locator('.gpa-row small').textContent(),'');
  await page.locator('[data-field=grade]').fill('90');
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.gpa-arc')).strokeDashoffset === '20px');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('[data-add]').click();
  assert.equal(await page.locator('.gpa-row').last().evaluate(row=>row.getAnimations().length),0);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
