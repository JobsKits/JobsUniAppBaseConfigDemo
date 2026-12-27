import assert from 'node:assert/strict';

// 已打开的菜单与弹窗也要换色，不能靠关闭重进获取新样式。
export async function inspectPanels(page, palette, emulate, rgb) {
  const home = page.locator('.home-page:visible');
  const tap = selector => page.locator(selector).first().tap();
  const back = () => tap('.chrome-back:visible');
  const colors = async (selector, expected, role, property = 'backgroundColor') => {
    const target = page.locator(selector).first();
    await target.waitFor();
    const actual = await target.evaluate(async (el, name) => {
      // 开关带 100 ms 颜色过渡，仅等正在进行的 CSS 过渡完成。
      const transitions = el.getAnimations().filter(a => a instanceof CSSTransition);
      await Promise.allSettled(transitions.map(a => a.finished));
      return getComputedStyle(el)[name];
    }, property);
    assert.equal(actual, rgb(palette[expected][role]), selector + ' ' + expected + ' ' + role);
  };
  async function flip(selector, role, property) {
    for (const value of ['dark', 'light']) {
      await emulate(value);
      await colors(selector, value, role, property);
    }
  }
  await home.waitFor();
  await home.locator('.chrome-button').last().tap();
  await tap('.quick-button');
  await flip('.option-selected', '--accent');
  await tap('.quick-button');
  await tap('.function-menu > .shell-row');
  await flip('.input-row', '--surface');
  const input = page.locator('.search-input input');
  await input.fill('九宫格');
  await flip('.hit', '--highlight');
  assert.equal(await input.inputValue(), '九宫格');
  for (const [id, button, panel, cancel] of [
    ['UIAlertDemoVC', '.lab uni-button', '.uni-modal', '.uni-modal__btn_default'],
    ['BRPickerDemoVC', '.lab uni-picker', '.uni-picker-custom', '.uni-picker-action-cancel'],
    ['ToastDemoVC', '.lab uni-button', '.uni-toast', null],
  ]) {
    await input.fill(id);
    await flip('.search-body .shell-card', '--surface');
    assert.equal(await input.inputValue(), id);
    await tap('.search-body .shell-card .shell-row');
    await tap(button);
    await flip(panel, '--raised');
    if (cancel) await tap(cancel);
    await page.locator(panel).waitFor({ state: 'hidden' });
    await back();
    await input.waitFor();
    assert.equal(await input.inputValue(), id);
  }
  await tap('.input-row .clear');
  await tap('.history-label .clear');
  await flip('.history-confirm', '--surface');
  await page.locator('.history-confirm-actions uni-button').last().tap();
  await back();
  await home.waitFor();
  console.log('通过 快捷菜单、搜索高亮与输入保留、确认框、日期选择器、提示和历史弹窗');

  for (const [index, view] of ['device', 'crashes', 'recent', 'settings', 'about'].entries()) {
    await home.locator('.chrome-button').first().tap();
    await flip('.drawer-panel', '--bg');
    await home.locator('.drawer-row').nth(index).tap();
    const pagePath = view === 'settings' ? 'pages/settings/index' : 'view=' + view;
    await page.waitForURL(url => url.hash.includes(pagePath));
    await flip('.lab-page:visible .lab-chrome', '--bg');
    if (view === 'settings') {
      const row = page.locator('.settings-page .shell-row').filter({ hasText: '主题切换' });
      assert.equal(await page.locator('.settings-page .chrome-side').last().locator('uni-button').count(), 0);
      for (const [mode, name] of [['light', '白天'], ['dark', '黑夜'], ['system', '跟随系统']]) {
        await row.tap();
        assert.equal((await row.innerText()).trim(), '主题切换：' + name);
        for (const os of ['dark', 'light']) {
          await page.emulateMedia({ colorScheme: os });
          const expected = mode === 'system' ? os : mode;
          await page.waitForFunction(value => document.documentElement.dataset.theme === value, expected);
          await colors('.settings-page .shell-card', expected, '--raised');
          await colors('.settings-page .uni-switch-input', expected, '--switch');
        }
      }
    } else if (view === 'recent') {
      await flip('.lab-page:visible .shell-card', '--surface');
    } else {
      await flip('.lab-page:visible .device-card', '--raised');
    }
    await back();
    await home.waitFor();
  }
  await tap('.clock');
  await flip('.zone-time', '--text', 'color');
  await back();
  await home.waitFor();
  await colors('.clock', 'light', '--accent');
  console.log('通过 侧栏五个目的页、设置内循环及锁定、开关、世界时钟与返回首页');
}

export async function inspectStartup(browser, origin) {
  for (const [choice, system, expected] of [
    ['light', 'dark', 'light'], ['dark', 'light', 'dark'],
    ['glass', 'dark', 'dark'], ['denied', 'light', 'light'],
  ]) {
    const page = await browser.newPage({ locale: 'en-US', colorScheme: system,
      hasTouch: true, viewport: { width: 320, height: 740 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      await page.addInitScript(mode => {
        if (mode === 'denied') {
          for (const key of ['localStorage', 'sessionStorage']) {
            Object.defineProperty(window, key, {
              configurable: true, get() { throw new DOMException('Blocked', 'SecurityError'); },
            });
          }
        } else {
          localStorage.setItem('jobs.uni.shell.prefs.v1', JSON.stringify({ type: 'object',
            data: { theme: mode, installDate: 1, showSplash: false } }));
        }
      }, choice);
      // 暂缓主包，先核对初始化脚本，再放行同一次加载的应用。
      let resume;
      const gate = new Promise(resolve => { resume = resolve; });
      await page.route('**/assets/*.js', async route => { await gate; await route.continue(); });
      await page.goto(origin, { waitUntil: 'commit' });
      try {
        await page.waitForFunction(value => document.documentElement.style.colorScheme === value, expected);
      } finally {
        resume();
      }
      const home = page.locator('.home-page');
      await home.waitFor();
      if (await home.locator('.skip').isVisible()) await home.locator('.skip').tap();
      assert.equal(await page.locator('html').getAttribute('data-theme'), expected);
      await home.locator('.chrome-button').last().tap();
      await home.locator('.quick-button').first().tap();
      const options = home.locator('.quick-options .option');
      assert.equal(await options.count(), 3);
      if (choice === 'glass' || choice === 'denied') {
        assert.ok(await options.first().evaluate(el => el.classList.contains('option-selected')));
      }
      await options.nth(expected === 'light' ? 2 : 1).tap();
      await page.waitForFunction(value => document.documentElement.dataset.theme !== value, expected);
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  }
  console.log('通过 320 px 英文首屏、手动锁定、旧值回退、存储不可用时切换');
}
