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
  merge?: (store: IDBObjectStore) => Promise<Record<string, unknown>>,
): Promise<boolean> {
  try {
    const db = await openDb();
    const tx = db.transaction(DB_STORE, "readwrite");
    const store = tx.objectStore(DB_STORE);
    const done = transactionDone(tx);
    try {
      const values = merge ? { ...entries, ...(await merge(store)) } : entries;
      for (const [key, value] of Object.entries(values))
        if (value === undefined) store.delete(key);
        else store.put(value, key);
    } catch (error) {
      tx.abort();
      await done.catch(() => undefined);
      throw error;
    }
    await done;
    return true;
  } catch (error) {
    noteError(error);
    return false;
  }
}
