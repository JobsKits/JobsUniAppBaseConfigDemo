import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { items as sites } from './Content.mjs';
import { packagesDir } from '../workspaces.mjs';

const base = resolve(process.argv[2] || packagesDir);
const siteDir = existsSync(resolve(base, '.官网/index.html')) ? '.官网' : '官网';
const entry = (folder = '') => resolve(base, folder, siteDir, 'index.html');
const desktop = { width: 1280, height: 850 };
const narrow = { width: 320, height: 720 };
const errors = [];
const counts = { webgl: 0, fallback: 0, diagrams: 0, copies: 0 };

async function navigation(page) {
  const { links, headings, unsafe } = await page.evaluate(() => {
    const text = node => node.textContent.trim().replace(/\s+/g, ' ');
    return {
      links: [...document.querySelectorAll('nav a[href^="#"]')].map(a => [decodeURIComponent(a.hash.slice(1)), text(a)]),
      headings: [...document.querySelectorAll('section[id] > h2')].map(h => [h.parentNode.id, text(h)]),
      unsafe: [...document.links].filter(a =>
        (a.matches('a[data-card]') || /^https?:$/.test(a.protocol))
        && (a.target !== '_blank' || !a.relList.contains('noopener'))
      ).map(a => a.href),
    };
  });
  assert.ok(links.length > 0, '缺少分组导航');
  assert.equal(new Set(headings.map(([id]) => id)).size, headings.length, '分组锚点重复');
  assert.deepEqual(links, headings, '导航与章节名称、顺序或锚点不符');
  assert.deepEqual(unsafe, [], '外链需要新标签页和 noopener');
  return links;
}

async function verifyExample(page, item) {
  assert.equal(await page.title(), item.folder);
  assert.equal((await page.locator('h1').textContent()).trim(), item.folder);
  const snippets = (await page.locator('pre > code').allTextContents()).map(text => text.trim());
  assert.ok(snippets.includes(item.example.trim()), '官网与组件清单的接入示例不一致');
  const diagrams = page.locator('.diagram svg');
  await diagrams.nth(1).waitFor({ state: 'attached' });
  assert.equal(await diagrams.count(), 2, '应有架构与关键流程两张图');
  for (const [index, chart] of (await diagrams.all()).entries()) {
    assert.ok(await chart.locator('path, rect, polygon').count(), '图表未渲染');
    const labels = await chart.locator('g.node text').allTextContents();
    const expected = [...item.graphs[index].matchAll(/\["([^"]+)"\]/g)].map(match => match[1]);
    const normalize = label => label.replace(/\s+/g, '');
    assert.deepEqual(labels.map(normalize).sort(), expected.map(normalize).sort(), '图表节点与 Mermaid 源码不一致');
    assert.doesNotMatch(await chart.textContent(), /Syntax error in text/i);
    counts.diagrams++;
  }
  for (const diagram of await page.locator('.diagram').all()) {
    const view = diagram.locator('.viewport');
    await diagram.locator('[data-plus]').click();
    assert.equal(await diagram.locator('output').textContent(), '130%');
    await view.press('ArrowRight');
    assert.match(await view.locator('svg').evaluate(n => n.style.transform), /translate\(28px/);
    await view.press('0');
    assert.equal(await diagram.locator('output').textContent(), '100%');
  }
  const buttons = page.locator('button[data-copy]');
  assert.equal(await buttons.count(), snippets.length, '每段源码都应当可以复制');
  for (const button of await buttons.all()) await button.click();
  const copied = await page.evaluate(() => window.__copied.map(value => value.trim()));
  assert.deepEqual(copied.sort(), snippets.sort(), '复制的代码与原文有差异');
  counts.copies += copied.length;
}

async function renderedColors(page) {
  return page.evaluate(() => {
    const colors = {};
    for (const [selector, properties] of Object.entries({
      'body, header, #theme, .sample, .sample button, mark': ['color', 'backgroundColor'],
      '.ring': ['backgroundImage'],
      '.slice': ['color'],
      '.diagram .node > .label-container': ['fill', 'stroke'],
      '.diagram .label text, .diagram marker path': ['fill'],
      '.diagram .edgePaths path': ['stroke'],
    })) {
      document.querySelectorAll(selector).forEach((node, index) => {
        const css = getComputedStyle(node);
        for (const name of properties) colors[[selector, index, name].join(' ')] = css[name];
      });
    }
    return colors;
  });
}

async function verifyRing(page) {
  const values = await page.locator('.ring .slice').evaluateAll(slices => slices.map(slice => ({
    group: slice.querySelector('[data-i18n]').textContent,
    count: slice.querySelector('b').innerText,
    share: slice.lastElementChild.innerText,
    visible: slice.checkVisibility() && slice.offsetWidth > 0 && slice.offsetHeight > 0,
  })));
  const expected = await page.locator('.categories button[data-group]').evaluateAll(buttons => buttons.slice(1).map(button => ({
    key: button.dataset.group, group: button.querySelector('span').textContent,
  })));
  assert.equal(await page.locator('.ring .total').innerText(), String(sites.length));
  assert.deepEqual(values, expected.flatMap(({ key, group }) => {
    const count = sites.filter(site => site.group === key).length;
    return count ? [{ group, count: String(count), share: Math.round(count * 1000 / sites.length) / 10 + '%', visible: true }] : [];
  }), '分类环图的数量、占比或可见性有误');
}

async function verifyPage(page, item, directory) {
  const key = item?.key ?? 'index';
  await page.waitForLoadState('load');
  assert.equal(fileURLToPath(page.url()), entry(item?.folder));
  const scene = page.locator('button[data-scene="' + key + '"]');
  await scene.waitFor();
  const engine = await scene.getAttribute('data-renderer');
  assert.ok(engine === 'webgl' || engine === 'fallback', '模型未就绪');
  counts[engine]++;
  const result = scene.locator('output[data-result]');
  const initial = await result.textContent();
  assert.ok(initial);
  await scene.click();
  assert.notEqual(await result.textContent(), initial, '点击模型未改变输出');
  await scene.press('ArrowLeft');
  assert.equal(await result.textContent(), initial, '键盘无法回到上一步');

  await page.locator('[data-bottom]').click();
  await page.locator('[data-bottom]:disabled').waitFor();
  await page.locator('[data-top]').click();
  await page.locator('[data-top]:disabled').waitFor();
  const theme = page.locator('#theme');
  const language = page.locator('#language');
  const values = locator => locator.locator('option').evaluateAll(all => all.map(option => option.value).sort());
  assert.deepEqual(await values(theme), ['dark', 'light', 'system']);
  assert.deepEqual(await values(language), ['bo', 'de', 'en', 'es', 'fr', 'ja', 'ko', 'ru', 'system', 'zh-CN', 'zh-TW']);
  await language.selectOption('zh-CN');
  const chinese = await navigation(page);
  if (item) await verifyExample(page, item);
  else assert.ok((await page.title()).includes('uni-app/JobsByUniPackages'));
  await theme.selectOption('light');
  if (!item) await verifyRing(page);
  const light = await renderedColors(page);
  if (item) await page.locator('[data-plus]').first().click();
  await theme.selectOption('dark');
  await page.locator('html[data-theme="dark"]').waitFor();
  const dark = await renderedColors(page);
  assert.deepEqual(Object.keys(dark), Object.keys(light));
  for (const key in light) assert.notEqual(dark[key], light[key], key + ' 未响应主题');
  if (item) {
    assert.equal(await page.locator('.diagram output').first().textContent(), '130%', '主题切换丢失缩放');
    await directory.locator('html[data-theme="dark"]').waitFor();
    assert.equal(await directory.locator('#theme').inputValue(), 'dark', '目录未跟随子站的主题选择');
  }
  await page.reload();
  await scene.waitFor();
  assert.equal(await theme.inputValue(), 'dark', '未恢复上次选择的主题');
  assert.deepEqual(await renderedColors(page), dark, '刷新未恢复深色配色');
  await page.setViewportSize(narrow);
  if (!item) await verifyRing(page);
  for (const tag of ['zh-TW', 'bo', 'ja', 'fr', 'es', 'de', 'ru', 'ko', 'en']) {
    await language.selectOption(tag);
    assert.equal(await page.locator('html').getAttribute('lang'), tag);
    const text = await page.locator('[data-i18n]').allTextContents();
    if (tag !== 'zh-TW' && tag !== 'ja') assert.doesNotMatch(text.join(' '), /\p{Script=Han}/u, tag);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tag + ' · 320px');
  }
  await page.locator('html[lang="en"]').waitFor();
  assert.notDeepEqual(await navigation(page), chinese, '切换英文后导航未翻译');
  if (item) {
    await directory.locator('html[lang="en"]').waitFor();
    assert.equal(await directory.locator('#language').inputValue(), 'en', '目录未跟随子站的语言选择');
  }
  await scene.tap();
  assert.notEqual(await result.textContent(), initial, '窄屏点按模型未改变输出');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 1, '320px 视口横向溢出 ' + overflow + 'px');
  await page.setViewportSize(desktop);
  await page.emulateMedia({ colorScheme: 'dark' });
  await theme.selectOption('light');
  await page.locator('html[data-theme="light"]').waitFor();
  assert.deepEqual(await renderedColors(page), light, '固定白天应覆盖系统黑夜');
  const active = await result.textContent();
  await theme.selectOption('system');
  await page.locator('html[data-theme="dark"]').waitFor();
  assert.deepEqual(await renderedColors(page), dark, '跟随系统未同步黑夜');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.locator('html[data-theme="light"]').waitFor();
  assert.deepEqual(await renderedColors(page), light, '跟随系统未同步白天');
  assert.equal(await result.textContent(), active, '主题切换丢失模型交互状态');
  await language.selectOption('system');
  assert.deepEqual(await navigation(page), chinese, '系统语言未恢复为简体中文');
  assert.deepEqual(errors, [], '页面异常或站点资源不完整');
}

async function verifyDirectory(page) {
  const cards = page.locator('a[data-card]');
  const destinations = await cards.evaluateAll(links => links.map(a => a.href));
  const paths = destinations.map(url => fileURLToPath(url));
  assert.deepEqual([...paths].sort(), sites.map(site => entry(site.folder)).sort(), '目录链接与本地包清单不符');
  const search = page.locator('input[type="search"]');
  const visible = page.locator('a[data-card]:visible');
  for (const button of await page.locator('.categories button').all()) {
    const key = await button.getAttribute('data-group');
    await button.click();
    assert.equal(await visible.count(), sites.filter(site => key === '全部' || site.group === key).length);
  }
  await verifyRing(page);
  await page.locator('.categories button').first().click();
  await search.fill(sites[0].pkg.name);
  await page.waitForFunction(() => [...document.querySelectorAll('a[data-card]')].filter(a => a.getClientRects().length).length === 1);
  assert.equal(fileURLToPath(await visible.evaluate(a => a.href)), entry(sites[0].folder));
  await search.fill('');
  await visible.nth(sites.length - 1).waitFor();
  const home = page.url();
  for (const [i, item] of sites.entries()) {
    const card = cards.nth(paths.indexOf(entry(item.folder)));
    const [child] = await Promise.all([
      page.waitForEvent('popup'),
      i % 2 ? card.press('Enter') : card.click(),
    ]);
    try {
      await child.waitForLoadState('domcontentloaded');
      assert.ok(await child.evaluate(() => window.opener === null));
      await verifyPage(child, item, page);
      await page.locator('html[data-theme="light"]').waitFor();
      assert.equal(await page.locator('#theme').inputValue(), 'system', '目录未恢复系统跟随');
      assert.equal(page.url(), home);
      assert.equal(page.context().pages().length, 2, '一次访问应只打开一个新标签页');
    } catch (error) {
      throw new Error(item.folder + ' 官网验收失败', { cause: error });
    } finally {
      await child.close();
    }
  }
}

const browser = await chromium.launch({ channel: process.env.JOBS_BROWSER_CHANNEL || 'chrome' });
try {
  const context = await browser.newContext({
    locale: 'zh-CN', viewport: desktop, colorScheme: 'light', hasTouch: true,
    offline: true, serviceWorkers: 'block', reducedMotion: 'reduce',
  });
  context.setDefaultTimeout(8000);
  // 复制回调只写入隔离页内存，不接触系统剪贴板。
  await context.addInitScript(() => {
    window.__copied = [];
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true, value: { writeText: async text => { window.__copied.push(text); } },
    });
    document.addEventListener('copy', event => event.preventDefault(), true);
  });
  context.on('weberror', event => errors.push(event.error().message));
  context.on('requestfailed', request => errors.push(request.url() + ' ' + request.failure()?.errorText));
  context.on('request', request => {
    const url = new URL(request.url());
    if (/^https?:$/.test(url.protocol) ||
        (url.protocol === 'file:' && !fileURLToPath(url).startsWith(base + sep))) errors.push('站点依赖外部资源 ' + url.href);
  });

  const page = await context.newPage();
  await page.goto(pathToFileURL(entry()).href);
  await verifyPage(page);
  await verifyDirectory(page);
  assert.deepEqual(errors, []);
  console.log('离线官网通过', browser.version(), '汇总 1，组件', sites.length,
    'WebGL', counts.webgl, '二维回退', counts.fallback, '图表', counts.diagrams, '复制', counts.copies);
  console.log('已核验', base, '1280px／320px、鼠标与触控模拟、键盘、三主题配色与刷新恢复、图表缩放与模型状态、十种界面语言切换、分组与目录跳转。');
} finally {
  await browser.close();
}
