import assert from 'node:assert/strict';
import { afterWelcome, chromium, browserOptions, baseURL } from './browser-helpers.mjs';

const browser = await chromium.launch(browserOptions);
try {
  const page = await browser.newPage({ ...afterWelcome, viewport:{width:390,height:844}});
  page.setDefaultTimeout(12000);
  await page.goto(baseURL + '/#/cet?level=cet6&view=papers');
  const recent = page.locator('[data-date="2026.12"]');
  await recent.locator(':scope > summary').click();
  const panel = recent.locator('.cet6-audio');
  if (!process.env.CET_LIVE) await page.route('https://player.bilibili.com/**', r => r.fulfill({body:'',contentType:'text/html'}));
  await panel.locator('[data-cid]').click();
  const frame = panel.locator('iframe');
  assert.match(await frame.getAttribute('src'),/cid=44580014192/);
  if (process.env.CET_LIVE) {
    const video = frame.contentFrame().locator('video').first();
    await video.waitFor({state:'attached',timeout:25000});
    await page.waitForTimeout(4000);
    if (await video.evaluate(v => v.paused)) await video.evaluate(v => v.play());
    await page.waitForTimeout(3000);
    const result = await video.evaluate(v => [v.duration,v.currentTime,v.muted,v.volume]);
    console.log('Online', result);
    assert.ok(result[0] === 1622 && result[1] > 0);
  }
  await panel.getByText('关闭播放器').click();
  assert.equal(await frame.count(),0);
  await panel.locator('input[type=file]').setInputFiles('dist/cet-papers/cet6/202303.m4a');
  await panel.locator('.cet-play').click();
  await page.waitForFunction(() => document.querySelector('.cet6-file audio')?.currentTime > 0.1);
  await recent.locator(':scope > summary').click();
  await page.waitForFunction(() => document.querySelector('.cet6-file audio').paused);
  await page.goto(baseURL + '/#/cet?level=cet6&view=listening');
  const tracks = page.locator('.cet6-archive audio');
  await tracks.first().waitFor({state:'attached'});
  assert.equal(await tracks.count(),9);
  for (const track of await tracks.all()) {
    const box = track.locator('..');
    await track.evaluate(v => {v.closest('details').open=true;});
    await box.locator('select').selectOption('1.5');
    await box.locator('button').click();
    await page.waitForFunction(v => v.currentTime > 0.1, await track.elementHandle());
    assert.ok(await track.evaluate(v=>v.duration>1100 && v.playbackRate===1.5));
    await box.locator('button').click();
    await box.locator('input').fill('65');
    await page.waitForFunction(v=>!v.seeking && Math.abs(v.currentTime-65)<1,await track.elementHandle());
    await box.locator('button').click();
    await page.waitForFunction(v => v.currentTime > 65.1, await track.elementHandle());
    await box.locator('button').click();
    console.log('Verified',await track.getAttribute('src'));
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
} finally { await browser.close(); }
