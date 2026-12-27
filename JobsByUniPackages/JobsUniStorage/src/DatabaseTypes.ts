export type DatabaseRecord = { id: string; name: string; age: number };

export interface DatabaseBackend {
  list(minimumAge?: number): Promise<DatabaseRecord[]>;
  insert(record: DatabaseRecord): Promise<void>;
  update(record: DatabaseRecord): Promise<void>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}

function isAge(value: unknown) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 150;
}

function isText(value: unknown) {
  return typeof value === 'string' && value.trim().length > 0 && !value.includes('\0');
}

export function isRecord(value: unknown): value is DatabaseRecord {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Partial<DatabaseRecord>;
  return typeof record.id === 'string' && typeof record.name === 'string' && isAge(record.age);
}

// Validate before opening a transaction, including for callers outside the Demo form.
export function checkedDatabase(backend: DatabaseBackend): DatabaseBackend {
  function snapshot(record: DatabaseRecord) {
    if (!isRecord(record) || !isText(record.id) || !isText(record.name)) {
      throw new Error('记录格式错误，年龄应为 0 到 150 之间的整数。');
    }
    return { id: record.id, name: record.name, age: record.age };
  }

  return {
    async list(minimumAge) {
      if (minimumAge !== undefined && !isAge(minimumAge)) throw new Error('年龄下限应为 0 到 150 之间的整数。');
      return backend.list(minimumAge);
    },
    async insert(record) {
      return backend.insert(snapshot(record));
    },
    async update(record) {
      return backend.update(snapshot(record));
    },
    async remove(id) {
      if (!isText(id)) throw new Error('无法读取记录标识。');
      return backend.remove(id);
    },
    clear: () => backend.clear(),
  };
}
