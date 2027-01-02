import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { webkit } from 'playwright';
import { afterWelcome, chromium, browserOptions, baseURL, configureGlassPage, waitForGlassMenu } from './browser-helpers.mjs';

const browsers = [[chromium,browserOptions]];
if (existsSync(webkit.executablePath())) browsers.push([webkit,{headless:true}]);

for (const [engine,options] of browsers) {
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({ ...afterWelcome, viewport:{width:390,height:844},colorScheme:'light',hasTouch:true});
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    configureGlassPage(page,8000);
    const find = s=>page.locator(s);
    const press = key=>page.keyboard.press(key);
    const click = s=>find(s).click();
    const noOverflow = async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const settings = '.local-header [data-action=display-settings]';
    const list = '.glass-popup[data-open]';
    async function chooseDisplayAction(name) {
      await click('#display-actions');
      await waitForGlassMenu(page);
      await page.getByRole('menuitem',{name,exact:true}).click();
    }
    async function assertPickerGlass(trigger) {
      for (const selector of trigger ? [trigger,list] : [list]) {
        const {filter,opacity} = await find(selector).evaluate(el => {
          const canvas = el.querySelector(':scope > canvas');
          const ready = canvas && !el.hasAttribute('data-glass-off');
          const surface = ready && el.querySelector('[data-glass-card-shadow]') || el;
          const css = getComputedStyle(surface);
          return {
            filter:css.backdropFilter || css.webkitBackdropFilter,
            opacity:ready ? Number(getComputedStyle(canvas).opacity) : null,
          };
        });
        assert.match(filter,/blur\([1-6]px\).*saturate/);
        if (opacity !== null) assert.ok(opacity>0 && opacity<1,'only the optical layer is translucent');
      }
    }
    async function assertSolidFields(selector) {
      const solid = await find(selector).evaluateAll(nodes=>nodes.length>0 && nodes.every(node=>{
        const css = getComputedStyle(node);
        return !node.querySelector('canvas') && !node.matches('[data-glass-anchor],[data-glass-ready]') &&
          (css.backdropFilter || css.webkitBackdropFilter || 'none') === 'none' && css.backgroundColor.startsWith('rgb(');
      }));
      assert.ok(solid,selector+' should have opaque backgrounds and no glass layers');
    }
    async function assertClearOutsideGlass() {
      // These boxes have their final dimensions before the lens reaches them.
      const blurred = await find(list+' :is([role=listbox],[role=menu],[data-glass-list])').evaluateAll(nodes =>
        nodes.some(node => {
          const css = getComputedStyle(node);
          return (css.backdropFilter || css.webkitBackdropFilter || 'none') !== 'none';
        }));
      assert.equal(blurred,false,'the full list must not blur the page ahead of the moving glass');
    }
    await page.goto(baseURL+'/#/');
    await find('.daily-tasks').waitFor();
    const gpu = await page.evaluate(()=>!document.documentElement.hasAttribute('data-light-effects') &&
      !!document.createElement('canvas').getContext('webgl2') && !!CanvasRenderingContext2D.prototype.roundRect);
    const tabs = find('.local-tabs');
    assert.equal((await tabs.boundingBox()).height,62);
    assert.equal((await tabs.locator('a.active svg').boundingBox()).width,28);
    for (const width of [1024,768,390,320,390]) {
      await page.setViewportSize({width,height:844});
      await noOverflow();
    }
    await click(settings);
    await find('.glass-trigger').first().waitFor();
    assert.equal(await find('.display-settings [role=combobox]').count(),5);
    if (gpu) await find('#display-theme-button[data-glass-ready]').waitFor();
    await click('#display-theme-button');
    await find(list+' [role=option]').first().waitFor();
    await assertClearOutsideGlass();
    await assertPickerGlass('#display-theme-button');
    if (gpu) {
      await page.waitForFunction(()=>{
        const p=document.querySelector('.glass-popup[data-open]');
        const c=p?.querySelector('canvas');
        return c?.style.width && !p.hasAttribute('data-glass-off') && Number(p.style.getPropertyValue('--glass-items'))>0;
      });
    }
    await press('End');
    await press('Enter');
    await find('html[data-theme=dark]').waitFor();
    assert.equal(await find('#display-theme').inputValue(),'dark');
    assert.equal(await find('#display-theme-button').textContent(),'深色');
    await click('#display-theme-button');
    await press('Escape');
    assert.ok(await find('#dialog').isVisible());
    assert.equal(await find('#display-theme-button').getAttribute('aria-expanded'),'false');
    await click('#display-font-button');
    await find(list+' [role=option]').last().click();
    assert.equal(await find('#display-font').inputValue(),'larger');
    await chooseDisplayAction('快捷键说明');
    await find('#dialog-title').filter({hasText:'切题与答题操作'}).waitFor();
    await press('Escape');
    await page.reload();
    await find('html[data-theme=dark] body[data-font-size=larger]').waitFor();
    await click(settings);
    await chooseDisplayAction('恢复默认显示');
    await find('#dialog-title').filter({hasText:'恢复默认显示'}).waitFor();
    assert.equal(await find('html').getAttribute('data-theme'),'dark');
    await click('[data-action=confirm-dialog]');
    await find('html[data-theme=light] body[data-font-size=normal]').waitFor();
    await find('#dialog').waitFor({state:'hidden'});

    await page.setViewportSize({width:1360,height:880});
    const sidebar = find('.local-nav');
    const practice = sidebar.locator('a[href="#/practice"]');
    if (gpu) {
      // The selection canvas is already attached to the hidden mobile menu.
      // Wait for the desktop track to paint before measuring drag targets.
      await find('.local-nav[data-glass-ready=track] > .glass-optics').waitFor();
      const from = await sidebar.locator('a.active').boundingBox();
      const to = await practice.boundingBox();
      await page.mouse.move(from.x+from.width/2,from.y+from.height/2);
      await page.mouse.down();
      await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:8});
      await sidebar.locator('.glass-selection').waitFor();
      assert.equal(await sidebar.locator('a.active').evaluate(a=>getComputedStyle(a).backgroundColor),'rgba(0, 0, 0, 0)');
      assert.equal(await sidebar.locator('.navigation-capsule').count(),0);
      await page.mouse.up();
    } else await practice.click();
    await find('.practice-start').waitFor();
    await practice.press('ArrowUp');
    await find('.daily-tasks').waitFor();
    await page.waitForFunction(()=>document.activeElement.matches('.local-nav a.active'));
    await press('ArrowDown');
    await find('.practice-start').waitFor();
    await page.setViewportSize({width:390,height:844});
    await assertSolidFields('.glass-select-field');
    await find('#chapter-filter').tap();
    const filter = find(list+' input');
    await filter.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('role')),'option',
      'Tapping a long picker should browse the options without starting text input');
    await assertClearOutsideGlass();
    await assertPickerGlass();
    if (gpu) await page.waitForFunction(()=>document.querySelector('.glass-popup canvas')?.style.width);
    assert.ok(await find(list+' .glass-picker-heading').count()>0);
    const chapterCount = await find('#chapter-filter').evaluate(el=>el.options.length);
    const rendered = find('#chapter-filter-list [role=option]');
    assert.ok(chapterCount>20 && await rendered.count()<18,'open only the nearby chapter options');
    await press('End');
    const lastChapter = find('#chapter-filter-list [data-highlighted]');
    assert.equal(await lastChapter.getAttribute('aria-posinset'),String(chapterCount));
    assert.equal(await lastChapter.getAttribute('id'),await filter.getAttribute('aria-activedescendant'));
    assert.ok(await lastChapter.evaluate(el=>el.offsetTop+el.offsetHeight <= el.parentElement.scrollTop+el.parentElement.clientHeight+1));
    assert.ok(await rendered.count()<18);
    await press('Home');
    assert.equal(await lastChapter.getAttribute('aria-posinset'),'1');
    await filter.tap();
    assert.equal(await filter.evaluate(el=>el===document.activeElement),true);
    await filter.fill('不存在的章节');
    await find(list+' [role=status]').filter({hasText:'没有匹配'}).waitFor();
    await filter.fill('函数');
    assert.ok(await find(list+' [role=option] strong').count()>0);
    assert.ok(await rendered.count()<18);
    await press('Escape');
    assert.equal(await find('#chapter-filter').inputValue(),'');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'chapter-filter');
    await find('.glass-popup').waitFor({state:'detached'});
    await assertSolidFields('.glass-select-field');
    await find('#chapter-filter').press('Enter');
    assert.equal(await filter.evaluate(el=>el===document.activeElement),true,'keyboard users can type immediately');
    await press('Escape');
    await find('.glass-popup').waitFor({state:'detached'});
    await find('#subject-filter').press('Enter');
    await press('ArrowDown');
    await press('Enter');
    await page.waitForURL('**/practice?subject=calculus*');
    assert.equal(await find('#subject-filter').inputValue(),'calculus');
    await page.waitForFunction(()=>document.activeElement.id==='subject-filter');
    await find('.glass-popup').waitFor({state:'detached'});
    await click('[data-action=start-practice][data-mode=sequential]');
    const group = find('.question-actions[role=toolbar]');
    await group.waitFor();
    const favorite = find('.practice-question .favorite-button');
    assert.equal(await favorite.evaluate(el=>el.offsetHeight>=44 && parseFloat(getComputedStyle(el).borderRadius)>=el.offsetHeight/2),true);
    if (gpu) {
      await find('.favorite-button[data-glass-ready]').waitFor();
      assert.equal(await favorite.locator(':scope > canvas[aria-hidden=true]').count(),1);
      const box = await favorite.boundingBox();
      await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
      await page.mouse.down();
      await page.mouse.move(page.viewportSize().width-2,box.y+box.height/2,{steps:5});
      await page.waitForFunction(()=>parseFloat(document.querySelector('.favorite-button').style.translate)>2);
      await noOverflow();
      await page.mouse.up();
      await page.waitForFunction(()=>!document.querySelector('.favorite-button').style.translate);
      assert.equal(await favorite.getAttribute('aria-pressed'),'false','releasing the pull outside the button cancels the tap');
      await find('.question-actions[data-glass-ready]').waitFor();
      assert.equal(await group.locator('canvas').count(),1);
      const alpha = await group.locator('canvas').evaluate(c=>Number(getComputedStyle(c).opacity));
      assert.ok(alpha>0 && alpha<1,'Only the shared glass surface is translucent');
      assert.equal(await group.locator('button canvas').count(),0);
    }
    assert.equal(await group.locator('button[tabindex="0"]').count(),1);
    await group.locator('[data-action=submit-answer]').press('Home');
    assert.ok(await group.locator('button[aria-disabled=true]:focus').count());
    await press('Enter');
    await press('ArrowRight');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'submit-answer');
    await find('.practice-question-more summary').tap();
    await find(list+' [role=menuitem]').first().waitFor();
    await assertClearOutsideGlass();
    await press('End');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'display-settings');
    await press('Escape');
    await find('.glass-popup').waitFor({state:'detached'});
    await click('.option[data-value=A]');
    await click('[data-action=submit-answer]');
    await find('.result-box').waitFor();
    assert.equal(await group.locator('button[tabindex="0"]').count(),1);
    await noOverflow();
    await page.goto(baseURL+'/#/');
    await find('.daily-tasks').waitFor();
    await click('.local-header .toolbar-search');
    const search = find('#global-search');
    const field = find('#dialog .glass-field');
    if (gpu) await find('#dialog .glass-field[data-glass-ready]').waitFor();
    await search.fill('函数');
    await find('.search-item').first().waitFor();
    const clear = field.locator('[data-glass-drop]');
    assert.equal(await clear.getAttribute('aria-hidden'),'false');
    if (gpu) {
      // The actual shader must leave a transparent gap between the field and its clear button.
      await page.waitForFunction(()=>{
        const c = document.querySelector('#dialog .glass-field canvas');
        const line = c.getContext('2d').getImageData(0,Math.floor(c.height/2),c.width,1).data;
        let islands=0;
        for(let i=3;i<line.length;i+=4) if (line[i]>160 && !(line[i-4]>160)) islands++;
        return islands===2;
      });
    }
    await clear.click();
    assert.equal(await search.inputValue(),'');
    assert.equal(await search.evaluate(n=>document.activeElement===n),true);
    await find('.search-item').first().waitFor({state:'detached'});
    await press('Escape');
    await page.goto(baseURL+'/#/cet?level=cet6&view=practice');
    await page.getByText('听力答题卡（25 题）',{exact:true}).click();
    const answers = find('#exam-sheet select');
    assert.equal(await answers.count(),25);
    await answers.first().scrollIntoViewIfNeeded();
    await assertSolidFields('#exam-sheet .glass-select-field');
    await answers.first().press('Enter');
    await answers.nth(1).press('Enter');
    assert.equal(await find('.glass-popup').count(),1);
    assert.equal(await answers.first().getAttribute('aria-expanded'),'false');
    assert.ok(await find('#exam-sheet canvas').count()<=1);
    await press('End');
    await press('Enter');
    assert.equal(await answers.nth(1).inputValue(),'D');
    await find('.glass-popup').waitFor({state:'detached'});
    await assertSolidFields('#exam-sheet .glass-select-field');
    await noOverflow();
    await page.goto(baseURL+'/#/quality?view=bank');
    const qualityTabs = find('.quality-tabs');
    await qualityTabs.waitFor();
    if (gpu) await find('.quality-tabs[data-glass-tabs=horizontal] > .glass-selection').waitFor({state:'attached'});
    await qualityTabs.locator('a[aria-current]').press('ArrowLeft');
    await page.waitForURL('**/quality?view=mine');
    await find('#quality-evidence').waitFor({state:'detached'});
    await press('ArrowRight');
    await page.waitForURL('**/quality?view=bank');
    for (const id of ['quality-issue','quality-evidence']) {
      const trigger = '#' + id + '-button';
      if (gpu) await find(trigger+'[data-glass-ready]').waitFor();
      await find('#'+id).press('Enter');
      await find('#'+id+'-list [role=option]').first().waitFor();
      await assertPickerGlass(trigger);
      await press('Escape');
      await find('.glass-popup').waitFor({state:'detached'});
      assert.equal(await page.evaluate(()=>document.activeElement.id),id);
    }
    await find('#quality-issue').press('Enter');
    await press('ArrowDown');
    await press('Enter');
    await page.waitForURL(url=>url.hash.includes('issue=answer'));
    await page.waitForFunction(()=>document.activeElement.id==='quality-issue');
    assert.equal(await find('#quality-issue').inputValue(),'answer');
    await find('.quality-results [data-action=question-feedback]').first().click();
    await find('#feedback-kind').press('Enter');
    await find('#feedback-kind-list').waitFor();
    await assertPickerGlass('#feedback-kind-button');
    await press('Escape');
    await find('.glass-popup').waitFor({state:'detached'});
    await press('Escape');
    await find('#dialog').waitFor({state:'hidden'});
    await noOverflow();
    await page.goto(baseURL+'/#/calendar');
    await find('.date-trigger').waitFor();
    await noOverflow();
    const title = find('#revision-title');
    await assertSolidFields('.revision-fields .glass-field');
    await click('.glass-field:has(#revision-title) [data-glass-drop]');
    assert.equal(await title.inputValue(),'');
    assert.equal(await title.evaluate(el=>el===document.activeElement),true);
    await click('#revision-plan-form button[type=submit]');
    if (gpu) {
      await find('.glass-input-error[role=alert]').waitFor();
      assert.equal(await title.getAttribute('aria-invalid'),'true');
      await noOverflow();
    }
    await title.fill('期末复习');
    assert.equal(await title.getAttribute('aria-invalid'),null);
    const date = find('#revision-exam-date');
    const original = await date.inputValue();
    const safeYear = Number((await date.getAttribute('min')).slice(0,4))+1;
    const march = safeYear+'-03-31';
    await date.fill(march);
    await click('.date-trigger');
    assert.equal(await find('.date-drums [role=spinbutton]').count(),3);
    await find('[data-reel=month] input').press('ArrowDown');
    const lastFeb = new Date(Date.UTC(safeYear,2,0)).toISOString().slice(0,10);
    assert.equal(await find('[data-reel=day] input').getAttribute('aria-valuenow'),lastFeb.slice(-2));
    await click('[data-date-confirm]');
    assert.equal(await date.inputValue(),lastFeb);
    await click('.date-trigger');
    await click('[data-days="7"]');
    await press('Escape');
    assert.equal(await date.inputValue(),lastFeb,'cancel leaves the form unchanged');
    await date.fill(safeYear+'-05-12');
    await click('.date-trigger');
    const day=find('[data-reel=day]');
    // A wheel gesture starts at the visible row, even during the intro.
    // Wait for the requested day to fill the selection window at any FPS.
    const waitForDay = value => page.waitForFunction(value=>{
      const reel = document.querySelector('[data-reel=day]');
      if (reel.querySelector('input').value !== String(value)) return false;
      const slot = reel.querySelector('[data-reel-window]');
      const item = [...slot.children].find(el=>el.textContent === value+'日');
      return item && Math.abs(item.getBoundingClientRect().top - slot.getBoundingClientRect().top) < .5;
    },value);
    await waitForDay(12);
    await day.dispatchEvent('wheel',{deltaY:60});
    await waitForDay(13);
    const r=await day.boundingBox();
    await page.mouse.move(r.x+r.width/2,r.y+r.height/2);
    await page.mouse.down();
    await page.mouse.move(r.x+r.width/2,r.y+r.height/2-84,{steps:8});
    await page.waitForTimeout(110);
    await page.mouse.up();
    await waitForDay(15);
    await click('[data-date-confirm]');
    assert.equal(await date.inputValue(),safeYear+'-05-15');
    await click('.date-trigger');
    for (const key of ['year','month','day']) await find('[data-reel='+key+'] input').press('Home');
    const min = await date.getAttribute('min');
    assert.equal(await find('[data-date-confirm]').isDisabled(),!min.endsWith('-01-01'));
    await press('Escape');
    await page.emulateMedia({reducedMotion:'reduce'});
    await find('html[data-motion=reduced]').waitFor();
    await click('.date-trigger');
    await click('[data-days="30"]');
    await click('[data-date-confirm]');
    assert.equal(await date.inputValue(),original);
    await page.setViewportSize({width:320,height:640});
    await click(settings);
    await click('#display-theme-button');
    await assertPickerGlass('#display-theme-button');
    await find(list+'[data-glass-off] [role=option]').nth(1).click();
    assert.equal(await find('#display-theme').inputValue(),'light');
    await noOverflow();
    assert.deepEqual(errors,[]);
    console.log(engine.name(),'sidebar drag, selects, button group, menus, settings, search, date wheels and reduced motion passed');
  } finally {
    await browser.close();
  }
}
