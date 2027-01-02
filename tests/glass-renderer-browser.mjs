import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { webkit } from 'playwright';
import { afterWelcome, chromium, browserOptions, baseURL, configureGlassPage, softwareWebGL } from './browser-helpers.mjs';
import { optionImageQuestion } from './figure-questions.mjs';

const engines = [[chromium, browserOptions]];
if (existsSync(webkit.executablePath())) engines.push([webkit, { headless:true }]);

for (const [engine, options] of engines) {
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({ ...afterWelcome, viewport:{width:390,height:844}});
    configureGlassPage(page);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      window.hasGPU = !!document.createElement('canvas').getContext('webgl2');
      if (!window.hasGPU) return;
      window.draws = 0;
      window.engines = new Set();
      const paint = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function(...args) {
        paint.apply(this,args);
        if (window.watch && this.canvas.matches(window.watch)) window.pageDraws++;
        // On software WebGL the copy to a visible canvas can finish long
        // after drawArrays returned. Measure quiet time from that copy too.
        if (this.canvas.isConnected) window.lastDraw = performance.now();
      };
      const gl = WebGL2RenderingContext.prototype;
      const { viewport, drawArrays } = gl;
      // The engine warms each shader once in a 1x1 viewport, sometimes
      // after the page settles. Repeated draws still count, at any size.
      const pixel = new WeakSet(), warmed = new WeakSet();
      gl.viewport = function(x,y,w,h) {
        if (w === 1 && h === 1) pixel.add(this);
        else pixel.delete(this);
        viewport.call(this,x,y,w,h);
      };
      gl.drawArrays = function(...args) {
        drawArrays.apply(this,args);
        window.engines.add(this);
        if (pixel.has(this)) {
          const program = this.getParameter(this.CURRENT_PROGRAM);
          if (program && !warmed.has(program)) {
            warmed.add(program);
            return;
          }
        }
        window.draws++;
        window.lastDraw = performance.now();
      };
    });
    await page.goto(baseURL + '/#/practice');
    await page.locator('.practice-start').waitFor();
    const active = await page.evaluate(() => window.hasGPU && !document.documentElement.hasAttribute('data-light-effects'));
    if (softwareWebGL && engine === chromium) assert.ok(active,'The dedicated graphics job must run WebGL2');
    if (active) {
      await page.waitForFunction(() => document.querySelectorAll(':is(.local-header,.local-tabs)[data-glass-ready]').length === 2);
      assert.equal(await page.evaluate(() => window.engines.size),1,'one WebGL2 context for every surface');
      for (const bar of ['.local-header','.local-tabs']) {
        const canvas = page.locator(bar + ' .glass-optics');
        const [corner, rim, face, opacity] = await canvas.evaluate(el => {
          const ctx = el.getContext('2d');
          const alpha = (x,y) => ctx.getImageData(x,y,1,1).data[3];
          return [alpha(0,0),alpha(el.width/2,2),alpha(el.width/2,el.height/2),Number(getComputedStyle(el).opacity)];
        });
        assert.ok(corner < 60 && rim > 200 && face > 200, 'The bar is a painted capsule');
        assert.ok(Math.abs(opacity - (bar === '.local-header' ? .8 : .55)) < .001, bar + ' glass opacity ' + opacity);
        assert.equal(await page.locator(bar).evaluate(el => getComputedStyle(el).opacity),'1');
        assert.equal(await canvas.evaluate(el => getComputedStyle(el).pointerEvents),'none');
      }
      await page.locator('#subject-filter-button').waitFor();
      assert.equal(await page.locator('.practice-start .glass-select-field canvas').count(),0);
      const tabs = page.locator('.local-tabs');
      assert.ok(await tabs.evaluate(el=>{
        const current = el.querySelector('a.active'), other = el.querySelector('a:not(.active)');
        return getComputedStyle(current).color !== getComputedStyle(other).color;
      }),'the active tab keeps its accent even without a transparency media query');
      const rootStyle = () => page.locator('html').getAttribute('style');
      const beforeFocus = await rootStyle();
      await tabs.locator('a').first().focus();
      assert.equal(await rootStyle(),beforeFocus,'focusing a link should not invalidate every glass surface');
      // Reflection updates can be deferred by 400ms and fade for 600ms.
      // A route's panel-in animation refreshes the backdrop at its end.
      // Start a fresh observation after that and the selection have settled.
      const waitForIdle = () => page.waitForFunction(() => {
        if (document.querySelector('[data-glass-moving],[data-glass-scrolling],[data-glass-coasting]') ||
            document.getAnimations().some(a => a.animationName === 'panel-in')) {
          window.quietSince = 0;
          return false;
        }
        const now = performance.now();
        if (!window.quietSince || window.lastDraw > window.quietSince) {
          window.quietSince = now;
          window.quietFrames = 0;
        }
        if (++window.quietFrames < 3 || now - window.quietSince < 600) return false;
        window.quietSince = 0;
        return true;
      });
      await waitForIdle();
      const count = await page.evaluate(() => window.draws);
      // A delayed notification without any geometry change is still idle.
      await page.evaluate(() => window.dispatchEvent(new Event('resize')));
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await page.waitForTimeout(350);
      assert.equal(await page.evaluate(() => window.draws),count,'no continuous rendering while idle');
      await page.emulateMedia({colorScheme:'dark'});
      await page.waitForFunction(before => window.draws > before,count);
      const surfaces = await page.evaluateHandle(() =>
        [...document.querySelectorAll(':is(.local-header,.local-tabs) > .glass-optics')]);
      const first = await tabs.locator('a').first().boundingBox();
      const last = await tabs.locator('a').last().boundingBox();
      const y = first.y+first.height/2;
      await page.mouse.move(first.x+first.width/2,y);
      await page.mouse.down();
      await tabs.locator('.glass-selection').waitFor();
      await page.mouse.move(last.x+last.width+8,y,{steps:6});
      await page.waitForFunction(() => parseFloat(document.querySelector('.local-tabs').style.scale) > 1.02);
      assert.equal(await tabs.locator('.glass-selection').evaluate(el => getComputedStyle(el).pointerEvents),'none');
      await page.mouse.up();
      await page.waitForURL('**/#/account');
      await tabs.locator('.glass-selection').waitFor({state:'detached'});
      assert.equal(await tabs.evaluate(el => el.style.scale),'');
      assert.ok(await surfaces.evaluate(nodes => nodes.length === 2 && nodes.every(el => el.isConnected)),
        'the header and tab bar keep their glass canvases across navigation');
      await surfaces.dispose();
      assert.equal(await page.evaluate(() => window.engines.size),1);
      await page.setViewportSize({width:1280,height:800});
      await page.locator('.local-tabs .glass-optics').waitFor({state:'detached'});
      await page.locator('.local-header .glass-optics').waitFor();
      await page.locator('.local-nav a[href="#/"]').click();
      await page.locator('.course-tabs').waitFor();
      assert.equal(await page.locator(':is(.daily-tasks,.learning-guide,.chapter-card) > canvas,.course-tabs > canvas:not(.glass-selection)').count(),0);
      const courses = page.locator('.course-tabs[data-glass-tabs]');
      const courseLens = courses.locator('> canvas.glass-selection');
      await courseLens.waitFor({state:'attached'});
      assert.equal(await courseLens.isVisible(),false);
      await courses.scrollIntoViewIfNeeded();
      const [calculus, linear] = await courses.locator('a').evaluateAll(links => links.map(link => {
        const box = link.getBoundingClientRect();
        return [box.x+box.width/2,box.y+box.height/2];
      }));
      await page.mouse.move(...calculus);
      await page.mouse.down();
      await page.mouse.move(...linear,{steps:10});
      await courseLens.waitFor();
      await page.mouse.up();
      await courses.locator('a[aria-current][href*="subject=linear"]').waitFor();
      await courseLens.waitFor({state:'hidden'});
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      const card = await page.locator('.daily-tasks').boundingBox();
      await page.mouse.move(card.x+42,card.y+55);
      await waitForIdle();
      await page.evaluate(() => {
        window.pageDraws = 0;
        window.watch = ':is(.local-nav,.local-header,.course-tabs) > .glass-optics';
      });
      await page.mouse.move(card.x+card.width*.6,card.y+70,{steps:12});
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
      assert.equal(await page.evaluate(()=>pageDraws),0,'moving across a card should not repaint the navigation');
      // Count actual uploads against frames presented, independent of the
      // machine's refresh rate. The glass must move even on a cache hit.
      const scroll = await page.evaluate(async () => {
        const frame = () => new Promise(requestAnimationFrame);
        const gl = WebGL2RenderingContext.prototype;
        const upload = gl.texSubImage2D;
        let uploads = 0;
        gl.texSubImage2D = function(...args) {
          uploads++;
          return upload.apply(this,args);
        };
        window.watch = ':is(.local-nav,.local-header) > .glass-optics';
        window.pageDraws = 0;
        try {
          for (let top=24; top<=112; top+=4) {
            scrollTo({top,behavior:'instant'});
            await frame();
          }
          await frame();
          return {uploads,draws:window.pageDraws};
        } finally {
          gl.texSubImage2D = upload;
          scrollTo({top:0,behavior:'instant'});
        }
      });
      assert.ok(scroll.draws > 1 && scroll.uploads < scroll.draws,
        'scrolling should reuse uploaded glass backdrops '+JSON.stringify(scroll));
      await page.waitForFunction(()=>!document.querySelector('[data-glass-scrolling]'));
      // A fling switches to native blur. Count copies to the actual visible
      // canvases so the check is independent of the software GPU's frame rate.
      const fling = await page.evaluate(async () => {
        const app = document.querySelector('#app');
        const header = app.querySelector('.local-header');
        const frame = () => new Promise(requestAnimationFrame);
        for (let top=20; top<=200; top+=20) {
          scrollTo({top,behavior:'instant'});
          await frame();
          if (top === 80) window.pageDraws = 0;
        }
        const style = getComputedStyle(header);
        return {active:app.hasAttribute('data-glass-coasting'),draws:window.pageDraws,
          filter:style.backdropFilter || style.webkitBackdropFilter};
      });
      assert.ok(fling.active && fling.draws === 0,'no navigation canvas copies mid-fling '+JSON.stringify(fling));
      assert.match(fling.filter,/blur\(/);
      assert.doesNotMatch(fling.filter,/url\(/);
      await page.waitForFunction(()=>!document.querySelector('[data-glass-coasting]') && pageDraws > 0);
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      await page.locator('.local-nav a[href="#/practice"]').click();
      const picker = await page.locator('#chapter-filter-button').elementHandle();
      await page.mouse.move(30,90);
      await waitForIdle();
      await page.evaluate(() => {
        window.watch = '.glass-picker > canvas';
        window.pageDraws = 0;
      });
      await page.mouse.move(800,90,{steps:10});
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
      assert.equal(await page.evaluate(()=>pageDraws),0,'closed pickers ignore distant pointer movement');
      await page.evaluate(()=>{
        const el = document.querySelector('.practice-start');
        window.backgroundMotion = el.animate([{opacity:1},{opacity:.98}],{duration:10000,iterations:Infinity});
      });
      await page.locator('.local-header [data-action="display-settings"]').click();
      await page.locator('#display-theme-button[data-glass-ready]').waitFor();
      assert.equal(await page.evaluate(()=>backgroundMotion.playState),'paused');
      assert.equal(await picker.evaluate(c=>c.isConnected && !c.querySelector('canvas')),true,'background retains the plain selector');
      const before = await page.evaluate(()=>{
        window.pageDraws = 0;
        window.watch = '#app canvas';
        return scrollY;
      });
      await page.mouse.move(30,100);
      await page.mouse.wheel(0,450);
      await page.mouse.move(345,450,{steps:10});
      await page.locator('#display-glass').press('ArrowRight');
      assert.equal(await page.evaluate(()=>scrollY),before,'wheel outside settings leaves the page in place');
      assert.equal(await page.evaluate(()=>pageDraws),0,'settings do not repaint the retained page');
      await page.keyboard.press('Escape');
      await page.waitForFunction(()=>backgroundMotion.playState==='running' && !document.querySelector('#dialog').open);
      // Plain selectors have no saved texture to redraw on dismissal. The
      // next scroll must resume updating the visible navigation surfaces.
      await page.evaluate(()=>{ window.pageDraws=0; scrollBy({top:80,behavior:'instant'}); });
      await page.waitForFunction(()=>pageDraws>0);
      assert.equal(await picker.evaluate(c=>c.isConnected && !c.querySelector('canvas')),true);
      await picker.dispose();
      await page.evaluate(()=>{window.watch=null; backgroundMotion.cancel()});
      // The image viewer shares the settings lens, but its range is 50–300.
      const sample = optionImageQuestion();
      await page.goto(baseURL + '/#/practice?q=' + encodeURIComponent(sample.sourceLabel));
      await page.locator(`[data-action="practice-one"][data-id="${sample.id}"]`).click();
      await page.locator('[data-action=view-question-images]').first().click();
      const zoom = page.locator('#image-zoom');
      const track = page.locator('.image-zoom-controls .glass-range[data-glass-ready=slider]');
      await track.waitFor();
      assert.equal(await track.locator('canvas').count(),1);
      assert.equal(await page.evaluate(()=>window.engines.size),1,'zoom reuses the existing graphics context');
      const settled = async percent => {
        await page.waitForFunction(value => {
          const host = document.querySelector('.image-zoom-controls .glass-range');
          // Only the lens is inset. The fill still reaches both ends.
          const x = host.clientWidth * (value - 50) / 250;
          return document.querySelector('#image-zoom-value').textContent === value + '%' &&
            Math.abs(parseFloat(host.style.getPropertyValue('--fill')) - x) < 1;
        },percent);
      };
      await settled(100);
      await zoom.press('Home');
      await settled(50);
      await zoom.press('End');
      await settled(300);
      await page.locator('[data-action=reset-image-zoom]').click();
      await settled(100);
      const rect = await zoom.boundingBox();
      const lens = await track.locator('canvas').elementHandle();
      // Count opaque rows in the actual lens, excluding its soft shadow.
      // A working range input alone cannot verify the press animation.
      const lensSize = held => page.waitForFunction(({lens,held}) => {
        const {width,height} = lens;
        const data = lens.getContext('2d').getImageData(0,0,width,height).data;
        let top = height, bottom = 0;
        for (let y = 0; y < height; y++) {
          if (data[4 * (y * width + Math.floor(width / 2)) + 3] < 200) continue;
          top = Math.min(top,y);
          bottom = y;
        }
        const size = (bottom - top + 1) * lens.clientHeight / height;
        return held ? size > 38 : size > 20 && size < 30;
      }, {lens,held});
      await lensSize(false);
      // Press off-centre, still inside the white pill. A native track jump
      // here would change the zoom before the drag even started.
      const grab = rect.x + rect.width * .2 - 18;
      await page.mouse.move(grab,rect.y + rect.height / 2);
      await page.mouse.down();
      await lensSize(true);
      assert.equal(await zoom.inputValue(), '100');
      await page.mouse.move(grab + rect.width * .6,rect.y + rect.height / 2,{steps:8});
      await page.mouse.up();
      const percent = Number(await zoom.inputValue());
      assert.equal(percent,250);
      await settled(percent);
      await lensSize(false);
      assert.ok(Math.abs((await zoom.boundingBox()).y - rect.y) < 1, 'the slider stays under the pointer while zooming');
      assert.equal(await zoom.getAttribute('aria-valuetext'), percent + '%');
      await page.waitForFunction(value => {
        const digits = document.querySelectorAll('.image-zoom-reading .t-reel-digit');
        return [...digits].filter(el => el.style.opacity === '1').map(el => el.textContent).join('') === String(value);
      }, percent);
      await waitForIdle();
      await page.evaluate(()=>{window.watch='.image-zoom-controls canvas';window.pageDraws=0;});
      await page.waitForTimeout(350);
      assert.equal(await page.evaluate(()=>pageDraws),0,'the resting lens stops painting');
      await page.keyboard.press('Escape');
      await track.waitFor({state:'detached'});
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.waitForFunction(() => !document.querySelector('.glass-optics,[data-glass-ready]'));
      await page.emulateMedia({reducedMotion:'no-preference'});
      await page.locator('.local-header[data-glass-ready]').waitFor();
      const simulated = await page.evaluate(() => {
        const ext = [...window.engines][0].getExtension('WEBGL_lose_context');
        ext?.loseContext();
        return !!ext;
      });
      if (simulated) {
        await page.waitForFunction(() => !document.querySelector('.glass-optics,[data-glass-ready]'));
        // Opening a question adds a resume button in place of the home
        // droplet. The welcome page always has a drop action.
        await page.goto(baseURL + '/#/welcome');
        await page.locator('.welcome-enter .drop-glass').waitFor();
        assert.equal(await page.locator('.glass-optics').count(),0,'a lost context stays on CSS across routes');
      }
    } else {
      console.log(engine.name(), 'WebGL unavailable, testing CSS fallback only');
    }
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(kind,...args) {
        return kind.startsWith('webgl') ? null : get.call(this,kind,...args);
      };
    });
    await page.setViewportSize({width:390,height:844});
    await page.goto(baseURL + '/#/practice');
    await page.reload();
    await page.locator('.practice-start').waitFor();
    const tabs = page.locator('.local-tabs');
    await tabs.locator('a').last().click();
    await page.waitForURL('**/#/account');
    await page.locator('.account-groups').waitFor();
    assert.equal(await page.locator('.glass-optics').count(),0);
    assert.match(await tabs.evaluate(el => getComputedStyle(el).backdropFilter || getComputedStyle(el).webkitBackdropFilter),/blur/);
    await tabs.locator('a').first().click();
    await page.locator(active ? '.daily-tasks [data-action=resume-practice]' : '.daily-tasks .drop-glass').waitFor();
    await page.locator('.local-header [data-action="display-settings"]').click();
    const input = page.locator('#display-glass');
    await input.press('End');
    assert.equal(await input.inputValue(),'100','the native slider still works without WebGL2');
    assert.equal(await page.locator('.glass-optics').count(),0);
    await page.keyboard.press('Escape');
    await page.emulateMedia({contrast:'more'});
    await page.waitForFunction(()=>{
      const header = document.querySelector('.local-header');
      const style = getComputedStyle(header);
      return !header.style.getPropertyValue('--glass-lens') &&
        (style.backdropFilter || style.webkitBackdropFilter) === 'none' &&
        style.backgroundColor !== 'rgba(0, 0, 0, 0)';
    });
    await page.emulateMedia({contrast:'no-preference'});
    await page.addInitScript(()=>Object.defineProperty(navigator,'hardwareConcurrency',{value:2}));
    await page.reload();
    await page.locator('html[data-light-effects] .local-header').waitFor();
    assert.equal(await page.locator('.glass-optics,filter[id^="glass-lens-"]:not(#glass-lens-template)').count(),0);
    assert.match(await tabs.evaluate(el => getComputedStyle(el).backdropFilter || getComputedStyle(el).webkitBackdropFilter),/blur\(5px\)/);
    assert.deepEqual(errors,[]);
    console.log(engine.name(), 'navigation renderer checks passed');
  } finally {
    await browser.close();
  }
}
