import assert from 'node:assert/strict';
import test from 'node:test';
import { loadPackage } from './load-package.mjs';

const { createAppSQLiteDatabase, createIndexedDatabase, createUniStorageDatabase } =
  await loadPackage('@jobs-uni/storage');

const youngest = { id: 'a', name: '小明', age: 0 };
const oldest = { id: "b'2", name: "O'Connor", age: 150 };

function uniStorage(records) {
  return {
    getStorageSync: key => structuredClone(records.get(key) ?? ''),
    setStorageSync: (key, value) => records.set(key, structuredClone(value)),
  };
}

test('uni Storage preserves bounds, rejects duplicate IDs and fails updates to deleted rows', async () => {
  const records = new Map();
  const db = createUniStorageDatabase(uniStorage(records));
  await db.insert(youngest);
  await db.insert(oldest);
  await assert.rejects(db.insert(youngest), /已存在/);
  assert.deepEqual(await db.list(0), [youngest, oldest]);
  assert.deepEqual(await db.list(150), [oldest]);
  await db.remove(youngest.id);
  await assert.rejects(db.update(youngest), /不存在/);
  assert.deepEqual(records.get('jobs.uni.db.UniStorageDemo'), [oldest]);
});

test('a malformed legacy record leaves the source and migration marker untouched', async () => {
  const records = new Map([['jobs.uni.db.old', [{ ...youngest, age: -1 }]]]);
  const db = createUniStorageDatabase(uniStorage(records), ['old']);
  await assert.rejects(db.list(), /格式/);
  assert.deepEqual([...records], [['jobs.uni.db.old', [{ ...youngest, age: -1 }]]]);
  records.set('jobs.uni.db.old', [youngest]);
  assert.deepEqual(await db.list(), [{ ...youngest, id: 'old:a' }]);
});

test('each engine rejects invalid values before opening the platform bridge', async () => {
  for (const db of [createUniStorageDatabase({}), createIndexedDatabase({}, {}), createAppSQLiteDatabase({})]) {
    for (const age of [-1, 151, 1.5, NaN, '12']) {
      await assert.rejects(db.list(age), /年龄下限/);
      await assert.rejects(db.insert({ ...youngest, age }), /格式/);
    }
    await assert.rejects(db.update({ ...oldest, name: ' ' }), /格式/);
    await assert.rejects(db.remove('a\0b'), /标识/);
  }
});

test('a blocked IndexedDB open rejects and closes a later connection', async () => {
  let closed = false;
  const request = { result: { close() { closed = true; } } };
  const db = createIndexedDatabase({
    open(name, version) {
      assert.equal(name, 'jobs-uni-indexeddb');
      assert.equal(version, 1);
      return request;
    },
  }, {});
  const reading = db.list();
  request.onblocked();
  await assert.rejects(reading, /占用/);
  request.onsuccess();
  assert.equal(closed, true);
});

const sqlite = process.getBuiltinModule('node:sqlite');
test('SQLite serializes access, quotes text, closes after errors and continues queued work', {
  skip: !sqlite && 'Node 22.12 requires --experimental-sqlite',
}, async t => {
  const engine = new sqlite.DatabaseSync(':memory:');
  t.after(() => engine.close());
  let open = false;
  const bridge = {
    isOpenDatabase({ name, path }) {
      assert.equal(name, 'jobsUniAppSQLite');
      assert.equal(path, '_doc/jobs-uni-database.db');
      assert.equal(open, false);
      return open;
    },
    openDatabase({ success }) {
      open = true;
      success();
    },
    closeDatabase({ success }) {
      open = false;
      success();
    },
    executeSql({ sql, success, fail }) {
      try {
        for (const statement of sql) engine.exec(statement);
        success();
      } catch (error) {
        fail(error);
      }
    },
    selectSql({ sql, success }) {
      success(engine.prepare(sql).all().map(row => ({ ...row })));
    },
  };
  const db = createAppSQLiteDatabase(bridge);
  const next = createAppSQLiteDatabase(bridge);
  await Promise.all([db.insert(oldest), next.insert(youngest)]);
  await assert.rejects(db.insert(oldest), /UNIQUE/);
  assert.deepEqual(await next.list(150), [oldest]);
  await db.update({ ...oldest, age: 31 });
  await next.remove(youngest.id);
  await assert.rejects(db.update(youngest), /不存在/);
  assert.deepEqual(await db.list(), [{ ...oldest, age: 31 }]);
  await db.clear();
  assert.deepEqual(await next.list(), []);
  assert.equal(open, false);
});
