import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { webkit } from 'playwright';
import { chromium, browserOptions, baseURL } from './browser-helpers.mjs';

const engines = [[chromium, browserOptions]];
if (existsSync(webkit.executablePath())) engines.push([webkit, { headless:true }]);

for (const [engine, options] of engines) {
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({viewport:{width:390,height:844}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      window.hasGPU = !!document.createElement('canvas').getContext('webgl');
      if (!window.hasGPU) return;
      window.draws = 0;
      const draw = WebGLRenderingContext.prototype.drawArrays;
      WebGLRenderingContext.prototype.drawArrays = function(...args) {
        draw.apply(this,args);
        if (!this.canvas.matches('.glass-optics')) return;
        window.draws++;
        const pixel = new Uint8Array(4);
        this.readPixels(15,4,1,1,this.RGBA,this.UNSIGNED_BYTE,pixel);
        this.canvas.dataset.rimAlpha = pixel[3];
      };
    });
    await page.goto(baseURL + '/#/practice');
    await page.locator('.practice-start').waitFor();
    if (await page.evaluate(() => window.hasGPU)) {
      await page.waitForFunction(() => document.querySelectorAll('.glass-optics[data-rim-alpha]').length === 2);
      for (const bar of ['.local-header','.local-tabs']) {
        const canvas = page.locator(bar + ' .glass-optics');
        assert.ok(Number(await canvas.getAttribute('data-rim-alpha')) > 0);
        assert.equal(await canvas.evaluate(el => getComputedStyle(el).pointerEvents),'none');
      }
      await page.waitForTimeout(500);
      const count = await page.evaluate(() => window.draws);
      // A delayed notification without any geometry change is still idle.
      await page.evaluate(() => window.dispatchEvent(new Event('resize')));
      await page.waitForTimeout(350);
      assert.equal(await page.evaluate(() => window.draws),count,'no continuous rendering while idle');
      await page.emulateMedia({colorScheme:'dark'});
      await page.waitForFunction(before => window.draws > before,count);
      await page.setViewportSize({width:1280,height:800});
      await page.locator('.local-tabs .glass-optics').waitFor({state:'detached'});
      await page.locator('.local-header .glass-optics').waitFor();
    } else {
      console.log(engine.name(), 'WebGL unavailable, testing CSS fallback only');
    }
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(kind,...args) {
        return kind === 'webgl' ? null : get.call(this,kind,...args);
      };
    });
    await page.setViewportSize({width:390,height:844});
    await page.reload();
    await page.locator('.practice-start').waitFor();
    const tabs = page.locator('.local-tabs');
    await tabs.locator('a').last().click();
    await page.waitForURL('**/#/account');
    assert.equal(await page.locator('.glass-optics').count(),0);
    assert.match(await tabs.evaluate(el => getComputedStyle(el).backdropFilter || getComputedStyle(el).webkitBackdropFilter),/blur/);
    assert.deepEqual(errors,[]);
    console.log(engine.name(), 'navigation renderer checks passed');
  } finally {
    await browser.close();
  }
}
