export type DatabaseRecord = { id: string; name: string; age: number };

export interface DatabaseBackend {
  list(minimumAge?: number): Promise<DatabaseRecord[]>;
  insert(record: DatabaseRecord): Promise<void>;
  update(record: DatabaseRecord): Promise<void>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}
