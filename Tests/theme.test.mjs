import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { loadPackage } from './load-package.mjs';

const shell = await loadPackage('@jobs-uni/shell');
const windows = JSON.parse(readFileSync(new URL('../src/theme.json', import.meta.url), 'utf8'));

function contrast(a, b) {
  const luminance = hex => hex.slice(1).match(/../g)
    .map(c => parseInt(c, 16) / 255)
    .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], .05);
  const ratio = luminance(a) / luminance(b);
  return Math.max(ratio, 1 / ratio);
}

test('两套颜色角色相同，窗口与页面同色，正文和按钮可读', () => {
  assert.deepEqual(Object.keys(shell.darkColors).sort(), Object.keys(shell.lightColors).sort());
  for (const [name, p] of [['light', shell.lightColors], ['dark', shell.darkColors]]) {
    assert.equal(windows[name].backgroundColor, p['--bg']);
    assert.equal(windows[name].navigationBarBackgroundColor, p['--bg']);
    for (const bg of ['--bg', '--surface', '--raised']) {
      for (const text of ['--text', '--muted', '--accent', '--success', '--danger']) {
        assert.ok(contrast(p[bg], p[text]) >= 4.5, [name, text, bg].join(' '));
      }
      for (const control of ['--control-track', '--switch']) {
        assert.ok(contrast(p[bg], p[control]) >= 3, [name, control, bg].join(' '));
      }
    }
    for (const key of ['--accent', '--highlight', '--danger', '--success', '--counter', '--jump']) {
      const ink = key === '--jump' ? '--accent-text' : key + '-text';
      assert.ok(contrast(p[key], p[ink]) >= 4.5, name + ' ' + key);
    }
  }
});

test('App、微信和通知均可提供主题，恢复前台或手动锁定不丢失模式', t => {
  const key = 'jobs.uni.shell.prefs.v1';
  const stored = new Map([[key, { theme: 'glass', installDate: 1 }]]);
  let info = { hostTheme: 'dark' };
  let notify;
  globalThis.uni = {
    getStorageSync: name => stored.get(name),
    setStorageSync: (name, value) => stored.set(name, value),
    getAppBaseInfo: () => info,
    onThemeChange: callback => { notify = callback; },
  };
  t.after(() => { delete globalThis.uni; });
  assert.deepEqual(shell.themeModes.map(([value]) => value), ['system', 'light', 'dark']);
  shell.initializePreferences();
  assert.equal(shell.prefs.theme, 'system');
  assert.equal(shell.scheme.value, 'dark');
  info = { theme: 'light', hostTheme: 'dark' };
  shell.refreshSystemAppearance();
  assert.equal(shell.scheme.value, 'light');
  notify({ theme: 'dark' });
  info = {};
  shell.refreshSystemAppearance();
  assert.equal(shell.scheme.value, 'dark');
  for (const mode of ['light', 'dark']) {
    shell.setPreference('theme', mode);
    info = { hostTheme: mode === 'dark' ? 'light' : 'dark' };
    notify({ theme: info.hostTheme });
    shell.refreshSystemAppearance();
    assert.equal(shell.scheme.value, mode);
    assert.equal(stored.get(key).theme, mode);
  }
  shell.setPreference('theme', 'system');
  assert.equal(shell.scheme.value, 'light');
  notify({ theme: 'dark' });
  assert.equal(shell.scheme.value, 'dark');
  assert.equal(stored.get(key).theme, 'system');
});
