import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { afterWelcome, chromium, browserOptions, baseURL, revealPracticeOptions } from './browser-helpers.mjs';

const browser = await chromium.launch(browserOptions), report = {}, errors = [];
try {
  const migration = await browser.newContext(afterWelcome);
  const old = await migration.newPage();
  await old.goto(baseURL + '/config.json');
  const source = JSON.parse(await readFile('dist/data/bank.json', 'utf8'));
  const reviewed = JSON.parse(await readFile('data/confirmed-duplicates.json', 'utf8'));
  const q = source.questions.find(q => reviewed[q.id] && reviewed[q.id][1]['ABCD'.indexOf(q.answer)] !== q.answer);
  const [kept, order] = reviewed[q.id];
  const retained = source.questions.find(row => row.id === kept);
  await old.evaluate(async ({ q, retained, revision }) => {
    const { normalizeBank, emptyState, createExam } = await import('./core.mjs');
    const installed = await (await fetch('./data/bank.json')).json();
    const bank = normalizeBank({ ...installed, revision, questionAliases: undefined, questions: [q, retained] });
    const state = emptyState();
    state.favorites = [q.id, retained.id];
    state.questionNotes[q.id] = { text:'迁移前的笔记', reasons:['method'], updatedAt:5 };
    const exam = createExam([q.id], 30, q.subjectId);
    Object.assign(exam, { status: 'submitted', submittedAt: Date.now(), results: { [q.id]: true }, score: 100 });
    state.exams = [exam]; state._attemptLog = 1;
    const attempt = { id: 'v2-kept', questionId: q.id, answer: q.answer, correct: true, at: Date.now() };
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('zhixing-study:' + new URL('./', location.href).pathname, 2);
      request.onupgradeneeded = () => request.result.createObjectStore('kv');
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    await new Promise((resolve, reject) => {
      const tx = db.transaction('kv', 'readwrite'), store = tx.objectStore('kv');
      store.put(bank, 'bank'); store.put(state, 'state'); store.put(1, 'version');
      store.put(1, 'attemptCount'); store.put(attempt, 'attempt:0000000000000000');
      tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
    });
    db.onversionchange = () => { db.close(); window.v2Closed = true; };
  }, { q, retained, revision:source.revision });
  const upgraded = await migration.newPage();
  await upgraded.goto(baseURL + '/#/exams');
  await upgraded.locator('.exam-card').waitFor();
  const migrated = await upgraded.evaluate(async () => (await import('./storage.mjs')).readSavedData());
  assert.equal(await old.evaluate(() => window.v2Closed), true);
  assert.equal(migrated.state.attempts[0].id, 'v2-kept');
  assert.equal(migrated.state.attempts[0].questionId, kept);
  assert.equal(migrated.state.attempts[0].answer, order['ABCD'.indexOf(q.answer)]);
  assert.equal(migrated.state.attempts[0].answer, retained.answer);
  assert.deepEqual(migrated.state.favorites, [kept]);
  assert.equal(migrated.state.questionNotes[kept].text, '迁移前的笔记');
  assert.deepEqual(migrated.state.exams[0].questionIds, [kept]);
  assert.equal(migrated.state.exams[0].score, 100);
  const recount = JSON.parse(await readFile('_site/data/bank.json', 'utf8'));
  const packCount = recount.questions.filter(q => q.source.format === 'pack').length;
  assert.equal(migrated.bank.questions.length, source.questions.length - Object.keys(reviewed).length + packCount);
  assert.deepEqual(new Set(migrated.bank.questions.map(q => q.id)), new Set(recount.questions.map(q => q.id)));
  assert.ok(migrated.bank.contentCatalog);
  report.v2Migration = true;
  await migration.close();

  const context = await browser.newContext({ ...afterWelcome, reducedMotion: 'reduce' });
  const page = await context.newPage(), requests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => requests.push(request.url()));
  await page.goto(baseURL + '/#/practice');
  await page.locator('.practice-start').waitFor();
  assert.ok(requests.some(url => url.includes('/data/question-catalog-')));
  assert.ok(!requests.some(url => url.endsWith('/data/bank.json') || url.includes('/question-content/')));
  const data = await page.evaluate(async () => (await import('./storage.mjs')).readSavedData());
  assert.ok(data.bank.contentCatalog);
  await revealPracticeOptions(page);
  const countSource = format => recount.questions.filter(q => q.source.format === format).length.toLocaleString('en-US');
  const note = await page.locator('.practice-start .question-count-note').innerText();
  assert.ok(note.includes(`PDF ${countSource('pdf')} 题、补充 ${countSource('html')} 题`), note);
  await page.locator('.practice-options > summary').click();
  await page.locator('.practice-view-switch a').filter({ hasText: '章节目录' }).click();
  for (const subject of recount.subjects) for (const chapter of subject.chapters.filter(c => !c.parentId)) {
    const card = page.locator('.chapter-card').filter({ has: page.locator(`a.chapter-title[href="#/practice?subject=${subject.id}&chapter=${chapter.id}"]`) });
    const scope = new Set([chapter.id, ...(chapter.children ?? []).map(c=>c.id)]);
    const actual = recount.questions.filter(q => q.subjectId === subject.id && (scope.has(q.chapterId) || q.alsoInChapters?.some(id => scope.has(id))));
    // Offscreen chapters defer rendering until their row approaches the viewport.
    await card.scrollIntoViewIfNeeded();
    assert.equal(await card.locator('.pill').innerText(), `${actual.length} 题`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-action="toggle-theme"]').click();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
  await page.screenshot({ path: 'artifacts/question-counts-mobile-dark.png', fullPage: true });
  await page.setViewportSize({ width: 1280, height: 900 });
  report.siteAndChapterCounts = true;
  await page.locator('.practice-view-switch a').filter({ hasText: '题目列表' }).click();
  await page.locator('[data-action="practice-one"]').first().click();
  await page.locator('.question-title .katex').first().waitFor();
  assert.equal(requests.filter(url => url.includes('/question-content/')).length, 1);
  report.initialFullBankRequests = requests.filter(url => url.endsWith('/data/bank.json')).length;
  const next = data.bank.questions.find(q => q.contentChunk !== data.bank.questions[0].contentChunk);
  let failures = 0;
  await page.route(`**/question-content/${next.contentChunk}.json`, async route => {
    if (!failures++) await route.fulfill({ status: 503, body: '{}' }); else await route.continue();
  });
  await page.goto(baseURL + '/#/practice?q=' + encodeURIComponent(next.sourceLabel));
  await page.locator(`[data-action="practice-one"][data-id="${next.id}"]`).click();
  await page.getByRole('heading', { name: '题目暂时无法加载' }).waitFor();
  await page.locator('[data-action="retry-content"]').click();
  await page.locator('.question-main').waitFor();
  assert.equal(await page.locator('[data-question-id]').getAttribute('data-question-id'), next.id);
  const delayed = data.bank.questions.find(q => ![next.contentChunk, data.bank.questions[0].contentChunk].includes(q.contentChunk));
  let release;
  const started = new Promise(resolve => { release = resolve; });
  await page.route(`**/question-content/${delayed.contentChunk}.json`, route => { release(route); });
  await page.goto(baseURL + '/#/practice?q=' + encodeURIComponent(delayed.sourceLabel));
  await page.locator(`[data-action="practice-one"][data-id="${delayed.id}"]`).click();
  const pending = await started;
  await page.locator('.local-nav a[href="#/practice"]').click();
  await page.locator('.practice-start').waitFor();
  await pending.continue();
  await page.waitForTimeout(100);
  assert.equal(await page.locator('.question-main').count(), 0);
  report.contentRetryAndNavigation = true;

  Object.assign(report, await page.evaluate(async () => {
    const storage = await import('./storage.mjs'), core = await import('./core.mjs');
    const { bank, state } = await storage.readSavedData(), ids = bank.questions.slice(0,100).map(q => q.id);
    state.exams = Array.from({ length: 1000 }, (_, i) => ({ ...core.createExam([...ids], 30), id: 'history-'+i,
      status: 'submitted', submittedAt: Date.now(), score: 100,
      answers: Object.fromEntries(ids.map(id => [id, 'A'])), results: Object.fromEntries(ids.map(id => [id, true])),
      questionTimes: Object.fromEntries(ids.map(id => [id, 30000])) }));
    const active = core.createExam([...ids], 30); state.exams.push(active);
    await storage.saveStorage(bank, state);
    const put = IDBObjectStore.prototype.put, clone = structuredClone;
    let examWrites = 0, historicalClones = 0;
    IDBObjectStore.prototype.put = function(value, key) {
      if (typeof key === 'string' && key.startsWith('exam:')) examWrites++;
      return put.call(this, value, key);
    };
    globalThis.structuredClone = value => { if (value?.status === 'submitted') historicalClones++; return clone(value); };
    const started = performance.now();
    try { active.answers[ids[0]] = 'B'; await storage.saveStorage(bank, state); }
    finally { IDBObjectStore.prototype.put = put; globalThis.structuredClone = clone; }
    const activeSaveMs = performance.now() - started;
    let saved = await storage.readSavedState();
    if (saved.exams.length !== 1001 || saved.exams.at(-1).answers[ids[0]] !== 'B') throw Error('Exam append was lost');
    core.finishExam(state, bank, active); await storage.saveStorage(bank, state);
    if ((await storage.readSavedState()).exams.at(-1).status !== 'submitted') throw Error('Exam submission was lost');
    state.exams = state.exams.slice(0,2); await storage.saveStorage(bank, state);
    if ((await storage.readSavedState()).exams.length !== 2) throw Error('Exam replacement was not atomic');
    state.exams = []; await storage.saveStorage(bank, state);
    if ((await storage.readSavedState()).exams.length !== 0) throw Error('Exam reset left old records');
    return { historicalExams: 1000, examWrites, historicalClones, activeSaveMs };
  }));
  assert.equal(report.examWrites, 1);
  assert.equal(report.historicalClones, 0);
  await context.close();

  const raw = JSON.parse(await readFile('_site/data/bank.json', 'utf8'));
  const prefetchContext = await browser.newContext({ ...afterWelcome, serviceWorkers: 'block' });
  const prefetchPage = await prefetchContext.newPage();
  const ids = ['s-6b82188494c1-q0001', 's-18e7b6afee96-q0003', 's-c5dfb069c99d-q0002'];
  const chunks = ids.map(id => data.bank.questions.find(q => q.id === id).contentChunk);
  assert.equal(new Set(chunks).size, ids.length);
  const [, version, figure] = raw.questions.find(q => q.id === ids[2]).stem.match(/\/api\/question-figure\/([a-f0-9]{16})\/([a-f0-9]{24})/);
  const index = JSON.parse(await readFile(`_site/figure-index/${figure.slice(0, 2)}-${version}.json`, 'utf8'));
  const packPath = `/figure-packs/${index.packs[figure]}.json`;
  let packRequests = 0;
  prefetchPage.on('pageerror', error => errors.push(error.message));
  prefetchPage.on('request', request => { if (request.url().endsWith(packPath)) packRequests++; });
  await prefetchPage.goto(baseURL + '/#/practice');
  await prefetchPage.locator('.practice-start').waitFor();
  await prefetchPage.evaluate(async ids => {
    const storage = await import('./storage.mjs'), { createPractice } = await import('./core.mjs');
    const { bank, state } = await storage.readSavedData();
    state.practice = createPractice(ids);
    await storage.saveStorage(bank, state);
  }, ids);
  await prefetchPage.route(`**/question-content/${chunks[1]}.json`, route => route.fulfill({ status: 503, body: '{}' }));
  const packLoaded = prefetchPage.waitForResponse(response => response.ok() && response.url().endsWith(packPath));
  await prefetchPage.goto(baseURL + '/?prefetch=1#/practice?session=1');
  await (await packLoaded).finished();
  assert.equal(await prefetchPage.locator('.question-main').getAttribute('data-question-id'), ids[0]);
  await prefetchPage.locator('.index-btn[data-index="2"]').click();
  await prefetchPage.waitForFunction(id => {
    const question = document.querySelector('.question-main');
    const image = question?.querySelector('.question-title img');
    return question?.dataset.questionId === id && image?.complete && image.naturalWidth > 0;
  }, ids[2]);
  assert.equal(packRequests, 1);
  report.prefetchSurvivesFailedChunk = true;
  await prefetchContext.close();

  const exports = await browser.newContext({ ...afterWelcome, acceptDownloads: true });
  const exportPage = await exports.newPage();
  await exportPage.goto(baseURL + '/#/library');
  await exportPage.locator('[data-action="export-bank"]').waitFor();
  const fullDownload = exportPage.waitForEvent('download');
  await exportPage.locator('[data-action="export-bank"]').click();
  const full = JSON.parse(await readFile(await (await fullDownload).path(), 'utf8'));
  assert.equal(full.revision, data.bank.revision);
  assert.equal(full.sourceRevision, data.bank.sourceRevision);
  assert.deepEqual(full.questions.map(q => q.id), data.bank.questions.map(q => q.id));
  assert.deepEqual(full.questions.map(q => q.original), raw.questions);
  assert.equal(full.contentCatalog, undefined);
  await exportPage.route('**/data/bank.json', route => route.fulfill({ status: 503, body: '{}' }));
  await exportPage.locator('[data-action="export-backup"]').click();
  await exportPage.locator('#toast.show').filter({ hasText: '资源加载失败（503）' }).waitFor();
  const newer = await exports.newPage();
  await newer.goto(baseURL + '/#/library');
  await newer.locator('.library-hero').waitFor();
  await newer.locator('[data-action="toggle-theme"]').click();
  await exportPage.locator('#storage-conflict:not([hidden])').waitFor();
  const lightDownload = exportPage.waitForEvent('download');
  await exportPage.locator('#export-stale-progress').click();
  const light = JSON.parse(await readFile(await (await lightDownload).path(), 'utf8'));
  assert.equal(light.bankRevision, raw.revision);
  assert.equal(light.bank, undefined);
  report.fullExportExact = true;
  report.staleProgressExportWithoutBody = true;
  await exports.close();
  assert.deepEqual(errors, []);
  await writeFile('artifacts/catalog-history-report.json', JSON.stringify(report, null, 2));
  console.log('Catalog/history checks passed:', JSON.stringify(report));
} finally { await browser.close(); }
