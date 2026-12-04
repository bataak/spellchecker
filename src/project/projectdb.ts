import { databaseOpener, requestResult, transactionDone } from "../core/idb.ts";
import { noteError } from "../core/errorlog.ts";

const DB_NAME = "bichig-project";
const DB_STORE = "kv";

const openDb = databaseOpener(DB_NAME, (db) => db.createObjectStore(DB_STORE));

export async function dbGet<T>(key: string): Promise<T | null> {
  try {
    const db = await openDb();
    const store = db.transaction(DB_STORE).objectStore(DB_STORE);
    const value: T | undefined = await requestResult(store.get(key));
    return value ?? null;
  } catch (error) {
    noteError(error);
    return null;
  }
}

export async function dbPut(
  entries: Record<string, unknown>,
): Promise<boolean> {
  try {
    const db = await openDb();
    const tx = db.transaction(DB_STORE, "readwrite");
    const store = tx.objectStore(DB_STORE);
    for (const [key, value] of Object.entries(entries))
      if (value === undefined) store.delete(key);
      else store.put(value, key);
    await transactionDone(tx);
    return true;
  } catch (error) {
    noteError(error);
    return false;
  }
}

export async function dbUpdate(
  keys: readonly string[],
  build: (values: readonly unknown[]) => Record<string, unknown> | null,
): Promise<boolean> {
  try {
    const db = await openDb();
    const tx = db.transaction(DB_STORE, "readwrite");
    const store = tx.objectStore(DB_STORE);
    const values: unknown[] = [];
    let left = keys.length;
    const write = (): void => {
      const entries = build(values);
      if (!entries) return;
      for (const [key, value] of Object.entries(entries))
        if (value === undefined) store.delete(key);
        else store.put(value, key);
    };
    keys.forEach((key, index) => {
      const request = store.get(key);
      request.onsuccess = () => {
        values[index] = request.result;
        left -= 1;
        if (left === 0) write();
      };
    });
    if (!keys.length) write();
    await transactionDone(tx);
    return true;
  } catch (error) {
    noteError(error);
    return false;
  }
}
