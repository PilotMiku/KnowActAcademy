import assert from 'node:assert/strict';
import { webkit, firefox } from 'playwright';
import { chromium, browserOptions, baseURL } from './browser-helpers.mjs';

const browser = await chromium.launch(browserOptions);
const secondEngine = { webkit, firefox }[process.env.ZHIXING_PEER_BROWSER];
const mobileBrowser = secondEngine ? await secondEngine.launch({headless:true}) : browser;
const errors = [];
const [desktop, phone] = await Promise.all([{width:1280,height:840},{width:375,height:812}].map(async viewport => {
  const page = await (viewport.width < 600 ? mobileBrowser : browser).newPage({ viewport });
  page.setDefaultTimeout(secondEngine ? 35000 : 15000);
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => { if (msg.type() === 'error') console.log(msg.text().slice(0,170)); });
  return page;
}));
const both = fn => Promise.all([desktop, phone].map(fn));
const action = (p, name) => p.locator('[data-action="' + name + '"]').first().click();
const next = p => p.locator('.peer-panel [data-next]').click();
const state = p => p.evaluate(async () => (await import('./storage.mjs')).readSavedState());
const cet = p => p.evaluate(async () => (await import('./peer-cet.mjs')).readCet());
const dataPage = async p => {
  await p.goto(baseURL + '/#/data');
  await p.locator('.peer-card').waitFor();
};
async function transfer(from, to, image) {
  const picture = from.locator('.peer-code[src]');
  await picture.waitFor();
  if (image) {
    const buffer = await picture.screenshot();
    await to.locator('.peer-panel input[type=file]').setInputFiles({ name:'code.png', mimeType:'image/png', buffer });
  } else {
    await to.locator('.peer-panel summary').click();
    await to.locator('.peer-panel textarea').fill(await from.locator('.peer-panel textarea').inputValue());
    await to.locator('[data-paste]').click();
  }
}
async function connect(image, invite = false) {
  await action(desktop, 'peer-create');
  if (invite) {
    await desktop.locator('.peer-code[src]').waitFor();
    const code = await desktop.locator('.peer-panel textarea').inputValue();
    const link = baseURL + '/#/data?pair=' + encodeURIComponent(code);
    await phone.goto(link);
    await phone.getByText('已识别发起码').waitFor();
    assert.equal(new URL(phone.url()).hash, '#/data');
    assert.equal(await phone.locator('.peer-panel video').count(), 0);
    await next(phone);
  } else {
    await action(phone, 'peer-scan');
    await transfer(desktop, phone, image);
  }
  await next(desktop);
  await transfer(phone, desktop, image);
  const pins = await both(p => p.locator('.peer-pin').textContent());
  assert.match(pins[0], /^\d{3} \d{3}$/);
  assert.equal(...pins);
  await both(next);
  if (invite) await both(p => p.getByText('两端已一致').waitFor());
  else await both(p => p.locator('.peer-stat').waitFor());
}
async function complete() {
  await both(next);
  await both(p => p.getByText('两端均已保存').waitFor());
  await phone.getByRole('link', {name:'继续练习', exact:true}).waitFor();
  await both(p => p.getByRole('button', { name:'完成', exact:true }).click());
}
try {
  await desktop.goto(baseURL + '/#/practice?subject=calculus&chapter=s-6b82188494c1');
  await desktop.getByRole('button', { name:/顺序练习/ }).click();
  await desktop.locator('[data-action="answer-option"][data-value="A"]').click();
  await desktop.getByRole('button', {name:'确认答案', exact:true}).click();
  await desktop.locator('.question-notes summary').click();
  await desktop.locator('[data-question-note]').fill('扫码同步测试');
  await desktop.getByRole('button', {name:'收藏题目',exact:true}).click();
  await desktop.locator('[data-note-status]').filter({hasText:'已保存'}).waitFor({ state:'attached' });
  await both(dataPage);
  await phone.evaluate(async () => {
    const { updateListeningProgress } = await import('./cet-listening-progress.mjs');
    updateListeningProgress('cet4',25,s=>{ s.time=43; s.answers[0]='C'; },'451a0a9470c043cd6e54');
    const path = new URL('./', location.href).pathname;
    localStorage.setItem('zhixing-cet-draft:'+path+':cet4','My example');
    // Deliberately exceed a single RTC frame after gzip.
    localStorage.setItem('zhixing-cet-draft:'+path+':cet6',Array.from({length:1800},()=>crypto.randomUUID()).join(' '));
    localStorage.setItem('zhixing-cet-exam:'+path+':cet4:451a0a9470c043cd6e54','{"1":"C","32":"D"}');
  });
  for (const [name, page] of Object.entries({desktop,phone})) {
    await page.screenshot({path:'artifacts/peer-'+name+'.png'});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth > innerWidth), false);
  }
  await connect(true);
  await phone.screenshot({path:'artifacts/peer-confirm.png'});
  assert.equal((await state(phone)).attempts.length,0);
  await complete();
  const a = await state(desktop), b = await state(phone);
  assert.equal(a.attempts.length,1);
  assert.deepEqual(a.attempts,b.attempts);
  assert.deepEqual(a.questionNotes,b.questionNotes);
  assert.equal(b.practice.id, a.practice.id);
  assert.equal(b.favorites.length,1);
  assert.equal((await cet(desktop))['draft:cet4'].text,'My example');
  assert.deepEqual(await cet(desktop),await cet(phone));
  await both(async p=>{ await p.reload();await p.locator('.peer-card').waitFor(); });
  const versions = () => both(p => p.evaluate(async () => (await import('./storage.mjs')).storageVersion()));
  const before = await versions();
  await connect(false, true);
  assert.deepEqual(await versions(), before, 'identical progress should not write or rotate snapshots');
  await both(p => p.getByRole('button', { name:'完成', exact:true }).click());
  await phone.goto(baseURL+'/#/practice?session=1');
  await phone.getByRole('button',{name:'取消收藏',exact:true}).first().click();
  await phone.waitForFunction(async () => (await (await import('./storage.mjs')).readSavedState()).favorites.length===0);
  await dataPage(phone);
  await connect(false);
  assert.match(await desktop.locator('.peer-stat').innerText(), /增量 · 发出 0 项/);
  assert.match(await desktop.locator('.peer-counts').innerText(), /移除收藏/);
  await complete();
  assert.equal((await state(desktop)).favorites.length,0);
  assert.equal((await state(desktop)).attempts.length,1);
  await action(desktop,'peer-history');
  await desktop.locator('[data-restore="0"]').click();
  await next(desktop);
  await desktop.locator('.peer-ok').waitFor();
  assert.deepEqual((await state(desktop)).favorites,a.favorites);
  await action(desktop,'close-dialog');
  const download = desktop.waitForEvent('download');
  await action(desktop, 'export-progress');
  const path = await (await download).path();
  await action(phone,'peer-file');
  await phone.locator('#file-input').setInputFiles(path);
  await phone.locator('.peer-counts').waitFor();
  await next(phone);
  await phone.locator('.peer-ok').waitFor();
  assert.deepEqual((await state(phone)).favorites,a.favorites);
  await action(phone,'close-dialog');
  // Changing a draft in another tab invalidates the preview and leaves both stores alone.
  await action(phone,'peer-file');
  await phone.locator('#file-input').setInputFiles(path);
  await phone.locator('.peer-panel [data-next]').waitFor();
  await phone.evaluate(() => localStorage.setItem('zhixing-cet-draft:'+new URL('./',location.href).pathname+':cet4','Keep me'));
  await next(phone);
  await phone.getByText(/四六级记录刚刚更新/).waitFor();
  assert.equal((await cet(phone))['draft:cet4'].text, 'Keep me');
  await action(phone,'close-dialog');
  await connect(false);
  await next(desktop);
  const unchanged = await versions();
  await desktop.evaluate(() => localStorage.setItem('zhixing-cet-draft:'+new URL('./',location.href).pathname+':cet4','Updated while waiting'));
  await next(phone);
  await desktop.getByText(/四六级记录刚刚更新/).waitFor();
  await phone.getByText('本机未合并').waitFor();
  assert.deepEqual(await versions(),unchanged);
  await both(p => action(p,'close-dialog'));
  await connect(false);
  await next(desktop);
  await action(phone, 'close-dialog');
  await desktop.getByText('本机未合并').waitFor();
  assert.equal((await state(desktop)).attempts.length,1);
  assert.deepEqual(errors,[]);
  console.log('QR images, peer consent, progress, resume, CET, delta, history, file merge and cancellation passed.');
} catch(error) {
  console.log('Errors', errors);
  console.log(await both(p => p.locator('#dialog').innerText({timeout:1000}).catch(()=>'closed')));
  // A blocked compositor must not hide the original assertion or timeout.
  await both(p => p.screenshot({path:'artifacts/peer-error-'+p.viewportSize().width+'.png',timeout:3000})
    .catch(e => console.warn('Diagnostic screenshot unavailable:',e.message)));
  throw error;
} finally {
  if (secondEngine) await mobileBrowser.close();
  await browser.close();
}
