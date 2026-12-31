import assert from 'node:assert/strict';
import { webkit } from 'playwright';
import { afterWelcome, chromium, browserOptions, baseURL } from './browser-helpers.mjs';

for (const [engine, options] of [[chromium,browserOptions],[webkit,{headless:true}]]) {
  const browser = await engine.launch(options), errors = [];
  try {
    const page = await browser.newPage({ ...afterWelcome, viewport:{width:390,height:844}});
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/scroll-fixture', route => route.fulfill({contentType:'text/html',body:'<!doctype html><style>body{margin:0;overflow-anchor:none}</style><main id="list" style="height:1200px">题目列表</main>'}));
    await page.goto(baseURL+'/scroll-fixture');
    await page.evaluate(async moduleURL => {
      const {restoreListPosition} = await import(moduleURL);
      window.beginRestore = y => {
        const root = document.querySelector('#list');
        window.layoutAnimation = root.animate([{opacity:.99},{opacity:1}],{duration:1000});
        window.layoutAnimation.pause();
        restoreListPosition(root,{hash:location.hash,y});
      };
      window.nextFrames = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    },baseURL+'/list-position.mjs');
    await page.evaluate(async () => { beginRestore(1800); await nextFrames(); });
    assert.ok(await page.evaluate(()=>scrollY<1800),'the short initial layout clamps the first restore');
    await page.evaluate(()=>{
      document.querySelector('#list').style.height='4000px';
      layoutAnimation.finish();
    });
    await page.waitForFunction(()=>Math.abs(scrollY-1800)<2 && document.querySelector('#list').style.overflowAnchor==='');
    await page.evaluate(async()=>{scrollTo(0,900);await nextFrames();});
    assert.equal(await page.evaluate(()=>scrollY),900,'settled restoration releases the scroll position');

    for(const input of ['wheel','pointerdown','touchstart','keydown']) {
      await page.evaluate(async input=>{
        beginRestore(1800);await nextFrames();
        window.dispatchEvent(new Event(input));
        scrollTo(0,600);
        layoutAnimation.finish();await nextFrames();
      },input);
      assert.equal(await page.evaluate(()=>scrollY),600,`${input} hands control back to the user`);
      assert.equal(await page.locator('#list').evaluate(el=>el.style.overflowAnchor),'');
    }
    await page.evaluate(async()=>{
      beginRestore(1800);await nextFrames();
      history.replaceState(null,'','#other-page');
      scrollTo(0,400);layoutAnimation.finish();await nextFrames();
    });
    assert.equal(await page.evaluate(()=>scrollY),400,'leaving the saved route cancels a pending restore');
    const restored = await page.evaluate(async moduleURL => {
      const {createPagePositions} = await import(moduleURL);
      const nav = document.createElement('nav');
      nav.className = 'local-nav open';
      nav.innerHTML = '<div class="local-nav-content" style="height:100px;overflow:auto;padding-bottom:6px"><div style="height:200px"></div></div>';
      document.body.append(nav);
      const menu = nav.firstChild, positions = createPagePositions(nav);
      const restore = y => {
        menu.scrollTop = y;
        positions.rememberSidebar();
        menu.scrollTop = 0;
        positions.restoreSidebar();
        return menu.scrollTop;
      };
      const end = menu.scrollHeight - menu.clientHeight;
      const result = [restore(0),restore(42),restore(end-6),restore(end)];
      nav.remove();
      return result;
    },baseURL+'/list-position.mjs');
    assert.deepEqual(restored,[0,42,100,100],'preserve interior positions and the padded mobile menu end');
    await page.setViewportSize({width:1280,height:540});
    await page.goto(baseURL+'/#/');
    await page.locator('.course-tabs').waitFor();
    await page.evaluate(async () => {
      const tabs = document.querySelector('.course-tabs');
      await Promise.all(tabs.getAnimations().map(a => a.finished));
      const top = tabs.getBoundingClientRect().top + scrollY;
      scrollTo({top:top-140, behavior:'instant'});
      const y = scrollY;
      const before = tabs.getBoundingClientRect().top;
      window.subjectJumps = [];
      function check() {
        if (!tabs.isConnected || Math.abs(scrollY-y) > 1 || Math.abs(tabs.getBoundingClientRect().top-before) > 1)
          window.subjectJumps.push({y:scrollY, top:tabs.getBoundingClientRect().top});
        window.subjectFrame = requestAnimationFrame(check);
      }
      check();
    });
    for (const subject of ['linear','chemistry','calculus']) {
      const link = page.locator(`.course-tab[href="#/?subject=${subject}"]`);
      await link.evaluate(el => el.focus({preventScroll:true}));
      await page.keyboard.press('Enter');
      await page.locator(`.course-tab.active[href="#/?subject=${subject}"]`).waitFor();
      assert.ok(await link.evaluate(el => el === document.activeElement));
      assert.ok(await page.locator('.chapter-title').first().evaluate((el,id) => el.hash.includes('subject='+id), subject));
    }
    await page.goBack();
    await page.locator('.course-tab.active[href*="chemistry"]').waitFor();
    await page.locator('.course-tabs .navigation-capsule').waitFor({state:'detached'});
    assert.deepEqual(await page.evaluate(() => {
      cancelAnimationFrame(window.subjectFrame);
      return window.subjectJumps;
    }), [], 'Changing subjects and going back keep the same tab strip in place on every frame');
    await page.goto(baseURL+'/#/practice');
    const sidebar = page.locator('.local-nav-content');
    await page.locator('#subject-filter').waitFor();
    await sidebar.evaluate(node => { node.scrollTop = node.scrollHeight; });
    const top = await sidebar.evaluate(node => node.scrollTop);
    assert.ok(top > 0);
    await sidebar.locator('a[href="#/data"]').click();
    await sidebar.locator('a.active[href="#/data"]').waitFor();
    assert.equal(await sidebar.evaluate(node => node.scrollTop), top);
    await sidebar.locator('a[href="#/practice"]').click();
    await page.locator('#subject-filter').waitFor();
    await page.evaluate(() => window.scrollTo(0, 120));
    await page.locator('#subject-filter').selectOption('calculus');
    await page.waitForURL('**/practice?subject=calculus');
    await page.waitForFunction(() => document.querySelector('#chapter-filter optgroup'));
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.ok(Math.abs(await page.evaluate(() => scrollY) - 120) < 2);
    await sidebar.locator('a[href="#/stats"]').click();
    await sidebar.locator('a.active[href="#/stats"]').waitFor();
    await sidebar.locator('a[href="#/practice"]').click();
    await page.waitForFunction(() => document.querySelector('#subject-filter')?.value === 'calculus' && Math.abs(scrollY-120)<2);
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#subject-filter')?.value === 'calculus' && Math.abs(scrollY-120)<2);
    await page.setViewportSize({width:390,height:440});
    const menu = page.locator('[data-action="toggle-menu"]');
    const openMenu = async () => {
      await menu.click();
      await sidebar.waitFor();
      await sidebar.evaluate(node => Promise.allSettled(node.parentElement.getAnimations().map(a => a.finished)));
    };
    await openMenu();
    await sidebar.evaluate(node => { node.scrollTop = node.scrollHeight; });
    const mobileTop = await sidebar.evaluate(node => node.scrollTop);
    assert.ok(mobileTop > 0);
    await sidebar.locator('.nav-submenu[aria-label="管理"]').click();
    await sidebar.locator('a[href="#/quality"]').click();
    await page.waitForURL('**/#/quality');
    await openMenu();
    assert.equal(await sidebar.evaluate(node => node.scrollTop), mobileTop);
    assert.deepEqual(errors,[]);
    console.log(`List return position passed: ${engine.name()}, delayed layout, settled release, user input and route cancellation.`);
  } finally { await browser.close(); }
}
