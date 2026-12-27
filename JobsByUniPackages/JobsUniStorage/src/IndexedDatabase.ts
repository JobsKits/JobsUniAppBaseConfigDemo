import { checkedDatabase, type DatabaseBackend, type DatabaseRecord } from './DatabaseTypes';

const databaseName = 'jobs-uni-indexeddb';
const storeName = 'people';

export function createIndexedDatabase(factory: IDBFactory, keys: typeof IDBKeyRange): DatabaseBackend {
  function open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = factory.open(databaseName, 1);
      let blocked = false;
      request.onblocked = () => {
        blocked = true;
        reject(new Error('另一个页面正在占用数据库。'));
      };
      request.onupgradeneeded = () => {
        request.result.createObjectStore(storeName, { keyPath: 'id' }).createIndex('age', 'age');
      };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const database = request.result;
        if (blocked) {
          database.close();
          return;
        }
        database.onversionchange = () => database.close();
        resolve(database);
      };
    });
  }

  async function transaction<T>(
    mode: IDBTransactionMode,
    work: (store: IDBObjectStore, current: IDBTransaction) => IDBRequest<T>,
  ): Promise<T> {
    const database = await open();
    try {
      return await new Promise<T>((resolve, reject) => {
        const current = database.transaction(storeName, mode);
        const request = work(current.objectStore(storeName), current);
        // Only acknowledge writes once the transaction commits.
        current.oncomplete = () => resolve(request.result);
        current.onabort = () => reject(current.error ?? new Error('数据库事务已回滚。'));
      });
    } finally {
      database.close();
    }
  }

  return checkedDatabase({
    list(minimumAge) {
      return transaction<DatabaseRecord[]>('readonly', store => minimumAge === undefined
        ? store.getAll()
        : store.index('age').getAll(keys.lowerBound(minimumAge)));
    },
    async insert(record) {
      await transaction('readwrite', store => store.add(record));
    },
    async update(record) {
      await transaction('readwrite', (store, current) => {
        const existing = store.getKey(record.id);
        existing.onsuccess = () => {
          if (existing.result === undefined) current.abort();
          else store.put(record);
        };
        return existing;
      });
    },
    async remove(id) {
      await transaction('readwrite', store => store.delete(id));
    },
    async clear() {
      await transaction('readwrite', store => store.clear());
    },
  });
}
