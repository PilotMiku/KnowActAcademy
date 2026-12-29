import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";

export { chromium };
// CI's WebGL job compiles the same shaders on a CPU. Keep normal device
// timeouts for local runs and allow for cold compilation in that job.
export const softwareWebGL = process.env.ZHIXING_GRAPHICS === 'webgl';
export function configureGlassPage(page, engine, timeout = 30000) {
  page.setDefaultTimeout(softwareWebGL && engine === chromium ? 90000 : timeout);
}
export const baseURL =
  process.env.LOCAL_NEUMATHE_URL || "http://127.0.0.1:4178";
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

export async function revealQuestionTools(page) {
  const tools = page.locator('.practice-question-more');
  await tools.waitFor({ state: 'attached' });
  const trigger = tools.locator(':scope > summary');
  if (await trigger.getAttribute('aria-expanded') !== 'true') await trigger.click();
  await tools.locator('.glass-popup[data-open] [role=menu]').waitFor();
}
