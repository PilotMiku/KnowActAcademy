import assert from 'node:assert/strict';
import { afterWelcome, chromium, browserOptions, baseURL } from './browser-helpers.mjs';

const browser = await chromium.launch(browserOptions);
try {
  const laptop = await browser.newPage({ ...afterWelcome, viewport: {width:1280, height:768} });
  await laptop.goto(baseURL + '/#/cet');
  await laptop.locator('.cet-sessions').waitFor();
  await laptop.evaluate(() => Promise.all(document.querySelector('main').getAnimations({subtree:true})
    .filter(a => a.animationName === 'panel-in').map(a => a.finished)));
  const views = laptop.locator('.cet-views');
  const viewsTop = (await views.boundingBox()).y;
  const bodyTop = (await laptop.locator('.cet-body').boundingBox()).y;
  for (const [view, content] of [['listening','.cet-listening'], ['papers','.cet-sessions']]) {
    await views.locator('[href*="view=' + view + '"]').click();
    await laptop.locator(content).waitFor();
    assert.equal((await views.boundingBox()).y, viewsTop);
    assert.equal((await laptop.locator('.cet-body').boundingBox()).y, bodyTop);
  }
  await laptop.close();
  const page = await browser.newPage({ ...afterWelcome, viewport: {width:390, height:844} });
  await page.goto(baseURL + '/#/cet');
  await page.locator('.cet-sessions').waitFor();
  const controls = await page.locator('.cet-controls').elementHandle();
  const startY = await page.evaluate(async () => {
    await Promise.all(document.querySelector('main').getAnimations().map(a=>a.finished.catch(()=>{})));
    // Keep the click target inside the scroll padding. Otherwise Playwright can
    // scroll by a pixel before pointerdown as the entrance transform settles.
    const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    const top = Math.floor(document.querySelector('.cet-level a:last-of-type').getBoundingClientRect().top - inset - 4);
    scrollTo({top,behavior:'instant'});
    await new Promise(requestAnimationFrame);
    window.cetScrollPositions = [scrollY];
    window.addEventListener('scroll',()=>window.cetScrollPositions.push(scrollY));
    return scrollY;
  });
  assert.ok(startY>0);
  const centers = await page.locator('.cet-views a').evaluateAll(links=>links.map(a=>{
    const rect = a.getBoundingClientRect();
    return [rect.left + rect.width/2,rect.top + rect.height/2];
  }));
  await page.mouse.move(...centers[0]);
  await page.mouse.down();
  await page.mouse.move(...centers[2],{steps:10});
  await page.mouse.up();
  await page.locator('.cet-views a[aria-current][href*="view=practice"]').waitFor();
  await page.locator('.cet-level a').last().click();
  await page.locator('.cet-views a').filter({hasText:'六级听力'}).waitFor();
  await page.waitForFunction(()=>!document.querySelector('.cet-controls [data-glass-traveling]'));
  const active = page.locator('.cet-level a[aria-current]');
  const color = await active.evaluate(el=>getComputedStyle(el).backgroundColor);
  assert.notEqual(color,'rgba(0, 0, 0, 0)');
  await page.waitForFunction(()=>!document.querySelector('.cet-controls [data-glass-moving]'));
  assert.equal(await active.evaluate(el=>getComputedStyle(el).backgroundColor),color);
  await page.goBack();
  await page.locator('.cet-views a').filter({hasText:'四级听力'}).waitFor();
  assert.ok(await controls.evaluate(el=>el.isConnected));
  assert.deepEqual(await page.evaluate(()=>[...new Set([...cetScrollPositions,scrollY])]),[startY]);
  await controls.dispose();
  await page.goto(baseURL + '/cet.html#cet6');
  await page.waitForURL('**/#/cet?level=cet6&view=practice');
  await page.locator('.cet-views').waitFor();
  assert.ok(await page.locator('.cet-level').evaluate(level => {
    const views = document.querySelector('.cet-views').getBoundingClientRect();
    const box = level.getBoundingClientRect();
    const title = document.querySelector('.cet-heading h1').getBoundingClientRect();
    return title.right < box.left && title.bottom > box.top && views.top > box.bottom && views.width > innerWidth * .8;
  }), 'The level picker should align with the title, above a full row of tabs');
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
  await page.getByRole('button',{name:'写作',exact:true}).click();
  await page.locator('#draft').fill('A draft.');
  await page.getByRole('button',{name:'翻译',exact:true}).click();
  await page.locator('.cet-translation').getByText(/洋山港/).first().waitFor();
  await page.reload();
  await page.locator('.cet-translation').getByText(/洋山港/).first().waitFor();
  assert.equal(await page.locator('.cet-player:visible').count(),0);
  await page.getByRole('button',{name:'写作',exact:true}).click();
  assert.equal(await page.locator('#draft').inputValue(),'A draft.');
  await page.getByRole('link',{name:'英语四级',exact:true}).click();
  await page.getByRole('button',{name:'翻译',exact:true}).click();
  await page.locator('.cet-translation').getByText(/中国政府十分重视环境保护/).first().waitFor();
  await page.getByRole('button',{name:'真题听力',exact:true}).click();
  await page.getByRole('link',{name:'英语六级',exact:true}).click();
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
  assert.equal(await page.getByLabel('真题年份').inputValue(), '2024');
  assert.ok(await december.evaluate(group => group.open));
  await page.getByLabel('真题年份').selectOption('');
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
  await page.goto(baseURL + '/#/cet?level=cet4&view=papers');
  for (const date of ['2023.06','2023.12']) {
    const session = page.locator(`[data-date="${date}"]`);
    await session.locator(':scope > summary').click();
    await session.getByRole('link',{name:'阅读试卷',exact:true}).first().waitFor();
    assert.ok(await session.getByRole('link',{name:'阅读解析',exact:true}).count() > 0);
    assert.doesNotMatch(await session.locator(':scope > summary').innerText(),/可练听力/);
    assert.equal(await session.locator('audio').count(),0);
  }
  await page.goto(baseURL + '/#/cet');
  await page.getByRole('link',{name:'开始听力',exact:true}).click();
  const listening = page.locator('.cet-listening');
  await listening.getByText('第 1 / 25 题',{exact:true}).waitFor();
  assert.equal(await page.locator('.cet-body audio').count(),5);
  assert.equal(await page.locator('.cet-other-track summary').filter({hasText:/2023年/}).count(),0);
  await listening.locator('.cet-listening-main .cet-play').click();
  assert.ok(await listening.evaluate(node => {
    const toolbar = node.querySelector('.cet-question-actions').getBoundingClientRect();
    const last = node.querySelector('.cet-question label:last-child').getBoundingClientRect();
    return last.bottom < toolbar.top && toolbar.bottom <= innerHeight;
  }), 'All four options must be visible above the phone playback controls');
  await page.waitForFunction(()=>document.querySelector('.cet-listening audio').currentTime>0.1);
  assert.equal(await listening.locator('#cet-numbers').isVisible(),false);
  await listening.locator('[aria-controls="cet-loop"]').click();
  await listening.locator('[data-loop-a]').click();
  assert.match(await listening.locator('.cet-loop-range').innerText(), /^A /);
  await listening.locator('[data-loop-clear]').click();
  await listening.locator('[aria-controls="cet-loop"]').click();
  await listening.locator('input[value=D]').check();
  assert.equal(await listening.locator('.cet-answered').innerText(),'已答 1 / 25');
  assert.equal(await listening.locator('[role=progressbar]').getAttribute('aria-valuenow'),'4');
  assert.equal(await listening.locator('.cet-dot').count(),0);
  const sheetButton = listening.locator('.cet-listening-tools [aria-controls="cet-numbers"]');
  await sheetButton.click();
  assert.equal(await listening.locator('.cet-dot.answered').count(),1);
  await listening.locator('[data-cet-dot="2"]').click();
  await listening.getByText('第 3 / 25 题',{exact:true}).waitFor();
  assert.equal(await listening.locator('#cet-numbers').isVisible(),false);
  await sheetButton.click();
  assert.equal(await listening.locator('.cet-dot.current').getAttribute('aria-current'),'true');
  await listening.locator('[data-cet-dot="0"]').click();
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
  await listening.locator('[data-next]').click();
  await listening.getByRole('button',{name:'交卷判分'}).click();
  await listening.getByRole('button',{name:'继续检查'}).click();
  await listening.getByRole('button',{name:'交卷判分'}).click();
  await listening.getByRole('button',{name:'确认交卷'}).click();
  assert.match(await listening.locator('[role=status].cet-result').innerText(),/错题重做答对 2 \/ 2/);
  await listening.getByRole('link',{name:/返回整套结果/}).click();
  await listening.getByText('听力答对 23 / 25 题。',{exact:true}).waitFor();
  for (const level of ['cet4','cet6']) {
    for (const file of ['paper.pdf','answers.pdf']) {
      const response = await page.request.get(`${baseURL}/cet-papers/${level}/${file}`);
      assert.equal(response.status(), 404);
    }
  }
  await page.goto(baseURL + '/#/cet?level=cet6&view=papers');
  const search = page.getByLabel('搜索真题');
  await search.fill('徐霞客');
  assert.equal(await page.locator('[data-date]:visible').count(), 1);
  await page.locator('[data-date="2023.03"] > summary').click();
  await page.locator('[data-date="2023.03"] a[href*="2023-03-3"]').waitFor();
  assert.ok((await search.boundingBox()).width >= 80, 'the clear button must leave room for search text');
  await search.fill('');
  assert.ok((await search.boundingBox()).width >= 80);
  const recent = page.locator('[data-date="2026.12"]');
  await recent.locator(':scope > summary').click();
  await recent.locator('[data-check="0"] > summary').click();
  await recent.locator('[data-check="0"] input').fill('KFLIA HEJCD');
  assert.match(await recent.locator('[role=status]').first().innerText(), /答对 10 \/ 10/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await recent.getByText(/练习本期写译/).click();
  await page.locator('.cet6-drills > details > summary').first().click();
  await page.locator('.cet6-drills details details summary').first().click();
  await page.getByText(/先抽检/).waitFor();
  // Non-featured sets must keep their own options and history, even on retry.
  await page.goto(baseURL + '/#/cet?level=cet6&view=listening');
  await listening.locator('.cet-set-switch summary').click();
  const pick = listening.locator('.cet-listening-set').filter({hasText:'2026.06 · 第1套'});
  const id = new URL(await pick.evaluate(a=>a.href)).hash.split('set=')[1];
  await page.route('**/cet-content/' + id + '.json', route => route.abort(), {times:1});
  await pick.click();
  await page.getByText('未能读取这套听力的完整选项。').waitFor();
  assert.equal(await page.locator('.cet-question input').count(),0);
  await page.getByRole('button',{name:'重试',exact:true}).click();
  await listening.getByText(/How to run one's business successfully/).waitFor();
  await sheetButton.click();
  const group = listening.locator('#cet-numbers');
  assert.equal(await group.locator('[data-grade]').isVisible(),true);
  assert.equal(await group.locator('[data-reset]').isVisible(),false);
  await listening.evaluate(card => {
    for (let n=0; n<25; n++) {
      card.querySelector('input[value=A]').click();
      if (n<24) card.querySelector('[data-next]').click();
    }
    card.querySelector('[data-grade]').click();
    card.querySelector('[data-confirm-grade]').click();
  });
  assert.equal(await group.locator('[data-grade]').isVisible(),false);
  assert.equal(await group.locator('[data-reset]').isVisible(),true);
  await listening.getByRole('link',{name:'只重做错题'}).click();
  await listening.getByText(/错题 1 \//).waitFor();
  assert.ok(page.url().includes('set='+id));
  await listening.getByText(/How to run one's business successfully/).waitFor();
  await listening.getByRole('link',{name:/返回整套结果/}).click();
  await listening.locator('.cet-result').waitFor();
  assert.ok(page.url().includes('set='+id));
  console.log('CET text, OCR, audio, answer sheet and mobile archive passed.');
} finally { await browser.close(); }
