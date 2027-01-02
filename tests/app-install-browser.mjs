import assert from 'node:assert/strict';
import { afterWelcome, chromium, browserOptions, baseURL } from './browser-helpers.mjs';

const browser = await chromium.launch(browserOptions);
const errors = [];
async function openPage(options = {}) {
  const page = await browser.newPage({ ...afterWelcome, reducedMotion: 'reduce', ...options });
  page.on('pageerror', error => errors.push(error.message));
  return page;
}

try {
  const page = await openPage({viewport:{width:1350,height:940}});
  await page.goto(baseURL + '/#/');
  await page.locator('.local-hero').waitFor();
  const manifestURL = await page.locator('link[rel=manifest]').evaluate(link => link.href);
  assert.equal(manifestURL, baseURL + '/manifest.webmanifest');
  const data = await (await page.request.get(manifestURL)).json();
  assert.equal(data.name, '知行学习');
  assert.equal(data.display, 'standalone');
  for (const path of [data.start_url, data.scope]) assert.equal(new URL(path, manifestURL).href, baseURL + '/');
  for (const size of [192,512]) {
    const img = data.icons.find(icon => icon.sizes === size + 'x' + size);
    const dimensions = await page.evaluate(async src => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    }, new URL(img.src, manifestURL).href);
    assert.deepEqual(dimensions, [size,size]);
  }
  const install = page.getByRole('button', {name:'通过浏览器安装'});
  // Exercise the site side of the OS prompt without installing anything on the test machine.
  async function offer(outcome) {
    assert.equal(await page.evaluate(outcome => {
      const event = new Event('beforeinstallprompt', {cancelable:true});
      event.prompt = async () => {
        if (!navigator.userActivation.isActive) throw new Error('Missing user gesture');
        window.calls = (window.calls ?? 0) + 1;
        if (outcome === 'error') throw new Error('Expired invitation');
        return {outcome};
      };
      return window.dispatchEvent(event);
    }, outcome), false);
  }

  await offer('dismissed');
  await page.locator('.local-nav').getByRole('link', {name:'关于',exact:true}).click();
  await page.getByRole('heading', {level:1, name:'关于',exact:true}).waitFor();
  const intro = await page.locator('.about-intro').boundingBox();
  const installPanel = await page.locator('.app-install').boundingBox();
  const forkPanel = await page.locator('.about-fork').boundingBox();
  assert.equal(installPanel.x, intro.x);
  const wordsPanel = await page.locator('.about-words').boundingBox();
  assert.equal(installPanel.width, intro.width);
  assert.equal(forkPanel.x, intro.x);
  assert.equal(wordsPanel.y, forkPanel.y);
  assert.equal(wordsPanel.height, forkPanel.height);
  assert.ok(Math.abs(wordsPanel.x + wordsPanel.width - intro.x - intro.width) < 1);
  for (const name of ['知行Hub · 刷题与复习', '词页 · 我的词汇书']) {
    const image = page.getByRole('heading', {name, exact:true}).locator('img');
    await image.evaluate(img => img.decode());
    assert.match(await image.getAttribute('src'), /^\.\/assets\/friends\/.+\.ico$/);
  }
  assert.equal(await page.evaluate(() => window.calls), undefined);
  await page.screenshot({ path:'artifacts/install-desktop.png', animations:'disabled' });
  await install.click();
  await page.locator('#toast').filter({hasText:'已取消安装'}).waitFor();
  await install.click();
  await page.locator('dialog .install-steps').waitFor();
  assert.equal(await page.evaluate(() => window.calls), 1);
  await page.getByRole('button',{name:'知道了'}).click();
  await offer('error');
  await install.click();
  await page.locator('dialog .install-steps').waitFor();
  await page.keyboard.press('Escape');
  await offer('accepted');
  await install.click();
  await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
  assert.equal(await page.evaluate(() => window.calls), 3);
  await page.getByRole('heading', {name:'已安装知行学习'}).waitFor();
  assert.equal(await install.count(),0);
  await page.close();

  for (const [device, userAgent, instruction] of [
    ['iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1', '添加到主屏幕'],
    ['Android', 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36', '安装并创建快捷方式'],
    ['Edge', 'Mozilla/5.0 (Windows NT 10.0) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0', '将此站点安装为应用'],
    ['Mac', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15', '添加到程序坞'],
  ]) {
    const mobile = await openPage({userAgent, viewport:{width:device === 'Android' ? 320 : 390,height:844}, colorScheme:'dark'});
    await mobile.addInitScript(() => {
      window.addEventListener('beforeinstallprompt', e => e.stopImmediatePropagation());
    });
    await mobile.goto(baseURL + '/#/account');
    await mobile.locator('.account-group a[href="#/about"]').click();
    const action = mobile.getByRole('button', {name:'通过浏览器安装'});
    await action.waitFor();
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const installBox = await action.boundingBox();
    const forkBox = await mobile.locator('.about-fork a').boundingBox();
    assert.ok(installBox.y + installBox.height < forkBox.y);
    assert.equal(forkBox.x, installBox.x);
    assert.equal(forkBox.width, installBox.width);
    const wordsBox = await mobile.locator('.about-words a').boundingBox();
    assert.equal(wordsBox.x, forkBox.x);
    assert.equal(wordsBox.width, forkBox.width);
    assert.ok(wordsBox.y > forkBox.y + forkBox.height);
    if (device === 'iPhone') await mobile.screenshot({path:'artifacts/install-phone.png',animations:'disabled'});
    await action.click();
    await mobile.locator('dialog .install-steps').filter({hasText:instruction}).waitFor();
    if (device === 'iPhone') await mobile.screenshot({path:'artifacts/install-steps.png',animations:'disabled'});
    await mobile.close();
  }
  const standalone = await openPage();
  await standalone.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value:true }));
  await standalone.goto(baseURL + '/#/about');
  await standalone.getByRole('heading',{name:'正在使用应用版'}).waitFor();
  assert.equal(await standalone.locator('[data-action="install-app"]').count(), 0);
  assert.deepEqual(errors, []);
  console.log('Install UI passed for prompt, fallback guidance, application window and icons.');
} finally {
  await browser.close();
}
