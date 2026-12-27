import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { loadPackage } from './load-package.mjs';
import { walkCatalog } from './h5-catalog.mjs';
import { serveH5 } from './serve-h5.mjs';

const { languages } = await loadPackage('@jobs-uni/shell');
const tags = languages.map(([tag]) => tag);
const selected = process.argv.slice(2);
const queue = selected.length ? [...new Set(selected)] : tags.slice(1);
for (const tag of queue) assert.ok(tag !== 'system' && tags.includes(tag), '未知语言 ' + tag);
const out = process.env.JOBS_LOCALE_LOGS || fileURLToPath(new URL('../build/locales/', import.meta.url));
await mkdir(resolve(out, 'screens'), { recursive: true });
const samples = new Set(['JobsMediaGridDemoVC', 'UniStorageDemo', 'JobsStringCompressionDemoVC',
  'JobsRemoteKitsDemo', 'MessageListDemoVC', 'JobsMicroApplicationDemoVC', 'JobsMobileDBDemo']);

async function selectLanguage(home, tag) {
  await home.waitFor();
  if (await home.locator('.skip').isVisible()) await home.locator('.skip').tap();
  await home.locator('.chrome-button').last().tap();
  await home.locator('.quick-button').last().tap();
  const choices = home.locator('.quick-options .option');
  assert.equal(await choices.count(), tags.length);
  return choices.nth(tags.indexOf(tag));
}

// 只读取当前页。验证码字符由用户选择的字符集生成，不是标签。
async function readScreen(page, id) {
  const screen = page.locator('.lab-page:visible').last();
  const parts = await screen.evaluate(el => {
    const fields = [...el.querySelectorAll('input,textarea,[aria-label]')].filter(node => node.getClientRects().length);
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const lines = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement?.getClientRects().length && !node.parentElement.closest('.captcha .glyph,script,style')) {
        lines.push(node.textContent.trim());
      }
    }
    for (const input of fields) lines.push(input.placeholder, input.value, input.getAttribute('aria-label'));
    return lines.filter(Boolean);
  });
  if (id === 'JobsRemoteKitsDemo') {
    const frame = screen.frameLocator('iframe');
    await frame.locator('button:visible').first().waitFor();
    parts.push(await frame.locator('body').innerText());
  }
  if (id === 'JobsMobileDBDemo') {
    const section = screen.locator('#jobs-mobile-db section');
    await section.locator('h2').filter({ hasText: /SQLite 3\./ }).waitFor();
    parts.push(await section.innerText(), ...await section.locator('button[aria-label]').evaluateAll(
      nodes => nodes.map(node => node.getAttribute('aria-label'))));
  }
  return parts.join('\n');
}

async function inspect(browser, origin, lang) {
  const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 390, height: 844 },
    hasTouch: true, serviceWorkers: 'block', colorScheme: 'light' });
  const errors = [];
  const rows = [];
  const home = page.locator('.home-page');
  const sample = name => page.screenshot({ path: resolve(out, 'screens', lang + '-' + name + '.png') });
  const hasUnexpectedHan = text => !['zh-Hans', 'zh-Hant', 'ja'].includes(lang) && /\p{Script=Han}/u.test(text);
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());

  try {
    assert.ok((await page.goto(origin)).ok(), '请先运行 npm run build:h5');
    await (await selectLanguage(home, lang)).tap();
    await page.reload();
    const option = await selectLanguage(home, lang);
    assert.ok(await option.evaluate(el => el.classList.contains('option-selected')), lang + ' 未恢复');
    await home.locator('.menu-mask').tap({ position: { x: 42, y: 411 } });
    await sample('home');
    const homeText = await home.innerText();
    await walkCatalog(page, lang, async (entry, kind) => {
      const text = await readScreen(page, entry.id);
      const han = text.split('\n').filter(hasUnexpectedHan);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      rows.push({ id: entry.id, kind, text, han, overflow });
      if (samples.has(entry.id)) await sample(entry.id);
    });
    await writeFile(resolve(out, lang + '.json'), JSON.stringify({ lang, homeText, rows, errors }, null, 2));
    const issues = rows.filter(row => row.han.length || row.overflow).map(row => row.id);
    console.log(lang, rows.length, '个入口，异常', errors.length, '疑似漏译或横向溢出', issues.length);
    assert.equal(new Set(rows.map(row => row.id)).size, 170);
    assert.ok(!hasUnexpectedHan(homeText), lang + ' 首页疑似回退');
    assert.deepEqual(issues, []);
    assert.deepEqual(errors, []);
  } catch (error) {
    console.error(lang, page.url(), error.message);
    await sample('failure');
    throw error;
  } finally {
    await page.close();
  }
}

const { server, origin } = await serveH5();
let browser;
try {
  browser = await chromium.launch({ channel: process.env.JOBS_BROWSER_CHANNEL || 'chrome' });
  console.log('Chrome', browser.version(), queue);
  const failures = [];
  await Promise.all(Array.from({ length: Math.min(queue.length, 4) }, async () => {
    while (queue.length) {
      const lang = queue.shift();
      try { await inspect(browser, origin, lang); }
      catch (error) { failures.push(error); }
    }
  }));
  if (failures.length) throw new AggregateError(failures, 'H5 多语言回归失败');
} finally {
  await browser?.close();
  server.close();
}
