import type { DatabaseBackend, DatabaseRecord } from './Sections/database/DatabaseTypes';

type Storage = Pick<typeof uni, 'getStorageSync' | 'setStorageSync'>;

const storagePrefix = 'jobs.uni.db.';
const storageKey = storagePrefix + 'UniStorageDemo';

function isRecord(value: unknown): value is DatabaseRecord {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Partial<DatabaseRecord>;
  return typeof record.id === 'string' && typeof record.name === 'string'
    && typeof record.age === 'number' && Number.isInteger(record.age)
    && record.age >= 0 && record.age <= 150;
}

function parseRecords(value: unknown): DatabaseRecord[] | undefined {
  if (value === '' || value === undefined || value === null) return undefined;
  if (Array.isArray(value) && value.every(isRecord)) return value;
  throw new Error('本地记录格式无法读取。');
}

export function createUniStorageDatabase(storage: Storage, legacyIds: readonly string[]): DatabaseBackend {
  function read() {
    const records = parseRecords(storage.getStorageSync(storageKey));
    if (records) return records;

    // The new key marks migration complete, including after clearing all records.
    const imported = legacyIds.flatMap(id => {
      const previous = parseRecords(storage.getStorageSync(storagePrefix + id)) ?? [];
      return previous.map(row => ({ ...row, id: id + ':' + row.id }));
    });
    storage.setStorageSync(storageKey, imported);
    return imported;
  }

  return {
    async list(minimumAge) {
      const records = read();
      return minimumAge === undefined ? records : records.filter(row => row.age >= minimumAge);
    },
    async insert(record) {
      storage.setStorageSync(storageKey, [...read(), record]);
    },
    async update(record) {
      const records = read();
      if (!records.some(row => row.id === record.id)) throw new Error('记录已不存在。');
      storage.setStorageSync(storageKey, records.map(row => row.id === record.id ? record : row));
    },
    async remove(id) {
      storage.setStorageSync(storageKey, read().filter(row => row.id !== id));
    },
    async clear() {
      storage.setStorageSync(storageKey, []);
    },
  };
}
