import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { inspectPanels, inspectStartup } from './h5-theme-panels.mjs';
import { walkCatalog } from './h5-catalog.mjs';
import { loadPackage } from './load-package.mjs';
import { serveH5 } from './serve-h5.mjs';

const { lightColors, darkColors, themeModes } = await loadPackage('@jobs-uni/shell');
const out = process.env.JOBS_THEME_LOGS || fileURLToPath(new URL('../build/themes/', import.meta.url));
await mkdir(resolve(out, 'screens'), { recursive: true });
const samples = new Set(['JobsMediaGridDemoVC', 'TraitChangeDemoVC', 'JobsRemoteKitsDemo', 'JobsMobileDBDemo',
  'JobsStringCompressionDemoVC', 'MessageListDemoVC', 'UniStorageDemo', 'JobsSwiftCountryCodeCtrlDemoVC']);
const palette = { light: lightColors, dark: darkColors };
const rgb = hex => 'rgb(' + hex.slice(1, 7).match(/../g).map(c => parseInt(c, 16)).join(', ') + ')';
const opposite = value => value === 'dark' ? 'light' : 'dark';

async function checkScreen(page, id, expected) {
  const screen = page.locator('.lab-page:visible').last();
  const colors = palette[expected];
  const style = await screen.evaluate((el, { colors, expected }) => {
    const problems = [];
    const background = node => getComputedStyle(node).backgroundColor;
    const text = node => getComputedStyle(node).color;
    const root = document.documentElement;
    for (const node of [root, el]) {
      const css = getComputedStyle(node);
      if (css.colorScheme !== expected) problems.push('color-scheme');
      for (const [key, value] of Object.entries(colors)) {
        if (css.getPropertyValue(key).trim() !== value) problems.push(key);
      }
    }
    if (document.querySelector('meta[name=theme-color]')?.content !== colors['--bg']) problems.push('theme-color');
    // 对照应用实际绘制的底色、卡片和按钮，素材、码图与内容画布另验。
    const surface = el.classList.contains('message-page') ? '--surface' : '--bg';
    const checks = [
      [document.body, background, '--bg'], [el.closest('uni-page-body'), background, '--bg'],
      [el, background, surface], [el, text, '--text'], [el.querySelector('.lab-chrome'), background, '--bg'],
      [el.querySelector('.chrome-title-text'), text, '--text'],
    ];
    for (const node of el.querySelectorAll('.shell-card, .lab-card, .lab-input, .lab uni-input, .lab uni-textarea, .lab-caption, .lab-muted, .lab-error, .lab uni-button.danger')) {
      if (!node.getClientRects().length) continue;
      if (node.matches('.lab-error')) checks.push([node, text, '--danger']);
      else if (node.matches('.lab-caption, .lab-muted')) checks.push([node, text, '--muted']);
      else if (node.matches('.danger')) {
        // 工具栏用红字，普通删除按钮用红底。
        const toolbar = node.closest('.storage-actions, .container-actions');
        checks.push([node, background, toolbar ? '--surface' : '--danger'],
          [node, text, toolbar ? '--danger' : '--danger-text']);
      }
      else if (node.matches('.shell-card')) checks.push([node, background, '--surface']);
      else if (node.matches('uni-input, uni-textarea')) checks.push([node, text, '--text']);
      else if (node.matches('.lab-card')) {
        const actual = background(node);
        if (expected === 'dark' && /^rgb\(2[4-5]\d, 2[4-5]\d, 2[4-5]\d\)$/.test(actual)) problems.push('浅色卡片 ' + node.className);
      }
    }
    for (const [node, read, key] of checks) {
      const value = 'rgb(' + colors[key].slice(1, 7).match(/../g).map(c => parseInt(c, 16)).join(', ') + ')';
      if (!node || read(node) !== value) problems.push([node?.className || node?.tagName, key, node && read(node)].join(' '));
    }
    if (root.scrollWidth > innerWidth + 1) problems.push('页面溢出');
    return { expected, background: background(el), text: text(el), checks: checks.length, problems };
  }, { colors, expected });
  if (id === 'JobsRemoteKitsDemo') {
    const body = screen.frameLocator('iframe').locator('body');
    await body.locator('button:visible').first().waitFor();
    await body.evaluate((el, theme) => new Promise((resolve, reject) => {
      const until = performance.now() + 3000;
      function check() {
        if (getComputedStyle(el).colorScheme === theme) resolve();
        else if (performance.now() > until) reject(new Error('内页未同步外观'));
        else requestAnimationFrame(check);
      }
      check();
    }), expected);
    assert.equal(await body.evaluate(el => getComputedStyle(el).backgroundColor), rgb(colors['--surface']));
  }
  if (id === 'JobsMobileDBDemo') {
    const title = screen.locator('#jobs-mobile-db section h2').filter({ hasText: /SQLite 3\./ });
    await title.waitFor();
    assert.equal(await title.evaluate(el => getComputedStyle(el).color), rgb(colors['--text']));
  }
  return style;
}

async function inspect(browser, origin, mode) {
  // 固定模式从相反的系统外观启动，跟随系统在每个已打开的页面做一次明暗往返。
  const system = mode === 'light' ? 'dark' : 'light';
  const page = await browser.newPage({ locale: 'zh-CN', colorScheme: system, hasTouch: true,
    viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  page.setDefaultTimeout(25000);
  const errors = [];
  const rows = [];
  const home = page.locator('.home-page');
  const shot = name => page.screenshot({ path: resolve(out, 'screens', mode + '-' + name + '.png') });
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());

  async function openOptions() {
    await home.waitFor();
    if (await home.locator('.skip').isVisible()) await home.locator('.skip').tap();
    await home.locator('.chrome-button').last().tap();
    await home.locator('.quick-button').first().tap();
    const options = home.locator('.quick-options .option');
    assert.equal(await options.count(), 3);
    return options.nth(themeModes.findIndex(([key]) => key === mode));
  }

  async function emulate(colorScheme) {
    await page.emulateMedia({ colorScheme });
    await page.waitForFunction(value => document.documentElement.dataset.theme === value,
      mode === 'system' ? colorScheme : mode);
  }

  try {
    assert.ok((await page.goto(origin)).ok());
    await (await openOptions()).tap();
    await page.reload();
    assert.ok(await (await openOptions()).evaluate(el => el.classList.contains('option-selected')));
    await home.locator('.menu-mask').tap({ position: { x: 35, y: 420 } });
    await emulate(opposite(system));
    await emulate(system);
    const expected = mode === 'system' ? system : mode;
    assert.deepEqual((await checkScreen(page, 'home', expected)).problems, []);
    await shot('home');
    await walkCatalog(page, 'zh-Hans', async ({ id, title }, kind) => {
      const states = [await checkScreen(page, id, expected)];
      if (samples.has(id)) await shot(id);
      if (mode === 'system') {
        await emulate('dark');
        states.push(await checkScreen(page, id, 'dark'));
        await emulate('light');
        states.push(await checkScreen(page, id, 'light'));
      }
      rows.push({ id, title, kind, states });
    });
    assert.equal(new Set(rows.map(row => row.id)).size, 170);
    const issues = rows.filter(r => r.states.some(s => s.problems.length));
    console.log(mode, rows.length, '项', rows.reduce((n, r) => n + r.states.length, 0), '次配色检查，异常',
      errors.length, '配色或布局异常', issues.length);
    assert.deepEqual(issues.map(r => r.id), []);
    if (mode === 'system') await inspectPanels(page, palette, emulate, rgb);
    assert.deepEqual(errors, []);
  } catch (error) {
    console.error(mode, page.url(), error.message);
    await shot('failure');
    throw error;
  } finally {
    await writeFile(resolve(out, mode + '.json'), JSON.stringify({ mode, system, rows, errors }, null, 2));
    await page.close();
  }
}

const { server, origin } = await serveH5();
let browser;
try {
  browser = await chromium.launch({ channel: process.env.JOBS_BROWSER_CHANNEL || 'chrome' });
  console.log('Chrome', browser.version());
  await inspectStartup(browser, origin);
  const results = await Promise.allSettled(themeModes.map(([mode]) => inspect(browser, origin, mode)));
  const failures = results.filter(r => r.status === 'rejected').map(r => r.reason);
  if (failures.length) throw new AggregateError(failures, 'H5 主题回归失败');
} finally {
  await browser?.close();
  server.close();
}
