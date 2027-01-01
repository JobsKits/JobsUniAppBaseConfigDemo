import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';
import { loadPackage } from './load-package.mjs';

async function loadSource(path) {
  const file = new URL(path, import.meta.url);
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
  });
  return import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
}

const { canonicalCatalogId, catalog, legacyStorageDemoIds } = await loadSource('../JobsByUniPackages/JobsUniCatalog/src/catalog.ts');
const { demoRoutes } = await loadSource('../JobsByUniPackages/JobsUniDemos/src/index.ts');
const { createUniStorageDatabase } = await loadPackage('@jobs-uni/storage');

function flatten(items) {
  return items.flatMap(item => [item, ...(item.children ? flatten(item.children) : [])]);
}

const groups = catalog.flatMap(item => item.children ?? []);
const entries = flatten(groups);

const { bridgeRequestId } = await loadSource('../JobsByUniPackages/JobsUniDemos/src/Sections/micro-apps/bridge-protocol.ts');

test('跨端消息只接受正确的请求号、目标和动作', () => {
  for (const engine of ['unity', 'flutter', 'web']) {
    assert.equal(bridgeRequestId('jobs:1:' + engine + ':click'), 1);
    assert.equal(bridgeRequestId('jobs:999999999:' + engine + ':reply'), 999999999);
  }
  for (const bad of [null, {}, [], 'jobs:0:web:click', 'jobs:01:web:click', 'jobs:1000000000:web:click',
    'jobs:1:any:click', 'jobs:1:web:open', 'jobs:1:web:click\n', 'jobs:1:web:click:extra']) {
    assert.equal(bridgeRequestId(bad), undefined);
  }
});

test('group order, direct routes and platform database demo IDs are stable', () => {
  assert.equal(catalog.length, 19);
  assert.equal(groups.length, 145);
  assert.equal(entries.length, 170);
  assert.equal(demoRoutes.JobsRemoteKitsDemo, 'remoteKits');
  assert.ok(catalog.find(group => group.id === 'micro-apps').children.some(item => item.id === 'JobsRemoteKitsDemo'));
  assert.equal(new Set(entries.map(({ id }) => id)).size, entries.length);
  assert.equal(catalog[0].id, 'micro-apps');
  assert.equal(catalog[catalog.length - 1].id, 'other');
  const database = catalog.find(({ id }) => id === 'database');
  assert.deepEqual(database?.children.map(({ id }) => id), [
    'UniIndexedDBDemo', 'UniAppSQLiteDemo', 'UniStorageDemo', 'JobsMobileDBDemo',
  ]);
  assert.equal(demoRoutes.JobsMobileDBDemo, 'mobileDB');
  assert.ok(database.children.every(entry => entry.source.endsWith('.ts') && !entry.swiftType));
  assert.ok(legacyStorageDemoIds.every(id => canonicalCatalogId(id) === 'UniStorageDemo'));
  assert.equal(canonicalCatalogId('TimerDemoVC'), 'TimerDemoVC');
});

test('every implemented uni-app Demo resolves to a registered leaf', () => {
  const leaves = new Set(entries.filter(item => !item.children?.length).map(({ id }) => id));
  for (const id of Object.keys(demoRoutes)) assert(leaves.has(id), id);
  assert.equal(demoRoutes.JobsCountdownDemoVC, 'timers');
  assert.equal(demoRoutes.UnityDemoVC, 'engineBridge');
  assert.equal(demoRoutes.FlutterDemoVC, 'engineBridge');
  for (const id of ['UniIndexedDBDemo', 'UniAppSQLiteDemo', 'UniStorageDemo']) {
    assert.equal(demoRoutes[id], 'storage');
  }
});

test('uni Storage migrates old demo data once and preserves original records', async () => {
  const legacyKeys = legacyStorageDemoIds.map(id => 'jobs.uni.db.' + id);
  const records = new Map([
    [legacyKeys[0], [{ id: '1', name: 'Ada', age: 0 }]],
    [legacyKeys[3], [{ id: '1', name: '小明', age: 24 }]],
  ]);
  const storage = {
    getStorageSync(key) { return structuredClone(records.get(key) ?? ''); },
    setStorageSync(key, value) { records.set(key, structuredClone(value)); },
  };
  const database = createUniStorageDatabase(storage, legacyStorageDemoIds);
  const imported = await database.list();
  assert.equal(imported.length, 2);
  assert.notEqual(imported[0].id, imported[1].id);
  assert.deepEqual((await database.list(12)).map(row => row.name), ['小明']);

  const extra = { id: 'new', name: 'Bill', age: 30 };
  await database.insert(extra);
  await database.update({ ...extra, age: 31 });
  await database.remove(imported[1].id);
  const reopened = createUniStorageDatabase(storage, legacyStorageDemoIds);
  assert.deepEqual(await reopened.list(1), [{ ...extra, age: 31 }]);
  await reopened.clear();
  assert.deepEqual(await createUniStorageDatabase(storage, legacyStorageDemoIds).list(), []);
  assert.deepEqual(records.get(legacyKeys[0]), [{ id: '1', name: 'Ada', age: 0 }]);
  assert.deepEqual(records.get(legacyKeys[3]), [{ id: '1', name: '小明', age: 24 }]);
});

const rnCatalogSource = '../../JobsBaseConfig@JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNCatalog/src/catalog.ts';
test('uni-app and RN shared catalog groups match when both projects are available', {
  skip: !existsSync(new URL(rnCatalogSource, import.meta.url)),
}, async () => {
  const rn = await loadSource(rnCatalogSource);
  const shared = groups => groups.filter(({ id }) => id !== 'database');
  assert.deepEqual(shared(catalog), shared(rn.catalog));
});

test('JobsMobileDB ships its worker and compiled database ABI', async () => {
  const root = new URL('./Assets/', import.meta.resolve('@jobs/mobile-db'));
  const { openDatabase, loadDemo } = await import('@jobs/mobile-db');
  assert.equal(typeof openDatabase, 'function');
  assert.equal(typeof loadDemo, 'function');
  const { readFile } = await import('node:fs/promises');
  const demo = await import(new URL('Demo.mjs', root));
  assert.equal(typeof demo.mount, 'function');
  assert.equal(typeof demo.runDemo, 'function');
  for (const file of ['Worker.mjs', 'Mobile.mjs']) {
    assert.ok((await readFile(new URL(file, root))).length > 0, file);
  }
  const wasm = new WebAssembly.Module(await readFile(new URL('Mobile.wasm', root)));
  const names = WebAssembly.Module.exports(wasm).map(item => item.name);
  for (const symbol of ['mount_db', 'call_db', 'release_db']) assert.ok(names.includes(symbol), symbol);
});
