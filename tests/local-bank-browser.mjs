import { chromium, browserOptions, baseURL } from "./browser-helpers.mjs";
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const mathBank = JSON.parse(
  await readFile(new URL("../dist/data/bank.json", import.meta.url), "utf8"),
);
const bank = JSON.parse(await readFile("_site/data/bank.json", "utf8"));
const origin = baseURL;
const browser = await chromium.launch(browserOptions);
const errors = [],
  external = [],
  scenarios = [];
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 },
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (!r.url().startsWith(origin)) external.push(r.url());
  });
  const imageFailures = [];
  page.on("requestfailed", request => imageFailures.push({ url: request.url(), error: request.failure()?.errorText }));
  const waitImages = async () => {
    try {
      await page.waitForFunction(() =>
        [...document.querySelectorAll(".rich img")].every(i => !i.dataset.figureLoading && i.complete && i.naturalWidth > 0));
    } catch (error) {
      const images = await page.locator(".rich img").evaluateAll(nodes =>
        nodes.map(node => ({ src: node.src, complete: node.complete, width: node.naturalWidth })));
      throw new Error(JSON.stringify({ images, imageFailures }) + "\n" + error.message);
    }
  };
  await page.goto(origin);
  await page.getByRole("link", { name: "开始学习", exact: true }).click();
  await page.locator(".local-hero").waitFor();
  assert.equal(await page.locator(".chapter-card").count(), Math.min(3, bank.subjects[0].chapters.length));
  await page.locator('.overview-details > summary').click();
  // The disclosure can be open while Chromium still skips rendering its contents.
  const questionCount = page.locator('.overview-details[open] .local-stat-strip b').first();
  await questionCount.waitFor({ state: 'visible' });
  assert.equal(
    await questionCount.innerText(),
    bank.questions.length.toLocaleString("en-US"),
  );
  await page.locator('.overview-details > summary').click();
  await page.evaluate(() => scrollTo(0,0));
  await page.screenshot({
    path: "artifacts/local-home-desktop.png",
    fullPage: true,
  });
  await page.screenshot({
    path: "artifacts/website-preview.png",
    clip: { x: 0, y: 0, width: 1440, height: 1060 },
  });
  assert.match(await page.title(), /知行学习/);
  assert.deepEqual(
    await page.locator('.course-tab[href^="#/?subject="]').evaluateAll(
      tabs => tabs.map(tab => tab.getAttribute("href")),
    ),
    bank.subjects.map(subject => `#/?subject=${encodeURIComponent(subject.id)}`),
  );
  await page.locator('.course-tab[href="#/cet"]').filter({ hasText: "英语四六级" }).waitFor();
  await page.locator(".course-tab[href*=linear]").click();
  await page.locator(".course-tab.active[href*=linear]").waitFor();
  assert.equal(await page.locator(".chapter-card").count(), 3);
  await page.locator(".course-tab[href*=calculus]").click();
  await page.locator(".course-tab.active[href*=calculus]").waitFor();
  await page.locator('.section-head a[href*="view=chapters"]').click();
  await page.locator('.subject-chapters').waitFor();
  assert.equal(await page.locator('.chapter-card').count(), bank.subjects[0].chapters.length);
  scenarios.push(
    `${bank.questions.length} source questions are bundled and loaded automatically`,
  );
  await page.goto(origin + "/#/practice?subject=calculus&chapter=chapter-1");
  await page.locator(".practice-start").waitFor();
  assert.ok((await page.locator(".practice-start").innerText()).replaceAll(',', '').includes(String(bank.subjects[0].chapters.find(c=>c.id==='chapter-1').questionCount)));
  await page.locator("#chapter-filter").selectOption(bank.sections[0].id);
  await page.waitForURL(new RegExp(bank.sections[0].id));
  assert.ok((await page.locator(".practice-start").innerText()).replaceAll(',', '').includes(String(bank.sections[0].questionCount)));
  await page.getByRole("button", { name: "顺序练习", exact: false }).click();
  await page.locator(".question-main").waitFor();
  await waitImages();
  if (bank.contentMode === 'native') assert.ok(await page.locator('.question-title .katex').count()>=2);
  else assert.equal(await page.locator(".question-title img").count(), 1);
  assert.equal(await page.locator(".option").count(), 4);
  assert.equal(await page.locator(".analysis").count(), 0);
  assert.equal(await page.locator(".option.correct").count(), 0);
  await page.screenshot({
    path: "artifacts/local-question-desktop.png",
    fullPage: true,
  });
  const sectionQuestionCount = bank.sections[0].questionCount;
  await page.getByRole("button", { name: "第 21 题", exact: true }).click();
  await page.getByRole("button", { name: `第 21 / ${sectionQuestionCount} 题`, exact: true }).waitFor();
  await page.getByRole("button", { name: "下一组", exact: true }).click();
  await page.getByRole("button", { name: `第 41 / ${sectionQuestionCount} 题`, exact: true }).waitFor();
  await page.getByRole("button", { name: "上一组", exact: true }).click();
  await page.getByRole("button", { name: `第 1 / ${sectionQuestionCount} 题`, exact: true }).waitFor();
  scenarios.push(
    "parent chapter and section filters; full session navigation beyond question 20 and 40",
  );
  await page.locator('[data-action="answer-option"][data-value="B"]').click();
  await page.getByRole("button", { name: "确认答案", exact: true }).click();
  await page.locator(".result-label").filter({ hasText: "本次答对了，记得继续巩固" }).waitFor();
  await waitImages();
  assert.equal(
    await page.locator(".option.correct .option-key").innerText(),
    "B",
  );
  if (bank.contentMode === 'native') assert.ok(await page.locator('.analysis .katex').count()>0);
  else assert.equal(await page.locator(".analysis img").count(), 1);
  await page.screenshot({
    path: "artifacts/local-answer-desktop.png",
    fullPage: true,
  });
  await page.reload();
  await page.locator(".analysis").waitFor();
  await waitImages();
  assert.equal(
    await page.locator(".option.correct .option-key").innerText(),
    "B",
  );
  scenarios.push(
    "original answer B grades correctly; original explanation renders; progress survives reload",
  );
  await page.getByRole("button", { name: "第 27 题", exact: true }).click();
  await page.locator('[data-action="answer-option"][data-value="C"]').click();
  await page.getByRole("button", { name: "确认答案", exact: true }).click();
  const originalMissing=bank.questions.find(q=>q.id==='s-6b82188494c1-q0027');
  if(originalMissing.analysisMissing) { await page.getByText('补充解析 · 本站整理',{exact:true}).waitFor(); assert.match(await page.locator('.analysis').innerText(), /正切函数要求分母不为零/); }
  else {await page.locator('.analysis').waitFor();await waitImages();assert.ok((await page.locator('.analysis').innerHTML()).length>20);}
  assert.equal(
    await page.locator(".option.correct .option-key").innerText(),
    "C",
  );
  scenarios.push(
    "original without explanation is explicitly marked while its verified answer is graded",
  );
  // Representative questions include tall fractions, integral bounds and spatial geometry.
  for (const subject of mathBank.subjects)
    for (const root of subject.chapters) {
      const available = root.children.filter(c=>c.questionCount>0);
      const section = available[Math.floor(available.length / 2)];
      await page.goto(
        origin + "/#/practice?subject=" + subject.id + "&chapter=" + section.id,
      );
      await page
        .getByRole("button", { name: "顺序练习", exact: false })
        .click();
      await page.locator(".question-title").waitFor();
      await waitImages();
      assert.equal(await page.locator(".option").count(), 4);
      const first = bank.questions.find((q) => q.chapterId === section.id);
      try {
        await page.locator(`[data-action="answer-option"][data-value="${first.answer}"]`).click();
      } catch (error) {
        console.error('Question layout diagnostics:', JSON.stringify(await page.locator('.option').evaluateAll(nodes => nodes.map(el => ({
          value: el.dataset.value, rect: el.getBoundingClientRect().toJSON(), scrollY,
          viewport: [innerWidth, innerHeight], overflow: getComputedStyle(el).overflow,
        })))));
        console.error('Question:', first.id);
        await page.screenshot({ path: 'artifacts/question-layout-failure.png', animations: 'disabled' });
        throw error;
      }
      await page.getByRole("button", { name: "确认答案", exact: true }).click();
      await page.locator(".result-box").waitFor();
      await waitImages();
      await page.screenshot({
        path: `artifacts/local-chapter-${root.id}-answer.png`,
        fullPage: true,
      });
    }
  scenarios.push(
    "original formula and explanation image rendering sampled in every math chapter",
  );
  // PDF range and invalid paths.
  const sid = bank.sections[0].id;
  const pdf = await page.request.get(origin + "/source-pdf/" + sid + ".pdf", {
    headers: { Range: "bytes=0-99" },
  });
  if (bank.contentMode === 'native') {
    assert.equal(pdf.status(),404);
    assert.match(bank.questions[0].source.url,/^https:\/\/github\.com\/PilotMiku\/KnowActAcademy\/blob\//);
  } else {
    assert.ok([200, 206].includes(pdf.status()));
    if (pdf.status() === 206) assert.equal((await pdf.body()).length, 100);
    assert.match((await pdf.body()).toString(), /^%PDF/);
  }
  assert.equal(
    (
      await page.request.get(origin + "/question-images/unknown/stem/0.webp")
    ).status(),
    404,
  );
  assert.equal(
    (await page.request.get(origin + "/source-pdf/unknown.pdf")).status(),
    404,
  );
  const health = await (await page.request.get(origin + "/build-manifest.json")).json();
  assert.equal(health.questions, bank.questions.length);
  assert.equal(health.revision, bank.revision);
  assert.equal(health.baseQuestions, mathBank.questions.length);
  scenarios.push(
    "local health, original PDF partial download, unknown resource rejection",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "artifacts/local-answer-mobile.png",
    fullPage: true,
  });
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  await page.getByRole("button", { name: "切换明暗主题" }).click();
  await page.waitForFunction(() => document.body.classList.contains("dark"));
  await waitImages();
  await page.screenshot({
    path: "artifacts/local-answer-mobile-dark.png",
    fullPage: true,
  });
  await page.goto(origin + "/#/");
  await page.locator(".local-hero").waitFor();
  await page.getByRole("button", { name: "切换明暗主题" }).click();
  await page.screenshot({
    path: "artifacts/local-home-mobile.png",
    fullPage: true,
  });
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  await page.getByRole("button", { name: "打开导航" }).click();
  await page.locator('.nav-submenu[aria-label="管理"]').click();
  await page.locator('.local-nav a[href="#/library"]').click();
  await page.locator("#drop-zone").waitFor();
  scenarios.push("390px mobile layout, navigation and dark appearance");
  // Course packs can contain self-graded solutions with separate stem and analysis images.
  const chemistry = bank.questions.find(q => q.id === '019165-ex-12.11');
  assert.equal(chemistry.subjectId, 'chemistry');
  await page.goto(origin + '/#/practice?subject=chemistry&q=' + encodeURIComponent(chemistry.sourceLabel));
  await page.locator(`[data-action="practice-one"][data-id="${chemistry.id}"]`).click();
  await page.locator('.question-title img').waitFor();
  await page.locator('[data-action="submit-answer"]').click();
  await page.locator('.analysis img').waitFor();
  await waitImages();
  assert.match(await page.locator('.analysis > b').innerText(), /AI 参考推导.*非原书签发/);
  await page.locator('[data-action="self-grade"][data-correct="true"]').click();
  await page.locator('.result-box.correct').waitFor();
  scenarios.push("chemistry exercise with both images, reference derivation and self-grading");
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  // Simulate an existing installation before the linear algebra bundle was added.
  const migration = await browser.newContext();
  const upgradePage = await migration.newPage();
  upgradePage.on("pageerror", (e) => errors.push(e.message));
  await upgradePage.goto(origin);
  await upgradePage.getByRole("link", { name: "开始学习", exact: true }).click();
  await upgradePage.locator(".local-hero").waitFor();
  const oldBank = structuredClone(mathBank);
  oldBank.questions = oldBank.questions.filter(
    (q) => q.subjectId === "calculus",
  );
  oldBank.subjects = oldBank.subjects.filter((s) => s.id === "calculus");
  oldBank.sections = oldBank.sections.filter((s) => s.subjectId === "calculus");
  oldBank.revision = "pdf-before-linear";
  oldBank.managedBundle = true;
  const oldId = oldBank.questions[0].id;
  await upgradePage.evaluate(
    async ({ oldBank, oldId }) => {
      const { emptyState, createExam, createPractice } = await import(
        "./core.mjs"
      );
      const state = emptyState();
      state.attempts = [
        {
          id: "kept-attempt",
          questionId: oldId,
          subjectId: "calculus",
          chapterId: oldBank.questions[0].chapterId,
          answer: "B",
          correct: true,
          at: Date.now(),
          durationMs: 1000,
        },
      ];
      state.favorites = [oldId];
      state.mistakes = { [oldId]: { resolved: false, wrongCount: 1 } };
      state.practice = createPractice([oldId]);
      state.exams = [createExam([oldId], 30, "calculus")];
      const database = await new Promise((resolve, reject) => {
        const r = indexedDB.open("zhixing-study:" + new URL("./", location.href).pathname);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
      await new Promise((resolve, reject) => {
        const tx = database.transaction("kv", "readwrite");
        tx.objectStore("kv").put(oldBank, "bank");
        tx.objectStore("kv").put(state, "state");
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
      database.close();
    },
    { oldBank, oldId },
  );
  await upgradePage.reload();
  await upgradePage.locator(".local-hero").waitFor();
  assert.equal(
    await upgradePage.locator(".local-stat-strip b").first().textContent(),
    bank.questions.length.toLocaleString("en-US"),
  );
  const stored = await upgradePage.evaluate(async () => (await import('./storage.mjs')).readSavedData());
  assert.equal(stored.bank.revision, bank.revision);
  assert.equal(stored.state.attempts[0].id, "kept-attempt");
  assert.deepEqual(stored.state.favorites, [oldId]);
  assert.equal(stored.state.mistakes[oldId].wrongCount, 1);
  assert.equal(stored.state.practice.questionIds[0], oldId);
  assert.equal(stored.state.exams[0].questionIds[0], oldId);
  assert.equal(stored.state.exams[0].status, "active");
  await migration.close();
  scenarios.push(
    "existing PDF bundle upgrades automatically without losing attempts, favorites, mistakes, practice or active exams",
  );
  assert.deepEqual(errors, []);
  await writeFile(
    "artifacts/local-bank-verification.json",
    JSON.stringify(
      {
        passed: true,
        scenarios,
        pageErrors: errors,
        externalRequests: external,
      },
      null,
      2,
    ),
  );
  console.log(
    "Real PDF bank browser verification passed:",
    scenarios.length,
    "scenarios",
  );
  await context.close();
} finally {
  await browser.close();
}
