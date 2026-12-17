import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const dist = fileURLToPath(new URL('../../dist/build/h5/', import.meta.url));
const mime = { '.mjs': 'text/javascript', '.js': 'text/javascript', '.css': 'text/css',
  '.html': 'text/html', '.wasm': 'application/wasm', '.json': 'application/json' };
const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = resolve(dist, path === '/' ? 'index.html' : '.' + path);
    if (!file.startsWith(resolve(dist) + sep)) throw new Error('path');
    const data = await readFile(file);
    response.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' });
    response.end(data);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await chromium.launch({ channel: process.env.JOBS_BROWSER_CHANNEL || 'chrome' });
  const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(10000);
  const base = 'http://127.0.0.1:' + server.address().port + '/?automation=1';
  await page.addInitScript(() => {
    window.records = [];
    addEventListener('jobs-mobile-db', ({ detail }) => {
      const { rows, ...metrics } = detail;
      window.records.push({ ...metrics, first: rows?.at(0)?.id, last: rows?.at(-1)?.id });
    });
  });
  await page.goto(base);
  const group = page.locator('.group-head.shell-group-button').filter({hasText:'数据库'});
  const entry = page.locator('.demo-row').filter({hasText:'JobsMobileDB'});
  await group.click();
  await entry.first().waitFor();
  assert.equal(await entry.count(), 1);
  await entry.click();
  await page.locator('[data-action="seed"]').waitFor();
  const records = [];
  async function step(key, count, pending, sent, account = 'A', pageIndex = 0) {
    const before = key ? await page.evaluate(() => window.records.length) : 0;
    if (key) await page.locator('[data-action="' + key + '"]').click();
    await page.waitForFunction(n => window.records.length > n, before);
    const result = await page.evaluate(() => window.records.at(-1));
    records.push(result);
    assert.equal(result.verified, true);
    assert.equal(result.account, account);
    assert.equal(result.version, '0.1.0-dev');
    assert.equal(result.engine, '3.53.0');
    if (key === 'bench') {
      assert.equal(result.bench.count, 10000);
      assert.equal(result.bench.batchesMs.length, 10);
    } else {
      assert.deepEqual([result.count, result.pending, result.sent, result.page], [count, pending, sent, pageIndex]);
      assert.equal(result.first, count ? count - pageIndex * 50 : undefined);
      assert.equal(result.last, count ? Math.max(1, count - pageIndex * 50 - 49) : undefined);
    }
    for (const [name, value] of Object.entries({ count, pending, sent })) {
      assert.equal(await page.locator('[data-metric="' + name + '"]').textContent(), String(value));
    }
  }
  await step(null, 0, 0, 0);
  await step('seed', 1000, 0, 0);
  await step('send', 1001, 1, 0);
  await page.reload();
  await step(null, 1001, 1, 0);
  await step('reopen', 1001, 1, 0);
  await step('next', 1001, 1, 0, 'A', 1);
  await step('prev', 1001, 1, 0);
  await step('ack', 1001, 0, 1);
  await step('ack', 1001, 0, 1);
  await step('rollback', 1001, 0, 1);
  await step('reopen', 1001, 0, 1);
  await step('B', 0, 0, 0, 'B');
  await step('seed', 1000, 0, 0, 'B');
  await step('A', 1001, 0, 1);
  await step('bench', 1001, 0, 1);
  await step('reopen', 1001, 0, 1);
  if (process.env.JOBS_DEMO_CAPTURE) await page.screenshot({ path: process.env.JOBS_DEMO_CAPTURE });
  page.once('dialog', dialog => dialog.accept());
  await step('reset', 0, 0, 0);
  await step('seed', 1000, 0, 0);
  await step('reopen', 1000, 0, 0);
  await step('B', 1000, 0, 0, 'B');
  await page.getByRole('button', { name: /返回/ }).first().click();
  await group.waitFor();
  assert.equal(await page.locator('[data-action="seed"]').count(), 0);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ timestamp: new Date().toISOString(), browser: browser.version(),
    platform: process.platform, arch: process.arch, node: process.version, viewport: page.viewportSize(),
    home: true, returned: true, errors, records }, null, 2));
} finally {
  await browser?.close();
  server.close();
}
