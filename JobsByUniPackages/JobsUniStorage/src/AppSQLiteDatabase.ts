import { checkedDatabase, type DatabaseBackend, type DatabaseRecord } from './DatabaseTypes';

const name = 'jobsUniAppSQLite';
const path = '_doc/jobs-uni-database.db';
let queue: Promise<unknown> = Promise.resolve();

function literal(value: string) {
  // plus.sqlite accepts whole statements. Quote single quotes as SQLite text.
  return "'" + value.replace(/'/g, "''") + "'";
}

export function createAppSQLiteDatabase(sqlite: PlusSqlite): DatabaseBackend {
  const execute = (sql: string[]) => new Promise<void>((resolve, fail) => {
    sqlite.executeSql({ name, sql, success: () => resolve(), fail });
  });

  const select = <T>(sql: string) => new Promise<T[]>((resolve, fail) => {
    sqlite.selectSql({ name, sql, success: result => resolve(result as T[]), fail });
  });

  function withDatabase<T>(work: () => Promise<T>) {
    // Pages share one native handle. Serialize its open, operation and close.
    const pending = queue.then(async () => {
      if (!sqlite.isOpenDatabase({ name, path })) {
        await new Promise<void>((resolve, fail) => {
          sqlite.openDatabase({ name, path, success: () => resolve(), fail });
        });
      }
      try {
        await execute([
          'CREATE TABLE IF NOT EXISTS people (id TEXT PRIMARY KEY, name TEXT NOT NULL, age INTEGER NOT NULL CHECK(age BETWEEN 0 AND 150))',
          'CREATE INDEX IF NOT EXISTS people_age ON people(age)',
        ]);
        return await work();
      } finally {
        await new Promise<void>((resolve, fail) => {
          sqlite.closeDatabase({ name, success: () => resolve(), fail });
        });
      }
    });
    queue = pending.catch(() => {});
    return pending;
  }

  return checkedDatabase({
    list(minimumAge) {
      const condition = minimumAge === undefined ? '' : ' WHERE age >= ' + minimumAge;
      return withDatabase(() => select<DatabaseRecord>(
        'SELECT id, name, age FROM people' + condition + ' ORDER BY age, id',
      ));
    },
    insert({ id, name: person, age }) {
      return withDatabase(() => execute([
        `INSERT INTO people (id, name, age) VALUES (${literal(id)}, ${literal(person)}, ${age})`,
      ]));
    },
    update({ id, name: person, age }) {
      return withDatabase(async () => {
        await execute([`UPDATE people SET name = ${literal(person)}, age = ${age} WHERE id = ${literal(id)}`]);
        const [result] = await select<{ count: number }>('SELECT changes() AS count');
        if (!result || Number(result.count) === 0) throw new Error('记录已不存在。');
      });
    },
    remove(id) {
      return withDatabase(() => execute(['DELETE FROM people WHERE id = ' + literal(id)]));
    },
    clear() {
      return withDatabase(() => execute(['DELETE FROM people']));
    },
  });
}
