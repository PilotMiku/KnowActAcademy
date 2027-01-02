import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { webkit } from 'playwright';
import { expect } from 'playwright/test';
import { afterWelcome, chromium, browserOptions, baseURL, configureGlassPage, softwareWebGL } from './browser-helpers.mjs';

const engines = [[chromium, browserOptions]];
if (existsSync(webkit.executablePath())) engines.push([webkit, { headless:true }]);

async function assertTransparent(surface) {
  const actual = await surface.evaluate(el => {
    const style = getComputedStyle(el);
    return {
      background: style.backgroundColor,
      image: style.backgroundImage,
      backdrop: style.backdropFilter || style.webkitBackdropFilter,
      filter: style.filter,
      shadow: style.boxShadow,
    };
  });
  assert.deepEqual(actual, {
    background:'rgba(0, 0, 0, 0)', image:'none', backdrop:'none', filter:'none', shadow:'none',
  });
}
async function assertGlassRim(surface) {
  const rim = await surface.evaluate(el => {
    const style = getComputedStyle(el, '::before');
    return { image:style.backgroundImage, mask:style.maskComposite, pointerEvents:style.pointerEvents, opacity:Number(style.opacity) };
  });
  assert.match(rim.image, /gradient/);
  assert.match(rim.mask, /exclude/);
  assert.equal(rim.pointerEvents, 'none');
  assert.ok(rim.opacity > 0);
}
async function assertNavigationGlass(surface, refracts, expectedBlur = 10) {
  await assertGlassRim(surface);
  if (refracts) await surface.evaluate(() => new Promise(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  }));
  const { lens, background, border, shadow } = await surface.evaluate(el => {
    const style = getComputedStyle(el);
    return {
      lens: style.backdropFilter || style.webkitBackdropFilter,
      background: style.backgroundColor,
      border: style.borderTopWidth,
      shadow: style.boxShadow,
    };
  });
  assert.equal(background, 'rgba(0, 0, 0, 0)');
  assert.equal(border, '0px');
  assert.notEqual(shadow, 'none');
  assert.ok(lens.startsWith('blur(' + expectedBlur + 'px) saturate('), lens);
  assert.equal(lens.includes('#glass-lens-'), refracts);
}
async function assertCurvedRefraction(page, toolbar) {
  // Hovering course links can scroll the test pattern out from under the sticky header.
  await page.evaluate(() => scrollTo({top:0, behavior:'instant'}));
  await page.waitForFunction(() => !document.querySelector('.local-header[data-over-content]'));
  const { x, y, width, height } = await toolbar.boundingBox();
  const clip = { x, y, width, height };
  const pattern = await page.addStyleTag({ content:
    `/* Compare the sampled pixels before the rim and tint alter their brightness. */
    body::before,.local-header::before,.local-header::after,.local-header > * { visibility:hidden; }
    body { background:
      linear-gradient(90deg,#222 calc(100% - ${x + 8}px),#eee 0) right top / 12% 100% no-repeat,
      linear-gradient(#222 ${y + 7}px,#eee 0 ${y + height - 7}px,#222 0) center top / 20% 100% no-repeat,
      linear-gradient(90deg,#eee calc(50% - ${width / 4}px),#222 0 calc(50% + ${width / 4}px),#eee 0)
      !important; }`,
  });
  async function sampleBackdrop() {
    const screenshot = await page.screenshot({ clip, animations:'disabled', scale:'css' });
    return page.evaluate(async png => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + png;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0);
      const middle = Math.floor(image.width / 2);
      const face = Math.floor(image.height / 2);
      const pixels = context.getImageData(0,0,image.width,image.height).data;
      const sample = (x,y) => pixels[(y * image.width + x) * 4];
      // Trace the two vertical boundaries at the top, middle and bottom.
      const boundary = (y, right) => {
        for (let i = Math.floor(image.width / 4) - 32; i < middle; i++) {
          if (sample(right ? image.width - 1 - i : i, y) < 128) return i;
        }
        throw new Error('Missing vertical test stripe');
      };
      return {
        straight:sample(middle,5), bottom:sample(middle,image.height - 6),
        center:sample(middle,face), curve:sample(image.width - 5,face),
        sides:[false,true].map(right => boundary(face,right)),
        corners:[5,image.height - 6].flatMap(y => [false,true].map(right => boundary(y,right))),
      };
    }, screenshot.toString('base64'));
  }
  try {
    const refracted = await sampleBackdrop();
    const fallback = await page.addStyleTag({ content:'.local-header { --glass-lens: initial !important; }' });
    try {
      const regular = await sampleBackdrop();
      const values = JSON.stringify({ refracted, regular });
      const straightShift = refracted.straight - regular.straight;
      const curveShift = regular.curve - refracted.curve;
      assert.ok(straightShift > 2, 'The straight edge slightly shifts the backdrop: ' + values);
      assert.ok(Math.abs(refracted.straight - refracted.bottom) <= 5, 'Top and bottom should mirror: ' + values);
      assert.ok(curveShift > straightShift + 3, 'The rounded end shifts the backdrop further: ' + values);
      assert.ok(Math.abs(refracted.center - regular.center) <= 1, 'The center keeps its clarity: ' + values);
      const spreads = refracted.corners.map((edge, i) => regular.corners[i] - edge);
      assert.ok(Math.min(...spreads) >= 5, 'The backdrop should fan outward in all four quadrants: ' + values);
      assert.ok(Math.max(...spreads) - Math.min(...spreads) <= 1, 'Symmetric spread within one pixel: ' + values);
      assert.ok(refracted.sides.every((side,i) => Math.abs(side - regular.sides[i]) <= 1),
        'The middle of both stripes should stay in place: ' + values);
    } finally {
      await fallback.evaluate(el => el.remove());
    }
  } finally {
    await pattern.evaluate(el => el.remove());
  }
}
function finishTransitions(control) {
  return control.evaluate(async el => {
    await new Promise(resolve => requestAnimationFrame(resolve));
    await Promise.all(el.getAnimations().map(animation => animation.finished));
  });
}
async function assertControlFill(control) {
  await finishTransitions(control);
  assert.notEqual(await control.evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
}
async function assertDropAction(page, action) {
  await finishTransitions(action);
  if (await page.evaluate(() => !document.documentElement.hasAttribute('data-light-effects') &&
      !!document.createElement('canvas').getContext('webgl2'))) {
    const canvas = action.locator('canvas.glass-optics');
    await canvas.waitFor();
    const width = (await action.boundingBox()).width;
    // Count separate glass silhouettes on a horizontal scanline. The GPU
    // must really melt the arrow into the button while the link stays put.
    const el = await canvas.elementHandle();
    const pieces = expected => page.waitForFunction(({el,expected}) => {
      const row = el.getContext('2d').getImageData(0,el.height/2,el.width,1).data;
      let n = 0;
      for (let i=3; i<row.length; i+=4) if (row[i]>128 && !(row[i-4]>128)) n++;
      return n === expected;
    },{el,expected});
    await pieces(2);
    await action.hover();
    await pieces(1);
    assert.equal((await action.boundingBox()).width,width);
    await page.mouse.move(1,1);
    await pieces(2);
    return;
  }
  const glass = action.locator('.drop-glass');
  assert.match(await glass.evaluate(el => getComputedStyle(el).filter), /#glass-join/);
  assert.equal(await action.evaluate(el => getComputedStyle(el).filter), 'none');
  const offset = () => glass.evaluate(el =>
    parseFloat(getComputedStyle(el, '::before').right) - parseFloat(getComputedStyle(el, '::after').right));
  const width = (await action.boundingBox()).width;
  const apart = await offset();
  assert.ok(apart > (await glass.boundingBox()).height);
  await action.hover();
  await finishTransitions(action.locator('span'));
  assert.ok(Math.abs(await offset()) < .1, 'Both shapes end at the same outer edge');
  assert.equal((await action.boundingBox()).width, width);
  await page.mouse.move(1, 1);
  await finishTransitions(action.locator('span'));
  assert.equal(await offset(), apart);
}

for (const [engine, options] of engines) {
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({ ...afterWelcome, viewport:{width:1440,height:900}, colorScheme:'light', reducedMotion:'no-preference' });
    configureGlassPage(page);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.url().startsWith(baseURL + '/') && response.status() >= 400) errors.push(response.url());
    });
    await page.goto(baseURL + '/#/');
    await page.locator('.dashboard-heading').waitFor();
    const toolbar = page.locator('.local-header');
    const root = page.locator('html');
    const search = toolbar.locator('[data-action="search"]');
    const sidebar = page.getByRole('navigation', { name:'主要导航' });
    assert.ok(await sidebar.evaluate(el => el.getBoundingClientRect().right <= document.querySelector('#main').getBoundingClientRect().left));
    await assertNavigationGlass(sidebar, engine === chromium);
    const daily = page.locator('.daily-tasks');
    const courses = page.locator('.course-tabs .course-tab');
    const courseColor = () => page.locator('.course-tabs').evaluate(el => getComputedStyle(el).backgroundColor);
    assert.deepEqual(await courses.evaluateAll(links => links.map(link => link.hash)),
      ['#/?subject=calculus', '#/?subject=linear', '#/?subject=xigai', '#/cet', '#/knowledge']);
    assert.equal(await courses.evaluateAll(links => new Set(links.map(link => link.offsetTop)).size), 1);
    assert.match(await page.evaluate(() => getComputedStyle(document.body,'::before').backgroundImage), /glass-sky/);
    await assertDropAction(page, daily.locator('.drop-action'));
    const cards = page.locator('.daily-tasks,.learning-guide,.course-tabs,.chapter-card');
    await daily.hover({position:{x:16,y:22}});
    assert.deepEqual(await cards.evaluateAll(nodes => nodes.filter(el => {
      const css = getComputedStyle(el);
      return (css.backdropFilter || css.webkitBackdropFilter) !== 'none' ||
        el.matches('[data-glass-ready],[data-glass-tabs]:not(.course-tabs)') ||
        el.querySelector(':scope > canvas:not(.course-tabs > .glass-selection)') ||
        el.style.getPropertyValue('--glint-x') || el.style.getPropertyValue('--glass-lens');
    }).map(el => el.className)), []);
    await page.mouse.move(1,1);
    assert.deepEqual(await sidebar.getByRole('group').evaluateAll(groups => groups.map(group => group.getAttribute('aria-label'))),
      ['学习', '复习与记录', '管理']);
    if (engine === chromium) {
      await assertCurvedRefraction(page, toolbar);
      for (const name of ['header', 'sidebar', 'tabs', 'welcome']) {
        assert.equal(await page.locator(`#glass-lens-${name} feGaussianBlur`).getAttribute('stdDeviation'), '1.5',
          'Soften the edges of the refracted image');
      }
    }

    for (const theme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme:theme });
      await page.waitForFunction(expected => document.documentElement.dataset.theme === expected, theme);
      const selected = sidebar.locator('[aria-current="page"]');
      const bounds = await toolbar.boundingBox();
      await assertNavigationGlass(toolbar, engine === chromium);
      await assertControlFill(selected);
      const scrolled = await page.evaluate(() => {
        scrollTo({ top:document.scrollingElement.scrollHeight, behavior:'instant' });
        return scrollY;
      });
      assert.ok(scrolled > bounds.height, `Dashboard scrolled only ${scrolled}px, less than one toolbar height`);
      await page.locator('.local-header[data-over-content]').waitFor();
      await assertNavigationGlass(toolbar, engine === chromium);
      const settings = toolbar.locator('[data-action="display-settings"]');
      await assertTransparent(search);
      await assertTransparent(settings);
      assert.equal(await search.innerText(), '');
      assert.equal(await search.locator('svg').count(), 1);
      assert.equal((await search.boundingBox()).width, (await settings.boundingBox()).width);
      assert.deepEqual(await toolbar.boundingBox(), bounds);
      await page.evaluate(() => scrollTo({ top:0, behavior:'instant' }));
      await page.waitForFunction(() => !document.querySelector('.local-header[data-over-content]'));
    }

    const preview = courses.nth(1);
    await preview.hover();
    assert.deepEqual(await preview.evaluate(el => {
      const css = getComputedStyle(el);
      return [css.backgroundImage, css.backdropFilter || css.webkitBackdropFilter,
        el.hasAttribute('data-glass-preview'), el.style.getPropertyValue('--glint-x')];
    }), ['none','none',false,'']);
    assert.equal(await courses.first().getAttribute('aria-current'), 'true');
    await page.mouse.move(1, 1);
    assert.equal(await preview.getAttribute('data-glass-preview'), null);

    // Watch both the kit's spring-driven canvas and the CSS fallback.
    async function checkSlide(selector, target) {
      await page.evaluate(selector => {
        window.slide = null;
        const observer = new MutationObserver(() => {
          const track = document.querySelector(selector);
          const lens = track?.querySelector('[data-glass-moving]:is(:not(.course-tabs),[data-glass-traveling]) > .glass-selection,.navigation-capsule');
          if (!lens) return;
          const active = track.querySelector('a.active');
          window.slide = {
            animated: lens.matches('canvas') ? lens.width > 1 : lens.getAnimations().length > 0,
            background: getComputedStyle(active).backgroundColor,
            pointer: getComputedStyle(lens).pointerEvents,
            rows: new Set([...track.querySelectorAll('a')].map(link => link.offsetTop)).size,
          };
          observer.disconnect();
        });
        observer.observe(document.body, {childList:true, subtree:true, attributeFilter:['data-glass-moving','data-glass-traveling']});
      }, selector);
      await target.click();
      await page.waitForFunction(() => window.slide);
      const {rows,...state} = await page.evaluate(() => window.slide);
      if (selector === '.course-tabs') assert.equal(rows,1);
      assert.deepEqual(state,{animated:true,background:'rgba(0, 0, 0, 0)',pointer:'none'});
      await page.locator(selector+'[data-glass-moving],'+selector+' .navigation-capsule').waitFor({state:'detached'});
      await assertControlFill(target);
    }
    await checkSlide('.course-tabs', courses.nth(1));
    assert.notEqual(await sidebar.locator('a[href="#/practice"] path').getAttribute('d'),
      await sidebar.locator('a[href="#/cet"] path').getAttribute('d'));
    await sidebar.locator('a[href="#/ai"]').click();
    const saved = page.locator('.ai-tab[data-page="saved"]');
    await page.locator('.ai-tabs [aria-current][data-page="ask"]').waitFor();
    await checkSlide('.ai-tabs',saved);
    await saved.press('ArrowRight');
    await page.locator('#ai-address').waitFor();
    assert.equal(await page.locator('.ai-tabs a[aria-current]').getAttribute('data-page'),'settings');
    await sidebar.locator('a[href="#/data"]').click();
    await page.locator('.backup-tabs').waitFor();
    await checkSlide('.backup-tabs',page.locator('.backup-tabs [href="#/offline"]'));
    await page.locator('#offline-chapter').waitFor();
    assert.equal(await sidebar.locator('a[aria-current]').getAttribute('href'),'#/data');
    await checkSlide('.local-nav', sidebar.locator('a[href="#/calendar"]'));
    await page.locator('#revision-plan-form').waitFor();
    await page.goto(baseURL + '/#/knowledge?group=xigai');
    const categories = page.locator('.knowledge-categories a');
    await categories.first().waitFor();
    await checkSlide('.knowledge-categories', categories.nth(1));
    assert.equal(await page.locator('.knowledge-categories canvas').count(),0);
    // A capsule must not cut across a second row of links.
    const wrap = await page.addStyleTag({content:'.knowledge-categories {max-width:180px}'});
    assert.ok(await categories.evaluateAll(links => links[0].offsetTop !== links.at(-1).offsetTop));
    await page.evaluate(() => { window.slide = null; });
    await categories.first().click();
    await page.locator('.knowledge-categories a:first-child.active').waitFor();
    assert.equal(await page.locator('.knowledge-categories .navigation-capsule').count(),0);
    await wrap.evaluate(el => el.remove());
    await page.goto(baseURL + '/#/');
    await page.locator('.dashboard-heading').waitFor();
    if (softwareWebGL && engine === chromium) await page.locator('.local-header[data-glass-ready]').waitFor();
    await toolbar.locator('[data-action="display-settings"]').click();
    const tint = page.locator('#display-glass');
    assert.equal(await tint.inputValue(), '20');
    const coat = () => toolbar.evaluate(el => getComputedStyle(el, '::after').backgroundColor);
    const light = await coat();
    const staticFill = await courseColor();
    if (await toolbar.evaluate(el => el.hasAttribute('data-glass-ready'))) {
      await finishTransitions(page.locator('#dialog'));
      await tint.scrollIntoViewIfNeeded();
      const thumb = await page.locator('.glass-range[data-glass-ready] canvas').elementHandle();
      // Wait for the painted lens, not a fixed delay. A slow compositor may
      // need several frames after the input has already reached its value.
      const thickness = async (minimum = 0) => (await page.waitForFunction(({el,minimum}) => {
        if (!el.width || !el.height) return false;
        const pixels = el.getContext('2d').getImageData(0,0,el.width,el.height).data;
        let top = el.height, bottom = 0;
        for (let i=3; i<pixels.length; i+=4) {
          if (pixels[i] < 200) continue;
          const y = Math.floor(i/4/el.width);
          top = Math.min(top,y);
          bottom = Math.max(bottom,y);
        }
        const height = bottom-top;
        return height > minimum && height;
      }, {el:thumb,minimum})).jsonValue();
      const before = await thickness();
      const rect = await tint.boundingBox();
      await page.mouse.move(rect.x+rect.width*.22,rect.y+rect.height/2);
      await page.mouse.down();
      await page.mouse.move(rect.x+rect.width*.68,rect.y+rect.height/2,{steps:5});
      const held = await thickness(before * 1.4);
      assert.ok(before > 0 && held > before*1.4,'The slider lens rises while held');
      await page.mouse.up();
      assert.ok(Number(await tint.inputValue()) > 50,'The native slider still receives a drag');
    }
    await tint.press('End');
    assert.equal(await page.locator('#glass-value').textContent(), '100%');
    assert.notEqual(await coat(), light);
    assert.equal(await courseColor(), staticFill);
    await page.keyboard.press('Escape');
    // The End key save can still be queued behind the drag. Poll the resolved
    // IndexedDB value because waitForFunction treats a pending Promise as truthy.
    await expect.poll(() => page.evaluate(async () => {
      const { readSavedState } = await import('./storage.mjs');
      return (await readSavedState()).studySettings.glassTint;
    }), { timeout: 30_000 }).toBe(100);
    await page.reload();
    await page.locator('.dashboard-heading').waitFor();
    await toolbar.locator('[data-action="display-settings"]').click();
    assert.equal(await tint.inputValue(), '100');
    await tint.press('Home');
    assert.equal(await page.locator('#glass-value').textContent(), '0%');
    assert.notEqual(await coat(), light);
    await page.keyboard.press('Escape');
    await page.locator('#dialog').waitFor({state:'hidden'});
    const press = await search.boundingBox();
    await page.mouse.move(press.x + press.width / 2, press.y + press.height / 2);
    await toolbar.locator('xpath=self::*[@data-glass-hover]').waitFor();
    await assertControlFill(search);
    assert.equal(await search.locator('canvas').count(),0,'the search button shares the header glass');
    assert.equal(await search.evaluate(el=>{
      const css = getComputedStyle(el);
      return css.backdropFilter || css.webkitBackdropFilter || 'none';
    }),'none','hover must not refract the header a second time');
    await page.mouse.down();
    await finishTransitions(search);
    assert.notEqual(await search.evaluate(el => getComputedStyle(el).transform), 'none');
    await assertControlFill(search);
    await page.mouse.move(1, 1);
    await page.mouse.up();
    await page.emulateMedia({ reducedMotion:'reduce' });
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduced');
    assert.equal(await toolbar.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    assert.equal(await courses.first().evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    await search.press('Enter');
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    assert.equal(await dialog.evaluate(el => getComputedStyle(el).backdropFilter), 'none');
    await page.locator('#global-search').fill('函数');
    await page.locator('#search-results .search-item').first().waitFor();
    await dialog.getByRole('button', { name:'关闭', exact:true }).focus();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state:'hidden' });
    assert.equal(await search.evaluate(el => el.matches(':focus-visible')), true);

    for (const width of [1401,1321,1101,1024,768,390,320]) {
      await page.setViewportSize({ width,height:width === 320 ? 568 : 900 });
      assert.equal(await root.evaluate(el => el.scrollWidth), width);
      const rows = await courses.evaluateAll(links => {
        const byTop = new Map();
        for (const link of links) {
          const {top, left, right, width} = link.getBoundingClientRect();
          if (!byTop.has(top)) byTop.set(top, []);
          byTop.get(top).push({left, right, width});
        }
        return [...byTop.values()];
      });
      assert.deepEqual(rows.map(row => row.length), width >= 1200 ? [5] : width > 900 ? [3,2] : [2,2,1], `Course grid at ${width}px`);
      for (const row of rows) {
        const widths = row.map(link => link.width);
        assert.ok(Math.max(...widths) - Math.min(...widths) <= 1, 'Equal-width course tabs within each row');
        assert.ok(Math.abs(row[0].left - rows[0][0].left) <= 1);
        assert.ok(Math.abs(row.at(-1).right - rows[0].at(-1).right) <= 1);
      }
      const header = await toolbar.boundingBox();
      assert.ok(header.x >= 8 && header.y >= 8 && header.x + header.width <= width - 8);
      if (engine === chromium && width === 390) await assertCurvedRefraction(page, toolbar);
      for (const control of await toolbar.locator('.local-header-actions button:visible').all()) {
        const box = await control.boundingBox();
        assert.ok(box.width >= 44 && box.height >= 44 && box.x + box.width < header.x + header.width);
      }
    }
    const tabs = page.getByRole('navigation', { name:'快捷导航' });
    await assertTransparent(search);
    assert.deepEqual(await tabs.getByRole('link').allTextContents(), ['学习', '练习', '资料', '我的']);
    await assertNavigationGlass(tabs, engine === chromium);
    const selectedTab = tabs.getByRole('link', { name:'学习' });
    await assertControlFill(selectedTab);
    const { y, height } = await selectedTab.boundingBox();
    const tabBar = await tabs.boundingBox();
    assert.ok(height >= 44 && y > tabBar.y && y + height < tabBar.y + tabBar.height);
    await tabs.getByRole('link', { name:'我的' }).click();
    await page.getByRole('heading', { name:'我的', exact:true }).waitFor();
    assert.equal(await tabs.locator('.navigation-capsule').count(), 0);
    assert.equal(await page.locator('.account-group a[href="#/data"]').isVisible(), true);
    await tabs.getByRole('link', { name:'练习', exact:true }).click();
    await page.locator('.practice-start').waitFor();
    await toolbar.getByRole('button', { name:'打开导航' }).click();
    await sidebar.waitFor();
    await assertNavigationGlass(sidebar, engine === chromium);
    const menuContent = sidebar.locator('.local-nav-content');
    assert.ok(await menuContent.evaluate(el => el.scrollHeight <= el.clientHeight),
      'all menu groups fit at 320 × 568 without reducing touch targets');
    await assertControlFill(toolbar.getByRole('button', { name:'收起导航' }));
    await page.setViewportSize({ width:390,height:440 });
    await finishTransitions(sidebar);
    const panelBounds = await sidebar.boundingBox();
    assert.ok(await menuContent.evaluate(el => {
      el.scrollTop = el.scrollHeight;
      return el.scrollTop > 0 && el.parentElement.scrollTop === 0;
    }), 'overflowing links scroll inside the stationary glass panel');
    assert.deepEqual(await sidebar.boundingBox(), panelBounds);
    await page.setViewportSize({ width:320,height:568 });
    await toolbar.getByRole('button', { name:'收起导航' }).click();
    await page.goto(baseURL + '/#/practice?subject=calculus&chapter=s-6b82188494c1');
    await page.locator('[data-action="start-practice"][data-mode="sequential"]').click();
    const dock = page.locator('.question-actions');
    await dock.waitFor();
    await tabs.waitFor({ state:'hidden' });
    await assertNavigationGlass(dock, engine === chromium, 7);
    assert.equal(await dock.evaluate(el => getComputedStyle(el,'::before').paddingTop),
      await toolbar.evaluate(el => getComputedStyle(el,'::before').paddingTop));
    await toolbar.getByRole('button', { name:'选择练习' }).waitFor();
    await toolbar.getByRole('button', { name:/^第 1 \/ / }).waitFor();
    await search.waitFor({ state:'hidden' });
    await toolbar.getByRole('button', { name:'打开导航' }).click();
    await search.waitFor();
    await toolbar.getByRole('button', { name:'收起导航' }).click();
    await search.waitFor({ state:'hidden' });
    await assertTransparent(toolbar.getByRole('button', { name:'全屏', exact:true }));
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    const footer = await page.locator('.footer').boundingBox();
    const dockBounds = await dock.boundingBox();
    assert.ok(footer.y + footer.height < dockBounds.y, 'the last controls clear the floating dock');
    await dock.locator('[data-action="next-question"]').click();
    await page.locator('.index-btn.current[data-index="1"]').waitFor();
    await toolbar.getByRole('button', { name:'打开导航' }).click();
    await sidebar.waitFor();
    await toolbar.getByRole('button', { name:'收起导航' }).click();
    await page.setViewportSize({ width:1440,height:900 });
    assert.equal(await dock.evaluate(el => getComputedStyle(el).position), 'sticky');
    await assertNavigationGlass(dock, engine === chromium, 8);
    await assertNavigationGlass(sidebar, engine === chromium);

    await page.emulateMedia({ reducedMotion:'no-preference' });
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'full');
    await page.locator('.practice-question [data-action=open-tutor]').click();
    await page.locator('#practice-tutor .ai-tabs').waitFor();
    await checkSlide('.ai-tabs',saved);
    await checkSlide('.ai-tabs',page.locator('.ai-tab[data-page="settings"]'));
    await page.keyboard.press('Escape');
    await page.locator('#ai-tutor').waitFor({state:'detached'});
    await page.emulateMedia({ reducedMotion:'reduce' });
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduced');
    await page.goto(baseURL + '/#/welcome');
    const shortcuts = page.getByRole('navigation', { name:'学习方式' });
    await shortcuts.waitFor();
    await assertNavigationGlass(shortcuts, engine === chromium);
    await page.emulateMedia({ reducedMotion:'no-preference' });
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'full');
    await assertDropAction(page, page.locator('.welcome-enter'));
    assert.deepEqual(await shortcuts.getByRole('link').allTextContents(), ['题库练习', '加权备考', '知识复习']);
    assert.equal(await shortcuts.locator('a > svg').count(), 3);
    if (engine === chromium) {
      const touchPage = await browser.newPage({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true });
      configureGlassPage(touchPage);
      await touchPage.goto(baseURL + '/#/welcome');
      const shortcut = touchPage.locator('.welcome-footer a').first();
      const bounds = await shortcut.boundingBox();
      const session = await touchPage.context().newCDPSession(touchPage);
      const point = {x:bounds.x + bounds.width / 2,y:bounds.y + bounds.height / 2};
      await session.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[point] });
      await touchPage.locator('.welcome-footer a[data-glass-press]').waitFor();
      await session.send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[{ ...point,y:point.y - 55 }] });
      await touchPage.locator('.welcome-footer a[data-glass-press]').waitFor({state:'detached'});
      await session.send('Input.dispatchTouchEvent', { type:'touchCancel', touchPoints:[] });
      assert.ok(touchPage.url().endsWith('#/welcome'));
      await touchPage.goto(baseURL + '/#/');
      await touchPage.locator('.dashboard-heading').waitFor();
      const tabs = touchPage.locator('.local-tabs');
      await tabs.waitFor();
      const start = await tabs.locator('a').first().boundingBox();
      const end = await tabs.locator('a').last().boundingBox();
      const y = start.y + start.height/2;
      const send = (type, x, top=y) => session.send('Input.dispatchTouchEvent', {
        type, touchPoints: x === undefined ? [] : [{ x, y:top }],
      });
      const drag = async () => {
        await send('touchStart', start.x+start.width/2);
        await send('touchMove', end.x + end.width/2);
        await tabs.locator('.navigation-capsule').waitFor();
      };
      if (!await touchPage.locator('html').evaluate(el => el.hasAttribute('data-light-effects'))) {
        const action = touchPage.locator('.daily-tasks .drop-action');
        const box = await action.boundingBox();
        await send('touchStart', box.x+20, box.y+20);
        await touchPage.waitForFunction(() =>
          document.querySelector('.daily-tasks .drop-action').style.getPropertyValue('--glint-x'));
        await send('touchCancel');
        assert.ok(touchPage.url().endsWith('#/'));
        const nav = touchPage.locator('.local-nav');
        await touchPage.locator('.local-menu').tap();
        await finishTransitions(nav);
        const branch = nav.locator('.nav-submenu').first();
        await branch.tap();
        await nav.getByRole('menuitem',{name:'我的收藏'}).waitFor();
        await touchPage.keyboard.press('Escape');
        await nav.locator('.glass-popup').waitFor({state:'detached'});
        if (await nav.locator('.glass-selection').count()) {
          const rows = nav.locator('.local-nav-group:first-child > a');
          const first = await rows.first().boundingBox(), third = await rows.nth(2).boundingBox();
          await send('touchStart',first.x+50,first.y+20);
          await send('touchMove',third.x+50,third.y+20);
          await nav.locator('.glass-selection').waitFor();
          await send('touchCancel');
          await nav.locator('.glass-selection').waitFor({state:'hidden'});
          assert.ok(touchPage.url().endsWith('#/'));
        }
        await touchPage.locator('.local-menu').tap();
        await nav.waitFor({state:'hidden'});
      }
      await drag();
      await send('touchCancel');
      await tabs.locator('.navigation-capsule').waitFor({state:'detached'});
      await drag();
      await send('touchMove',end.x,y-70);
      await send('touchEnd');
      assert.ok(touchPage.url().endsWith('#/'));
      await drag();
      await send('touchEnd');
      await touchPage.waitForURL('**/#/account');
      await touchPage.locator('.account-groups').waitFor();
      assert.equal(await tabs.locator('.navigation-capsule').count(),0);
      // Wait for the replacement tab bar to reach the compositor after the drag.
      await touchPage.evaluate(() => new Promise(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await tabs.locator('a').first().tap();
      await touchPage.waitForURL('**/#/');
      await touchPage.locator('.dashboard-heading').waitFor();
      // Also exercise a tap when Chromium omits the compatibility click.
      await tabs.evaluate(el => el.addEventListener('touchend', event => event.preventDefault(),
        { once:true, passive:false }));
      await tabs.locator('a').last().tap();
      await touchPage.waitForURL('**/#/account');
      await touchPage.locator('.account-groups').waitFor();
      await session.send('Emulation.setEmulatedMedia', {
        features:[{name:'prefers-reduced-transparency', value:'reduce'}],
      });
      await touchPage.waitForFunction(() => getComputedStyle(document.querySelector('.local-tabs')).backdropFilter === 'none');
      await tabs.locator('.navigation-capsule').waitFor({state:'detached'});
      await touchPage.locator('.glass-optics').first().waitFor({state:'detached'});
      await assertControlFill(tabs.locator('a.active'));
      assert.notEqual(await tabs.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
      await touchPage.goto(baseURL+'/#/');
      await touchPage.locator('.daily-tasks').waitFor();
      const flat = await touchPage.locator('.daily-tasks,.course-tab,.chapter-card').evaluateAll(panes =>
        panes.every(pane => {
          const style = getComputedStyle(pane);
          return style.backdropFilter === 'none' && style.backgroundImage === 'none' && style.boxShadow === 'none';
        }));
      assert.ok(flat, 'Reduced transparency keeps study cards opaque and removes lens effects');
      await touchPage.close();
    }
    await shortcuts.getByRole('link', { name:'知识复习' }).click();
    await page.waitForURL('**/#/knowledge');

    await assertNavigationGlass(toolbar, engine === chromium);
    assert.deepEqual(errors, []);
    console.log(`Liquid glass navigation passed in ${engine.name()}: themes, scrolling, controls, mobile menu and question dock.`);
  } finally {
    await browser.close();
  }
}
