import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { webkit } from 'playwright';
import { chromium, browserOptions, baseURL } from './browser-helpers.mjs';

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
async function assertGlassMaterial(surface, refracts) {
  await assertTransparent(surface);
  await assertGlassRim(surface);
  const { center, rim } = await surface.evaluate(el => {
    const filter = side => {
      const style = getComputedStyle(el, side);
      return style.backdropFilter || style.webkitBackdropFilter;
    };
    return { center:filter('::after'), rim:filter('::before') };
  });
  assert.match(center, /^blur\(1\.[59]px\) saturate/);
  assert.match(rim, /blur\(3\.[28]px\)/);
  assert.equal(rim.includes('#glass-edge-refraction'), refracts);
}
async function assertNavigationGlass(surface, refracts) {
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
  const open = await surface.evaluate(el => el.classList.contains('open'));
  const coversContent = await surface.evaluate(el => el.hasAttribute('data-over-content'));
  const blur = open ? 10 : coversContent ? 7 : 2.25;
  assert.ok(lens.startsWith('blur(' + blur + 'px) saturate('), lens);
  assert.equal(lens.includes('#glass-lens-'), refracts);
}
async function assertCurvedRefraction(page, toolbar) {
  const { x, y, width, height } = await toolbar.boundingBox();
  const clip = { x, y, width, height };
  const pattern = await page.addStyleTag({ content:
    `/* Compare the sampled pixels before the rim and tint alter their brightness. */
    .local-header::before,.local-header::after,.local-header .glass-optics { visibility:hidden; }
    body { background:
      linear-gradient(90deg,#222 calc(100% - ${x + 8}px),#eee 0) right top / 20% 100% no-repeat,
      linear-gradient(#222 ${y + 7}px,#eee 0) !important; }`,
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
      const middle = Math.round(image.width * .64);
      const sample = (x,y) => context.getImageData(x,y,1,1).data[0];
      return {
        straight:sample(middle,5),
        center:sample(middle,Math.floor(image.height / 2)),
        curve:sample(image.width - 5,Math.floor(image.height / 2)),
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
      assert.ok(curveShift > straightShift + 3, 'The rounded end shifts the backdrop further: ' + values);
      assert.ok(Math.abs(refracted.center - regular.center) <= 1, 'The center keeps its clarity: ' + values);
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

for (const [engine, options] of engines) {
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({ viewport:{width:1440,height:900}, colorScheme:'light', reducedMotion:'no-preference' });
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
    assert.deepEqual(await sidebar.getByRole('group').evaluateAll(groups => groups.map(group => group.getAttribute('aria-label'))),
      ['学习', '复习与记录', '管理']);
    if (engine === chromium) await assertCurvedRefraction(page, toolbar);

    for (const theme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme:theme });
      await page.waitForFunction(expected => document.documentElement.dataset.theme === expected, theme);
      const selected = sidebar.locator('[aria-current="page"]');
      const bounds = await toolbar.boundingBox();
      await assertNavigationGlass(toolbar, engine === chromium);
      await assertControlFill(selected);
      await page.evaluate(() => scrollTo({ top:280, behavior:'instant' }));
      await page.waitForFunction(() => scrollY >= 280 && document.querySelector('.local-header[data-over-content]'));
      await assertNavigationGlass(toolbar, engine === chromium);
      await assertTransparent(search);
      assert.deepEqual(await toolbar.boundingBox(), bounds);
      await page.evaluate(() => scrollTo({ top:0, behavior:'instant' }));
      await page.waitForFunction(() => !document.querySelector('.local-header[data-over-content]'));
    }

    await page.evaluate(() => {
      window.capsuleStates = [];
      new MutationObserver(() => {
        const pill = document.querySelector('.local-nav .navigation-capsule');
        if (!pill) return;
        window.capsuleStates.push({
          animated: pill.getAnimations().length > 0,
          active: getComputedStyle(document.querySelector('.local-nav a.active')).backgroundColor,
          pointer: getComputedStyle(pill).pointerEvents,
        });
      }).observe(document.body, { childList:true, subtree:true });
    });
    await sidebar.locator('a[href="#/calendar"]').click();
    await page.locator('#revision-plan-form').waitFor();
    await page.waitForFunction(() => window.capsuleStates.length > 0);
    assert.deepEqual(await page.evaluate(() => window.capsuleStates[0]),
      { animated:true, active:'rgba(0, 0, 0, 0)', pointer:'none' });
    await sidebar.locator('.navigation-capsule').waitFor({state:'detached'});
    await assertControlFill(sidebar.locator('a.active'));
    await page.goto(baseURL + '/#/');
    await page.locator('.dashboard-heading').waitFor();
    await toolbar.locator('[data-action="display-settings"]').click();
    const tint = page.locator('#display-glass');
    assert.equal(await tint.inputValue(), '20');
    const coat = () => toolbar.evaluate(el => getComputedStyle(el, '::after').backgroundColor);
    const light = await coat();
    await tint.press('End');
    assert.equal(await page.locator('#glass-value').textContent(), '100%');
    assert.notEqual(await coat(), light);
    await page.keyboard.press('Escape');
    await page.waitForFunction(async () => (await (await import('./storage.mjs')).readSavedState()).studySettings.glassTint === 100);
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
    await page.mouse.down();
    await finishTransitions(search);
    assert.notEqual(await search.evaluate(el => getComputedStyle(el).transform), 'none');
    await assertControlFill(search);
    await page.mouse.move(1, 1);
    await page.mouse.up();
    await page.emulateMedia({ reducedMotion:'reduce' });
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduced');
    assert.equal(await toolbar.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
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
      const header = await toolbar.boundingBox();
      assert.ok(header.x >= 8 && header.y >= 8 && header.x + header.width <= width - 8);
      for (const control of await toolbar.locator('.local-header-actions button:visible').all()) {
        const box = await control.boundingBox();
        assert.ok(box.width >= 44 && box.height >= 44 && box.x + box.width < header.x + header.width);
      }
    }
    const tabs = page.getByRole('navigation', { name:'快捷导航' });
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
    await assertGlassMaterial(dock, engine === chromium);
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
    await assertGlassMaterial(dock, engine === chromium);
    await assertNavigationGlass(sidebar, engine === chromium);

    await page.goto(baseURL + '/#/welcome');
    const shortcuts = page.getByRole('navigation', { name:'学习方式' });
    await shortcuts.waitFor();
    await assertNavigationGlass(shortcuts, engine === chromium);
    assert.deepEqual(await shortcuts.getByRole('link').allTextContents(), ['题库练习', '加权备考', '知识复习']);
    assert.equal(await shortcuts.locator('a > svg').count(), 3);
    if (engine === chromium) {
      const touchPage = await browser.newPage({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true });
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
