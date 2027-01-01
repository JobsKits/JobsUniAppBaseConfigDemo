import assert from 'node:assert/strict';
import { serveH5 } from './serve-h5.mjs';
import { chromium } from 'playwright';
import { loadPackage } from './load-package.mjs';

const { server, origin } = await serveH5();
let browser;
try {
  browser = await chromium.launch({ channel: process.env.JOBS_BROWSER_CHANNEL || 'chrome' });
  const page = await browser.newPage({
    locale: 'zh-CN', viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block',
  });
  const errors = [];
  page.setDefaultTimeout(8000);
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  assert.ok((await page.goto(origin)).ok(), '请先执行 npm run build:h5');
  const home = page.locator('.home-page');
  const lab = page.locator('.demo-content .lab, .demo-content .media-lab, .demo-content .engine-bridge');
  const action = label => lab.getByText(label, { exact: true }).tap();
  const back = async () => {
    await page.locator('.chrome-back').tap();
    await home.waitFor();
  };
  async function open(group, label, id) {
    const header = home.locator('.shell-group-button').filter({ hasText: group });
    const entry = home.locator('.shell-card').filter({ has: page.locator('.group-title').filter({ hasText: group }) })
      .locator('.demo-row').filter({ hasText: label });
    await header.waitFor();
    if (!await entry.count()) await header.tap();
    await entry.tap();
    await lab.waitFor();
    assert.equal(new URLSearchParams(new URL(page.url()).hash.split('?')[1]).get('id'), id);
  }

  async function startHome() {
    await home.waitFor();
    if (await home.locator('.skip').isVisible()) await home.locator('.skip').tap();
  }
  async function themeOptions() {
    await home.locator('[aria-label="功能菜单"]').tap();
    await home.locator('[aria-label="主题切换"]').tap();
    assert.deepEqual(await home.locator('.quick-options .shell-row-label').allTextContents(), ['跟随系统', '白天', '黑夜']);
  }
  const expectBackground = rgb => page.waitForFunction(color => {
    const header = document.querySelector('.home-page .lab-chrome');
    return header && getComputedStyle(header).backgroundColor === color;
  }, rgb);

  await startHome();
  for (const [width, height] of [[834, 1194], [1194, 834], [320, 834], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(() => {
      const clock = document.querySelector('.home-page .clock').getBoundingClientRect();
      const group = document.querySelector('.shell-group-button').getBoundingClientRect();
      return clock.height > 0 && clock.bottom <= group.top && document.documentElement.scrollWidth <= innerWidth;
    });
  }
  for (const [name, engine, id] of [['Unity WebGL', 'unity', 'UnityDemoVC'], ['Flutter Web', 'flutter', 'FlutterDemoVC']]) {
    await open('Unity · Flutter', name, id);
    const child = page.locator('iframe[src*="jobs-bridge.html"]').contentFrame();
    await child.locator('[data-tab="' + engine + '"][aria-pressed="true"]').waitFor({ timeout: 5000 });
    await page.evaluate(() => window.postMessage('jobs:99:web:click', location.origin));
    await child.locator('#send').click();
    await child.locator('li').filter({ hasText: '← host · #1 · 1' }).waitFor({ timeout: 5000 });
    await child.locator('[data-tab="web"]').click();
    await child.locator('#send').click();
    await child.locator('li').filter({ hasText: '← host · #2 · 2' }).waitFor({ timeout: 5000 });
    await back();
  }
  console.log('通过 Unity、Flutter 本地演练、来源核对、网页回执和离页重置');
  const dark = 'rgb(16, 17, 20)';
  const light = 'rgb(255, 255, 255)';
  for (const [mode, system, expected] of [
    ['白天', 'dark', light],
    ['黑夜', 'light', dark],
    ['跟随系统', 'dark', dark],
  ]) {
    await page.emulateMedia({ colorScheme: system });
    await themeOptions();
    await home.locator('.option').filter({ hasText: mode }).tap();
    await expectBackground(expected);
    await page.reload();
    await startHome();
    await expectBackground(expected);
    await themeOptions();
    assert.equal(await home.locator('.option-selected .shell-row-label').textContent(), mode);
    await home.locator('.menu-mask').tap({ position: { x: 55, y: 350 } });
  }
  await page.emulateMedia({ colorScheme: 'light' });
  await expectBackground(light);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expectBackground(dark);
  console.log('通过 首页白天、黑夜和跟随系统三态切换、逐项刷新恢复及系统外观实时跟随');

  await open('基础功能与导航容器', '九宫格', 'JobsMediaGridDemoVC');
  assert.equal(await page.locator('.demo-content').evaluate(el => getComputedStyle(el).getPropertyValue('--bg').trim()), '#101114');
  const edit = lab.locator('.media-mode uni-switch');
  const add = lab.locator('.jum-add');
  await add.waitFor();
  const count = await lab.locator('.jum-asset').count();
  assert.equal(count, 4);
  await edit.tap();
  await add.waitFor({ state: 'detached' });
  await edit.tap();
  await add.tap();
  await lab.locator('.source-sheet').waitFor();
  assert.deepEqual((await lab.locator('.source-action').allTextContents()).map(text => text.trim()), ['相册', '相机', '取消']);
  await lab.locator('.source-cancel').tap();
  await lab.locator('.source-sheet').waitFor({ state: 'detached' });
  assert.equal(await lab.locator('.jum-asset').count(), count);
  await back();
  console.log('通过 新页面夜间配色、九宫格编辑切换与媒体来源菜单取消');

  await open('一些常见功能模块页面', '消息', 'MessageListDemoVC');
  await lab.locator('.message-entry uni-button').filter({ hasText: '进阶系统消息页面' }).tap();
  const rows = lab.locator('.advanced-list-cell');
  const list = lab.locator('.advanced-list-cells:not(.grid)');
  await list.waitFor();
  const messages = await rows.allTextContents();
  assert.ok(messages.length > 1);
  await action('网格');
  await lab.locator('.advanced-list-cells.grid').waitFor();
  assert.deepEqual(await rows.allTextContents(), messages);
  await action('列表');
  await list.waitFor();
  await lab.locator('.advanced-list-toolbar-actions [aria-label="取消"]').tap();
  await list.waitFor({ state: 'detached' });
  await back();
  await page.emulateMedia({ colorScheme: 'light' });
  await expectBackground(light);
  console.log('通过 进阶系统消息列表与网格往返、数据保持和取消');

  await open('实用工具集', '二维码/条形码', 'QRCodeDemoVC');
  await page.waitForFunction(() => {
    const canvases = [...document.querySelectorAll('.barcode-lab canvas')];
    return canvases.length === 3 && canvases.every(canvas => {
      const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
      let black = 0;
      let white = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] !== 255) continue;
        if (data[i] === 0) black++;
        if (data[i] === 255) white++;
      }
      return black > 100 && white > 100;
    });
  });
  const line = await page.locator('#jobs-uni-barcode canvas').evaluate(canvas => {
    const { data } = canvas.getContext('2d').getImageData(0, 30, canvas.width, 1);
    return Array.from({ length: canvas.width }, (_, i) => data[i * 4] < 128 ? '1' : '0').join('');
  });
  const { encodeCode128 } = await loadPackage('@jobs-uni/barcode');
  const bits = encodeCode128('JOBS-2025-10-18');
  assert.equal(line.replace(/^0+|0+$/g, ''), bits, '画布必须完整保留 200 个等宽码元');
  assert.match(line, /^0{10,}1.+10{10,}$/);
  await back();
  console.log('通过 二维码、带图标二维码和 Code128 逐码元比对');

  await open('富文本/普通文本处理', '字符串压缩、解压', 'JobsStringCompressionDemoVC');
  const sample = 'Jobs 压缩示例 🌐';
  await lab.locator('textarea').fill(sample);
  await action('开始压缩');
  await lab.locator('.lab-output').filter({ hasText: /^Sm9ic1psaWI/ }).waitFor();
  await action('字符串解压');
  await action('开始解压');
  await lab.locator('.lab-output').filter({ hasText: sample }).waitFor();
  await lab.locator('textarea').fill('!');
  await action('开始解压');
  await lab.getByText('Base64 格式无效').waitFor();
  await back();
  console.log('通过 压缩、解压和异常提示');

  await open('实用工具集', '身份证号码校验', 'CNIDDemoVC');
  await action('开始校验');
  await lab.locator('.lab-error').waitFor();
  await action('自动填入示例');
  await action('开始校验');
  await lab.getByText('格式校验通过').waitFor();
  await back();

  await open('实用工具集', '图形验证码', 'JobsSwiftGraphicCaptchaDemoVC');
  await action('阿拉伯数字');
  await action('+');
  const glyphs = await lab.locator('.glyph').allTextContents();
  assert.match(glyphs.join(''), /^[2-9]{6}$/);
  await lab.locator('input').fill(glyphs.join(''));
  await action('校验');
  await lab.getByText('校验通过', { exact: true }).waitFor();
  await back();
  console.log('通过 证件示例、空值和验证码选择校验');

  await open('安全推页面', 'UIView支持上下左右Push', 'JobsViewPushDemoVC');
  await action('Push BView');
  const panel = lab.locator('.push-panel');
  await panel.waitFor();
  // 组件在入场动画完成后才开始接收拖动。
  await page.locator('.push-scrim.visible').waitFor();
  await page.waitForTimeout(300);
  const bounds = await panel.boundingBox();
  const session = await page.context().newCDPSession(page);
  const start = { x: bounds.x + 30, y: bounds.y + 25 };
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...start, x: start.x + 100 }] });
  await lab.locator('.push-panel.dragging').waitFor();
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await panel.waitFor({ state: 'detached' });
  await session.detach();
  await back();
  console.log('通过 方向推页触控拖动与返回');

  for (const [name, id] of [['uni Storage', 'UniStorageDemo'], ['IndexedDB', 'UniIndexedDBDemo']]) {
    await open('数据库', name, id);
    await lab.getByText('查到 0 条记录').waitFor();
    await lab.locator('.database-fields input').first().fill('样本');
    await lab.locator('.database-fields input').last().fill('24');
    await action('新增');
    await lab.locator('.record').filter({ hasText: '样本 · 24' }).tap();
    await lab.locator('.database-fields input').last().fill('25');
    await action('修改选中项');
    await lab.getByText('样本 · 25').waitFor();
    await lab.locator('.database-query input').fill('26');
    await action('按年龄筛选');
    await lab.getByText('查到 0 条记录').waitFor();
    assert.equal(await lab.locator('.record').count(), 0);
    await back();
    await open('数据库', name, id);
    await lab.locator('.record').filter({ hasText: '样本 · 25' }).tap();
    await action('删除选中项');
    await page.getByText('确定', { exact: true }).tap();
    await lab.getByText('已删除', { exact: true }).waitFor();
    assert.equal(await lab.locator('.record').count(), 0);
    await back();
    console.log('通过', name, '增改、筛选、重新进入与确认删除');
  }
  await open('数据库', 'SQLite', 'UniAppSQLiteDemo');
  await lab.getByText('当前平台不可运行').waitFor();
  await back();

  await home.getByRole('button', { name: '侧滑菜单' }).tap();
  await home.locator('.drawer-row').filter({ hasText: '崩溃日志' }).tap();
  await page.locator('.log-actions').getByText('刷新').tap();
  await page.getByText('暂无本机运行错误').waitFor();
  await back();
  await page.close();
  assert.deepEqual(errors, []);
  console.log('通过 SQLite 平台提示和侧栏诊断，未捕获异常 0，Chrome', browser.version());
} finally {
  await browser?.close();
  server.close();
}
