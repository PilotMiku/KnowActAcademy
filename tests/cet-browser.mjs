import assert from 'node:assert/strict';
import { chromium, browserOptions, baseURL } from './browser-helpers.mjs';

const browser = await chromium.launch(browserOptions);
try {
  const page = await browser.newPage({ viewport: {width:390, height:844} });
  await page.goto(baseURL + '/cet.html#cet6');
  await page.waitForURL('**/#/cet?level=cet6&view=practice');
  for (const [label,expected] of [['阅读真题试卷','Writing'],['阅读作文范文、听力原文与解析','OCR 转写']]) {
    const opened = page.waitForEvent('popup');
    await page.getByRole('link',{name:label,exact:true}).click();
    const doc = await opened;
    await doc.locator('.cet-document .cet-pages').getByText(expected,{exact:false}).first().waitFor();
    assert.match(doc.url(),/doc=[a-f0-9]{20}/);
    await doc.close();
  }
  const first = page.locator('.cet-player').first();
  await first.locator('select').selectOption('1.5');
  await first.locator('button').click();
  await page.waitForFunction(() => document.querySelector('.cet-player audio').currentTime > 0.1);
  assert.equal(await first.locator('audio').evaluate(a=>a.playbackRate),1.5);
  await first.locator('button').click();
  await first.locator('input').fill('60');
  assert.ok(Math.abs(await first.locator('audio').evaluate(a=>a.currentTime)-60)<1);
  await page.getByText('听力答题卡（25 题）',{exact:true}).click();
  for (const [i,key] of [...'ACABDCDBABBDCCADCBACBADDA'].entries())
    await page.locator('#exam-sheet select').nth(i).selectOption(key);
  await page.locator('#exam-sheet button').first().click();
  assert.match(await page.locator('#exam-sheet [role=status]').innerText(),/25 \/ 25/);
  await page.locator('.cet-views').getByText('历年真题').click();
  await page.getByLabel('真题年份').selectOption('2024');
  assert.equal(await page.locator('[data-date]:visible').count(),2);
  await page.locator('[data-date="2024.12"] > summary').click();
  const tracks = page.locator('[data-date="2024.12"] .cet-player');
  await tracks.first().waitFor();
  assert.equal(await tracks.count(),2);
  await page.locator('[data-date="2024.12"] .cet-document-link').first().click();
  await page.locator('.cet-document .cet-prose').first().waitFor();
  await page.reload();
  await page.locator('.cet-document .cet-prose').first().waitFor();
  await page.getByRole('link',{name:'返回历年真题',exact:false}).click();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.locator('.cet-views').getByText('学习笔记').click();
  await page.locator('.cet-document-link').first().click();
  await page.locator('.cet-prose').first().waitFor();
  await page.goto(baseURL + '/#/cet');
  await page.getByRole('link',{name:'开始听力',exact:true}).click();
  const listening = page.locator('.cet-listening');
  await listening.getByText('第 1 / 25 题',{exact:true}).waitFor();
  assert.equal(await page.locator('.cet-body audio').count(),10);
  await listening.locator('.cet-play').click();
  await page.waitForFunction(()=>document.querySelector('.cet-listening audio').currentTime>0.1);
  await listening.locator('input[value=D]').check();
  await listening.getByText('下一题',{exact:true}).click();
  await page.reload();
  await listening.getByText('第 2 / 25 题',{exact:true}).waitFor();
  await listening.getByText('上一题',{exact:true}).click();
  assert.ok(await listening.locator('input[value=D]').isChecked());
  console.log('CET text, OCR, audio, answer sheet and mobile archive passed.');
} finally { await browser.close(); }
