import type { BuildSource } from "../tex/projectbuild.ts";
import { hexOf } from "../core/hex.ts";
import { pathRecord } from "../core/pathrecord.ts";
import { noteError } from "../core/errorlog.ts";
import { fflate } from "../archive/fflate.ts";
import { downloadBlob } from "../ui/download.ts";
import {
  baseName,
  dirName,
  joinPath,
  sameOnDisk,
  within,
} from "../tex/texproject.ts";
import { moveEntry, writeEntry } from "./projectdisk.ts";
import { diskBytes, recountDirty, type State } from "./projectstate.ts";

export async function writeChanged(
  s: State,
  root: FileSystemDirectoryHandle | null,
): Promise<boolean> {
  if (!s.dirty.size) return false;
  for (const path of s.dirty) {
    const text = s.texts.get(path);
    if (text === undefined) continue;
    if (root) await writeEntry(root, path, diskBytes(s, path, text));
    s.saved.set(path, text);
    s.added.delete(path);
  }
  s.unsynced = false;
  recountDirty(s);
  return true;
}

export async function downloadChanged(s: State): Promise<boolean> {
  const paths = new Set([
    ...[...s.dirty].filter((path) => s.texts.has(path)),
    ...s.fresh,
  ]);
  if (!paths.size) return false;
  const names = new Set<string>();
  const repeated = new Set<string>();
  for (const path of paths) {
    const name = baseName(path).toLowerCase();
    if (names.has(name)) repeated.add(name);
    names.add(name);
  }
  const delivered = new Set<string>();
  for (const path of paths) {
    const base = baseName(path);
    let name = repeated.has(base.toLowerCase())
      ? path.split("/").join(" — ")
      : base;
    for (let n = 2; delivered.has(name.toLowerCase()); n++)
      name = n + " — " + base;
    delivered.add(name.toLowerCase());
    const text = s.texts.get(path);
    if (text === undefined) {
      const bytes = s.binaries.get(path);
      if (bytes)
        downloadBlob(new Blob([bytes as Uint8Array<ArrayBuffer>]), name);
    } else {
      downloadBlob(
        new Blob([diskBytes(s, path, text)], {
          type: "text/plain",
        }),
        name,
      );
      s.saved.set(path, text);
      s.added.delete(path);
    }
    s.fresh.delete(path);
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  s.unsynced = false;
  recountDirty(s);
  return true;
}

export async function zipOf(s: State): Promise<Blob> {
  const entries = pathRecord<Uint8Array>();
  for (const [path, text] of s.texts) entries[path] = diskBytes(s, path, text);
  for (const [path, bytes] of s.binaries) entries[path] = bytes;
  for (const dir of s.dirs)
    if (![...Object.keys(entries)].some((path) => within(path, dir)))
      entries[dir + "/"] = new Uint8Array(0);
  const { zipSync } = await fflate();
  return new Blob([zipSync(entries) as Uint8Array<ArrayBuffer>], {
    type: "application/zip",
  });
}

export async function digestOf(s: BuildSource): Promise<string | null> {
  const encoder = new TextEncoder();
  const parts: Uint8Array[] = [encoder.encode(s.main + "\u0000")];
  const paths = [...s.texts.keys(), ...s.binaries.keys()].sort();
  const names = new Set<string>();
  const repeated = new Set<string>();
  for (const path of paths) {
    const name = baseName(path).toLowerCase();
    if (names.has(name)) repeated.add(name);
    names.add(name);
  }
  const delivered = new Set<string>();
  for (const path of paths) {
    const base = baseName(path);
    let name = repeated.has(base.toLowerCase())
      ? path.split("/").join(" — ")
      : base;
    for (let n = 2; delivered.has(name.toLowerCase()); n++)
      name = n + " — " + base;
    delivered.add(name.toLowerCase());
    const text = s.texts.get(path);
    const data =
      text === undefined ? s.binaries.get(path)! : encoder.encode(text);
    parts.push(encoder.encode(path + "\u0000" + data.length + "\u0000"), data);
  }
  try {
    const bytes = await new Blob(parts as BlobPart[]).arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return hexOf(digest);
  } catch (error) {
    noteError(error);
    return null;
  }
}

export async function moveOnDisk(
  s: State,
  root: FileSystemDirectoryHandle,
  from: string,
  target: string,
): Promise<Uint8Array | null> {
  const dir = s.dirs.has(from);
  if (!sameOnDisk(from, target)) return moveEntry(root, from, target, dir);
  const temp = joinPath(
    dirName(from),
    "." + baseName(from) + "-" + Date.now().toString(36),
  );
  await moveEntry(root, from, temp, dir);
  try {
    return await moveEntry(root, temp, target, dir);
  } catch (error) {
    await moveEntry(root, temp, from, dir);
    throw error;
  }
}
