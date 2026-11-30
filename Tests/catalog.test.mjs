import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

async function loadSource(path) {
  const file = new URL(path, import.meta.url);
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
  });
  return import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
}

const { catalog } = await loadSource('../JobsByUniPackages/JobsUniCatalog/src/catalog.ts');
const { demoRoutes } = await loadSource('../JobsByUniPackages/JobsUniDemos/src/index.ts');

function flatten(items) {
  return items.flatMap(item => [item, ...(item.children ? flatten(item.children) : [])]);
}

const groups = catalog.flatMap(item => item.children ?? []);
const entries = flatten(groups);

test('UIKit group order, direct routes and source IDs are stable', () => {
  assert.equal(catalog.length, 18);
  assert.equal(groups.length, 143);
  assert.equal(entries.length, 168);
  assert.equal(new Set(entries.map(({ id }) => id)).size, entries.length);
  assert.equal(catalog[0].id, 'micro-apps');
  assert.equal(catalog[catalog.length - 1].id, 'other');
  assert.deepEqual(catalog.find(({ id }) => id === 'database')?.children.map(({ id }) => id), [
    'JobsCoreDataDemoVC', 'FMDBDemoVC', 'JobsRealmDemoVC', 'WCDBDemoVC', 'ObjectBoxDemoVC',
  ]);
});

test('every implemented uni-app Demo resolves to a specific UIKit leaf', () => {
  const leaves = new Set(entries.filter(item => !item.children?.length).map(({ id }) => id));
  for (const id of Object.keys(demoRoutes)) assert(leaves.has(id), id);
  assert.equal(demoRoutes.JobsCountdownDemoVC, 'timers');
  assert.equal(demoRoutes.ObjectBoxDemoVC, 'storage');
});

const rnCatalogSource = '../../JobsBaseConfig@JobsRNBaseConfigDemo/JobsByRNPackages/JobsRNCatalog/src/catalog.ts';
test('uni-app and RN catalog snapshots match when both projects are available', {
  skip: !existsSync(new URL(rnCatalogSource, import.meta.url)),
}, async () => {
  const rn = await loadSource(rnCatalogSource);
  assert.deepEqual(catalog, rn.catalog);
});
