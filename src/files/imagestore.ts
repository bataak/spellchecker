import { databaseOpener, requestResult, transactionDone } from "../core/idb.ts";
import {
  persistImages,
  releaseImages,
  restoreImages,
  setImageScope,
} from "./images.ts";
import { noteError } from "../core/errorlog.ts";

interface StoredImage {
  readonly src: string | [string, string];
  readonly blob: Blob;
}

const STORE = "images";
const openDb = databaseOpener("bichig-images", (db) =>
  db.createObjectStore(STORE, { keyPath: "src" }),
);

async function saveImage(
  src: string,
  blob: Blob,
  scope: string,
): Promise<void> {
  try {
    const tx = (await openDb()).transaction(STORE, "readwrite");
    tx.objectStore(STORE).put({ src: [scope, src], blob });
    await transactionDone(tx);
  } catch (error) {
    noteError(error);
  }
}

export async function forgetImageScope(scope: string): Promise<void> {
  releaseImages(scope);
  try {
    const tx = (await openDb()).transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(IDBKeyRange.bound([scope], [scope, []]));
    await transactionDone(tx);
  } catch (error) {
    noteError(error);
  }
}

export async function initImageStore(scope: () => string): Promise<void> {
  setImageScope(scope);
  persistImages((src, blob, key) => void saveImage(src, blob, key));
  try {
    const db = await openDb();
    const rows = await requestResult<StoredImage[]>(
      db.transaction(STORE).objectStore(STORE).getAll(),
    );
    const groups = new Map<string, [string, Blob][]>();
    for (const { src, blob } of rows) {
      if (!Array.isArray(src)) continue;
      const [key, path] = src;
      const group = groups.get(key) ?? [];
      group.push([path, blob]);
      groups.set(key, group);
    }
    for (const [key, images] of groups) restoreImages(images, key);
  } catch (error) {
    noteError(error);
  }
}
