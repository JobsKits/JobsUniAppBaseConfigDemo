import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('../../', import.meta.url));
const family = process.argv[2];
const isUni = family === 'uni-app';
const output = join(root, 'build', 'Automation', new Date().toISOString().replaceAll(':', '-') + '-' + process.pid);
const terminalTool = process.env.JOBS_WEBSOCKET_CHAT_TOOL || fileURLToPath(new URL(
  '../../../JobsBaseConfig@JobsSwiftBaseConfigDemo/Scripts/tools/【MacOS】websocket_chat.command/websocket_chat.dart',
  import.meta.url,
));
const children = [];
const steps = [];
const pageErrors = [];
const reports = [];
let browser;
let page;
let success = false;
await mkdir(output, { recursive: true });

function launch(name, executable, args) {
  const child = spawn(executable, args, { cwd: root, stdio: ['pipe', 'pipe', 'pipe'] });
  children.push(child);
  const report = { name, text: '', error: undefined };
  reports.push(report);
  child.on('error', error => { report.error = error; });
  for (const stream of [child.stdout, child.stderr]) {
    stream.setEncoding('utf8');
    stream.on('data', data => { report.text = (report.text + data).slice(-100_000); });
  }
  return { child, report };
}

async function stop(child) {
  if (!child.pid || child.exitCode !== null || child.signalCode !== null) return;
  const exited = once(child, 'exit').catch(() => {});
  child.kill('SIGTERM');
  await Promise.race([exited, delay(2000)]);
  if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
}

async function freePort() {
  const listener = createServer();
  listener.listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const port = listener.address().port;
  await new Promise((resolve, reject) => listener.close(error => error ? reject(error) : resolve()));
  return port;
}

async function waitFor(probe, retryTime = 25_000) {
  const expires = Date.now() + retryTime;
  do {
    if (await probe()) return;
    await delay(100);
  } while (Date.now() < expires);
  throw new Error('等待条件超时');
}

function checkChild({ child, report }) {
  if (report.error) throw report.error;
  if (child.exitCode !== null || child.signalCode !== null) {
    throw new Error(report.name + ' 提前退出：' + report.text);
  }
}

async function step(name, action) {
  const start = Date.now();
  try {
    await action();
    steps.push({ name, status: 'passed', durationMs: Date.now() - start });
    console.log('通过', name);
  } catch (error) {
    steps.push({ name, status: 'failed', durationMs: Date.now() - start, error: String(error) });
    throw error;
  }
}

try {
  assert.ok(['javascript', 'vue3', 'uni-app'].includes(family), '未知工程类型');
  const appPort = await freePort();
  let chatPort;
  do {
    chatPort = await freePort();
  } while (chatPort === appPort);
  const base = 'http://127.0.0.1:' + appPort;
  const endpoint = 'ws://127.0.0.1:' + chatPort + '/';
  const route = isUni ? '/#/pages/demo/index?id=JobsWebSocketDemoVC' : '/#demo/JobsWebSocketDemoVC';
  const cli = isUni
    ? ['node_modules/@dcloudio/vite-plugin-uni/bin/uni.js', '-p', 'h5']
    : ['node_modules/vite/bin/vite.js', '--bypass-lock'];
  const app = launch('frontend', process.execPath, [...cli, '--host', '127.0.0.1', '--port', String(appPort), '--strictPort']);
  const chat = launch('websocket-chat', process.env.JOBS_DART_BIN || 'dart', [terminalTool, String(chatPort)]);
  await step('开发服务与 websocket_chat 启动', async () => {
    await waitFor(async () => {
      checkChild(app);
      checkChild(chat);
      return chat.report.text.includes('WebSocket 已监听 IPv4 端口 ' + chatPort) &&
        await fetch(base, { signal: AbortSignal.timeout(1000) }).then(response => response.ok).catch(() => false);
    });
  });
  await step('Chrome 打开项目首页与 WebSocket Demo', async () => {
    browser = await chromium.launch({ channel: process.env.JOBS_BROWSER_CHANNEL || 'chrome' });
    page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 430, height: 900 } });
    page.setDefaultTimeout(12_000);
    page.on('pageerror', error => pageErrors.push(error.message));
    assert.ok((await page.goto(base)).ok());
    assert.ok((await page.goto(base + '/?automation=1' + route.slice(1))).ok());
    const address = isUni ? page.getByTestId('chat-address').locator('input') : page.getByTestId('chat-address');
    await address.waitFor();
    assert.equal(await address.inputValue(), 'ws://127.0.0.1:8765/');
    await address.fill(endpoint);
    assert.equal(await address.inputValue(), endpoint);
  });
  const status = () => page.getByTestId('chat-status');
  const feed = () => page.getByTestId('chat-feed');
  await step('连接真实 WebSocket 并发送网页消息', async () => {
    await page.getByTestId('chat-connect').click();
    await status().filter({ hasText: /已连接|Connected/ }).waitFor();
    const draft = isUni ? page.getByTestId('chat-draft').locator('input') : page.getByTestId('chat-draft');
    await draft.fill('浏览器消息 Browser to terminal');
    await page.getByTestId('chat-send').click();
    await waitFor(() => {
      checkChild(chat);
      return chat.report.text.includes('浏览器消息 Browser to terminal');
    }, 5000);
  });
  await step('终端回发消息并保留页面截图', async () => {
    chat.child.stdin.write('终端回发 Terminal to browser\n');
    await feed().filter({ hasText: '终端回发 Terminal to browser' }).waitFor();
    await page.screenshot({ path: join(output, 'websocket-chat.png'), fullPage: true });
  });
  await step('主动断开并核对浏览器异常', async () => {
    await page.getByTestId('chat-disconnect').click();
    await status().filter({ hasText: /已断开|Disconnected/ }).waitFor();
    await waitFor(() => chat.report.text.includes('已断开'), 5000);
    assert.deepEqual(pageErrors, []);
  });
  success = true;
} catch (error) {
  console.error(error);
  if (page) await page.screenshot({ path: join(output, 'failure.png'), fullPage: true, timeout: 3000 }).catch(() => {});
  process.exitCode = 1;
} finally {
  await browser?.close().catch(() => {});
  await Promise.all(children.map(stop));
  await Promise.all(reports.map(report => writeFile(join(output, report.name + '.log'), report.text)));
  await writeFile(join(output, 'result.json'), JSON.stringify({ family, success, steps, pageErrors }, null, 2) + '\n');
  console.log('巡检记录', output);
}
