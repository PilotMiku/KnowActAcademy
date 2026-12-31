import { chromium } from "playwright";
import assert from 'node:assert/strict';
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";

export { chromium };
// CI's WebGL jobs compile the same shaders on a CPU. Allow for cold
// compilation there while keeping normal device timeouts for local runs.
export const softwareWebGL = process.env.ZHIXING_GRAPHICS === 'webgl';
export function configureGlassPage(page, timeout = 30000) {
  page.setDefaultTimeout(softwareWebGL ? 90000 : timeout);
}
export const baseURL =
  process.env.LOCAL_NEUMATHE_URL || "http://127.0.0.1:4178";
// Suites opening a section directly exercise a second visit that day.
// Leave entry, tutorial and all learning data untouched.
export const afterWelcome = {
  storageState: { cookies:[], origins:[{
    origin:new URL(baseURL).origin,
    localStorage:[{ name:'zhixing-entry:' + new URL('./', baseURL + '/').pathname,
      value:JSON.stringify({ welcomeDay:new Date().toDateString() }) }],
  }] },
};
const systemChrome =
  process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : undefined;
const executablePath =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ||
  (systemChrome && existsSync(systemChrome) ? systemChrome : undefined);
export const browserOptions = {
  headless: true,
  ...(executablePath ? { executablePath } : {}),
  ...(process.env.ZHIXING_GRAPHICS === 'native' ? {
    ignoreDefaultArgs: ['--enable-unsafe-swiftshader'],
    args: ['--disable-software-rasterizer'],
  } : {}),
};
await mkdir("artifacts", { recursive: true });

export async function revealPracticeOptions(page) {
  const options = page.locator('.practice-options');
  await options.waitFor({ state: 'attached' });
  if (!await options.evaluate(el => el.open))
    await options.locator(':scope > summary').click();
}

export async function revealPreparationOptions(page) {
  const options = page.locator('.preparation-options');
  await options.waitFor({ state: 'attached' });
  if (!await options.evaluate(el => el.open)) await options.locator(':scope > summary').click();
}

// A menu can own focus and have a layout box while its items are still
// transparent and scaled to the trigger. Wait for their real hit area.
export async function waitForGlassMenu(page) {
  await page.waitForFunction(() => {
    const menu = document.querySelector('.glass-popup[data-open] [role=menu]');
    return menu && menu.clientWidth > 0 && getComputedStyle(menu).opacity === '1' &&
      !menu.style.getPropertyValue('--glass-zoom') && !menu.style.getPropertyValue('--glass-ride-y');
  });
}

export async function revealQuestionTools(page) {
  const tools = page.locator('.practice-question-more');
  await tools.waitFor({ state: 'attached' });
  const trigger = tools.locator(':scope > summary');
  if (await trigger.getAttribute('aria-expanded') !== 'true') await trigger.click();
  await waitForGlassMenu(page);
}

export async function assertMobileStemPosition(page) {
  const { top, quarter, toolbar } = await page.evaluate(() => ({
    top:document.querySelector('.question-main > .question-title').getBoundingClientRect().top,
    quarter:visualViewport.offsetTop + visualViewport.height / 4,
    toolbar:document.querySelector('.local-header').getBoundingClientRect().bottom,
  }));
  assert.ok(top > toolbar && Math.abs(top - quarter) < 3,
    `Next stem at ${top}px, expected ${quarter}px with toolbar ending at ${toolbar}px`);
}
