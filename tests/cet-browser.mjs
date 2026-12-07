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
    assert.equal(await doc.getByRole('link', {name:'对照原件', exact:false}).count(), 0);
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
  const december = page.locator('[data-date="2024.12"]');
  await december.locator(':scope > summary').click();
  const tracks = december.locator('.cet-player');
  await tracks.first().waitFor();
  assert.equal(await tracks.count(),2);
  const gradedSet = december.locator('[data-set="2"]');
  assert.equal(await gradedSet.locator('audio').getAttribute('src'), './cet-papers/cet6/listening.mp3');
  assert.equal(await gradedSet.getByRole('link',{name:'阅读解析',exact:true}).count(),1);
  assert.equal(await december.locator('[data-set="3"] audio').count(),0);
  await gradedSet.getByRole('link',{name:'阅读试卷',exact:true}).click();
  await page.locator('.cet-document .cet-prose').first().waitFor();
  assert.match(page.url(),/doc=8f92a3530cdb47948105/);
  await page.reload();
  await page.locator('.cet-document .cet-prose').first().waitFor();
  await page.getByRole('link',{name:'返回历年真题',exact:false}).click();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const june2026 = page.locator('[data-date="2026.06"]');
  await june2026.locator(':scope > summary').click();
  await june2026.locator('[data-set=""] .cet-play').waitFor();
  assert.equal(await june2026.locator('[data-set="1"] audio').count(),0);
  await page.locator('.cet-views').getByText('学习积累').click();
  await page.getByRole('link',{name:/科技与医疗/}).click();
  await page.locator('.cet-note-content').getByRole('heading',{name:'参考译文',exact:true}).waitFor();
  await page.reload();
  await page.locator('.cet-note-content').getByRole('heading',{name:'参考译文',exact:true}).waitFor();
  await page.getByRole('link',{name:/返回学习积累/}).click();
  await page.getByRole('link',{name:'英语四级',exact:true}).click();
  await page.getByRole('link',{name:/校园机器人的未来应用/}).click();
  await page.locator('.cet-note-content table').waitFor();
  await page.getByText('学校应该先开展一项小范围试点，再决定是否扩大智能储物柜服务。',{exact:true}).waitFor();
  const answer = page.locator('.cet-note-content details');
  await answer.locator('summary').click();
  await answer.getByText(/The university should run a small trial/).waitFor();
  assert.equal(await page.locator('.cet-note-content a[href*=".pdf"]').count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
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
  await page.locator('.cet-views').getByRole('link',{name:'综合练习',exact:true}).click();
  const sheet = page.locator('#exam-sheet');
  assert.equal(await sheet.locator('[name=q0]').inputValue(),'D');
  for (const [i,key] of [...'DACBDABBCDBDAACBCACADCDAB'].entries()) {
    await sheet.locator(`[name=q${i}]`).selectOption(i===1 || i===6 ? 'C' : key);
  }
  await sheet.getByRole('button',{name:'提交听力答案'}).click();
  assert.match(await sheet.locator('[role=status]').innerText(),/23 \/ 25/);
  assert.equal(await sheet.getByRole('link',{name:'第 2 题',exact:true}).count(),1);
  await sheet.getByRole('link',{name:'第 2 题',exact:true}).click();
  await listening.getByText('第 2 / 25 题',{exact:true}).waitFor();
  assert.ok(await listening.locator('input[value=C]').isChecked());
  assert.match(await listening.locator('.cet-answer-feedback').innerText(),/答案 A/);
  await listening.getByRole('link',{name:'只重做错题'}).click();
  await listening.getByText('第 2 题 · 错题 1 / 2',{exact:true}).waitFor();
  assert.equal(await listening.locator('input:checked').count(),0);
  await listening.locator('input[value=A]').check();
  await listening.getByRole('button',{name:'下一题'}).click();
  await page.reload();
  await listening.getByText('第 7 题 · 错题 2 / 2',{exact:true}).waitFor();
  await listening.locator('input[value=B]').check();
  await listening.getByRole('button',{name:'交卷判分'}).click();
  assert.match(await listening.locator('[role=status].cet-result').innerText(),/错题重做答对 2 \/ 2/);
  await listening.getByRole('link',{name:/返回整套结果/}).click();
  await listening.getByText('听力答对 23 / 25 题。',{exact:true}).waitFor();
  for (const level of ['cet4','cet6']) {
    for (const file of ['paper.pdf','answers.pdf']) {
      const response = await page.request.get(`${baseURL}/cet-papers/${level}/${file}`);
      assert.equal(response.status(), 404);
    }
  }
  console.log('CET text, OCR, audio, answer sheet and mobile archive passed.');
} finally { await browser.close(); }
