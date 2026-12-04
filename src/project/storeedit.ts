import {
  cleanPath,
  isEditablePath,
  isLatexDocument,
  isTexSource,
  sameOnDisk,
  within,
} from "../tex/texproject.ts";
import {
  dirHandleFor,
  entryExists,
  removeEntry,
  writeEntry,
} from "./projectdisk.ts";
import { dropEntries, moveEntries, putDir, putFile } from "./projectedit.ts";
import { ProjectError } from "../core/projecterror.ts";
import { moveOnDisk } from "./projectsave.ts";
import { exists, markDirty, type State } from "./projectstate.ts";
import type { StoreCore } from "./storecore.ts";

const TAKEN = "Ийм нэртэй зүйл байна";

function validPath(path: string, invalid: string): string {
  const clean = cleanPath(path);
  if (!clean) throw new ProjectError(invalid);
  return clean;
}

function freePath(s: State, path: string, invalid: string): string {
  const clean = validPath(path, invalid);
  if (exists(s, clean)) throw new ProjectError(TAKEN);
  return clean;
}

function checkRename(s: State, from: string, target: string): void {
  if (exists(s, target, from)) throw new ProjectError(TAKEN);
  if (within(target, from))
    throw new ProjectError("Хавтсыг өөр дотор нь зөөх боломжгүй");
  if (s.dirty.has(from) && !isEditablePath(target))
    throw new ProjectError(
      "Хадгалаагүй өөрчлөлттэй файлыг засах боломжгүй төрөл уруу нэрлэхгүй",
    );
}

export function createEditors(core: StoreCore) {
  function setProjectText(path: string, text: string): void {
    const s = core.state();
    if (!s || s.pending || !s.texts.has(path) || s.texts.get(path) === text)
      return;
    s.texts.set(path, text);
    markDirty(s, path);
    core.changed(false);
  }

  function setActive(path: string | null): void {
    const s = core.state();
    if (!s || s.active === path) return;
    s.active = path;
    void core.persist.save();
    core.notify();
  }

  function setMain(path: string): void {
    const s = core.state();
    const text = s?.texts.get(path);
    if (!s || !isTexSource(path) || text === undefined || s.main === path)
      return;
    if (!isLatexDocument(text)) return;
    s.main = path;
    core.changed(true);
  }

  async function storeFile(
    s: State,
    path: string,
    bytes: Uint8Array,
  ): Promise<void> {
    const root = core.diskRoot();
    if (root) await writeEntry(root, path, bytes);
    putFile(s, path, bytes);
    core.changed(true);
  }

  async function requireFree(path: string): Promise<void> {
    const root = core.diskRoot();
    if (root && (await entryExists(root, path))) throw new ProjectError(TAKEN);
  }

  async function createFile(path: string): Promise<void> {
    const s = core.require();
    const clean = freePath(s, path, "Файлын нэр буруу байна");
    await requireFree(clean);
    await storeFile(s, clean, new Uint8Array(0));
  }

  function projectHas(path: string): boolean {
    const s = core.state();
    const clean = cleanPath(path);
    return !!s && !!clean && exists(s, clean);
  }

  async function addFile(path: string, bytes: Uint8Array): Promise<void> {
    const s = core.require();
    const clean = validPath(path, "Файлын нэр буруу байна");
    if (
      s.dirs.has(clean) ||
      (exists(s, clean) && !s.texts.has(clean) && !s.binaries.has(clean))
    )
      throw new ProjectError(TAKEN);
    await storeFile(s, clean, bytes);
  }

  async function createDir(path: string): Promise<void> {
    const s = core.require();
    const clean = freePath(s, path, "Хавтасны нэр буруу байна");
    if (s.kind === "dir" && s.handle) await dirHandleFor(s.handle, clean, true);
    putDir(s, clean);
    core.changed(true);
  }

  async function renamePath(from: string, to: string): Promise<void> {
    const s = core.require();
    const target = validPath(to, "Нэр буруу байна");
    if (target === from) return;
    checkRename(s, from, target);
    if (!sameOnDisk(from, target)) await requireFree(target);
    const root = core.diskRoot();
    if (root) await moveOnDisk(s, root, from, target);
    moveEntries(s, from, target);
    core.changed(true);
  }

  async function removePath(path: string): Promise<void> {
    const s = core.require();
    const root = core.diskRoot();
    if (root) await removeEntry(root, path);
    dropEntries(s, path);
    core.changed(true);
  }

  return {
    setProjectText,
    setActive,
    setMain,
    createFile,
    projectHas,
    addFile,
    createDir,
    renamePath,
    removePath,
  };
}
