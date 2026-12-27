import assert from 'node:assert/strict';
import test from 'node:test';
import { loadPackage } from './load-package.mjs';

const diagnostics = await loadPackage('@jobs-uni/diagnostics');
const touch = await loadPackage('@jobs-uni/touch');
const shell = await loadPackage('@jobs-uni/shell');
const catalog = await loadPackage('@jobs-uni/catalog');
const demos = await loadPackage('@jobs-uni/demos');

function runtime(t, data = new Map()) {
  globalThis.uni = {
    getStorageSync: key => data.get(key),
    setStorageSync: (key, value) => data.set(key, value),
    removeStorageSync: key => data.delete(key),
  };
  t.after(() => { delete globalThis.uni; });
  return data;
}

test('诊断按首行去重、截断、限定 24 条并隔离无效记录', t => {
  const data = runtime(t);
  const key = 'jobs.uni.shell.diagnostics.v1';
  data.set(key, [{ message: '缺少时间' }, null]);
  diagnostics.saveDiagnostic('error', new Error('first\nstack'));
  diagnostics.saveDiagnostic('rejection', 'first');
  diagnostics.saveDiagnostic('error', {});
  assert.deepEqual(diagnostics.readDiagnostics().map(item => item.message), ['first']);
  for (let n = 0; n < 24; n++) diagnostics.saveDiagnostic('error', String(n));
  diagnostics.saveDiagnostic('rejection', 'x'.repeat(601));
  const rows = diagnostics.readDiagnostics();
  assert.equal(rows.length, 24);
  assert.equal(rows[0].message.length, 600);
  assert.equal(rows.at(-1).message, '1');
  assert.ok(diagnostics.clearDiagnostics());
  assert.equal(data.has(key), false);
});

test('诊断遇到不可用的本机存储时不会再抛出异常', t => {
  runtime(t);
  const fail = () => { throw Error('unavailable'); };
  Object.assign(uni, { getStorageSync: fail, setStorageSync: fail, removeStorageSync: fail });
  diagnostics.saveDiagnostic('error', 'first');
  assert.deepEqual(diagnostics.readDiagnostics(), []);
  assert.equal(diagnostics.clearDiagnostics(), false);
});

test('触控保留零坐标，区分活动与结束的手指，拒绝残缺与非有限坐标', () => {
  const event = { touches: [{ pageX: 0, pageY: 20 }], changedTouches: [{ clientX: -1, clientY: 8 }] };
  assert.deepEqual(touch.eventPoint(event), { x: 0, y: 20 });
  assert.deepEqual(touch.eventPoint(event, true), { x: -1, y: 8 });
  assert.deepEqual(touch.eventPoint({ detail: { x: 1, y: 2 } }), { x: 1, y: 2 });
  for (const invalid of [undefined, null, {}, { clientX: 8 }, { clientX: NaN, clientY: 1 }]) {
    assert.equal(touch.eventPoint(invalid), undefined);
  }
  const triangle = [{ x: 0, y: 0 }, { x: 0, y: 10 }, { x: 10, y: 0 }];
  assert.ok(touch.containsPoint(triangle, { x: 2, y: 2 }));
  assert.ok(!touch.containsPoint(triangle, { x: 9, y: 9 }));
  assert.ok(!touch.containsPoint([], triangle[0]));
  assert.equal(touch.clamp(20, 0, 10), 10);
});

test('偏好恢复合并历史路由、限制搜索条数并响应主题变化', t => {
  const key = 'jobs.uni.shell.prefs.v1';
  const data = runtime(t, new Map([[key, { theme: 'obsolete', recent: ['FMDBDemoVC', 'UniStorageDemo'] }]]));
  let notify;
  uni.onThemeChange = callback => { notify = callback; };
  shell.initializePreferences();
  assert.equal(shell.prefs.theme, 'system');
  notify({ theme: 'dark' });
  assert.equal(shell.scheme.value, 'dark');
  shell.setPreference('theme', 'light');
  notify({ theme: 'dark' });
  assert.equal(shell.scheme.value, 'light');
  shell.rememberVisit('ObjectBoxDemoVC');
  assert.deepEqual([...shell.prefs.recent], ['UniStorageDemo']);
  for (let i = 0; i < 19; i++) shell.rememberSearch(String(i));
  shell.rememberSearch(' 4 ');
  assert.equal(data.get(key).history.length, 16);
  assert.equal(data.get(key).history[0], '4');
});

test('目录和分发使用公开入口，拒绝未知路由及原型属性', () => {
  assert.equal(catalog.findCatalogEntry('FMDBDemoVC').id, 'UniStorageDemo');
  assert.equal(demos.demoRoutes[catalog.findCatalogEntry('TimerDemoVC').id], 'timers');
  assert.equal(demos.supportsDemo('toString'), false);
  assert.equal(catalog.findCatalogEntry('missing'), undefined);
  assert.ok(demos.partialDemoRoutes.every(id => demos.supportsDemo(id)));
});
