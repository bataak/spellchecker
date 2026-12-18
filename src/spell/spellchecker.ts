import { createEmitter } from "../core/emitter.ts";
import { isAbbrev } from "./textcheck.ts";
import type { SpellHealth } from "./canary.ts";
import type {
  DefineResponse,
  DictInfo,
  DictFailure,
  InitProgressMessage,
  RpcResponse,
  WorkerResponse,
} from "./messages.ts";

export interface DictionaryInfo {
  id: string;
  label: string;
}

export const DICTIONARIES: DictionaryInfo[] = [
  { id: "mn_MN", label: "Монгол" },
  { id: "en_GB", label: "English (UK)" },
  { id: "en_US", label: "English (US)" },
];

export interface InitResult {
  loaded: string[];
  failed: DictFailure[];
  pending: string[];
  mnVersion: string | null;
  source: string | null;
  fallbackReason: string | null;
}

export interface CompleteResult {
  loaded: string[];
  failed: DictFailure[];
}

export interface WordChecker {
  readonly ready: boolean;
  readonly dead: boolean;
  checkWords(words: string[]): Promise<Record<string, boolean>>;
  suggest(word: string): Promise<string[]>;
  lookup(words: string[]): Promise<Record<string, string> | null>;
}

export type Definition = Omit<DefineResponse, "type" | "id">;

export interface WordDefiner {
  readonly loadedIds: string[];
  define(word: string): Promise<Definition>;
  onDictScripts(listener: (latin: boolean) => void): () => void;
}

export interface DictLibrary {
  listDicts(opts?: { peek?: boolean }): Promise<DictInfo[]>;
  reloadDicts(): void;
  reorderDicts(): void;
}

export interface SpellChecker extends WordChecker, WordDefiner, DictLibrary {
  readonly mnVersion: string | null;
  readonly source: string | null;
  readonly fallbackReason: string | null;
  readonly health: SpellHealth | null;
  onFatal(listener: (reason: string) => void): () => void;
  onDictUpdated(
    listener: (id: string, version: string | null) => void,
  ): () => void;
  init(base: string): Promise<InitResult>;
  whenComplete(): Promise<CompleteResult>;
  setActive(ids: string[]): void;
  refresh(): void;
}

interface DictUpdate {
  readonly id: string;
  readonly version: string | null;
}

export async function checkWordsBatched(
  checker: Pick<SpellChecker, "checkWords">,
  words: string[],
  batchSize: number,
  onBatch?: (done: number, total: number) => Promise<void> | void,
): Promise<Map<string, boolean>> {
  const results = new Map<string, boolean>();
  for (let i = 0; i < words.length; i += batchSize) {
    if (onBatch) await onBatch(i, words.length);
    const batch = await checker.checkWords(words.slice(i, i + batchSize));
    for (const word in batch) results.set(word, batch[word]!);
  }
  return results;
}

type RpcType = "check" | "suggest" | "lookup" | "define" | "listDicts";
type RpcPayload =
  | { words: string[] }
  | { word: string }
  | { peek: boolean }
  | Record<string, never>;

interface PendingEntry {
  resolve: (msg: RpcResponse) => void;
  type: RpcType;
  payload: RpcPayload;
}

export class MultiSpellChecker implements SpellChecker {
  worker: Worker;
  ready: boolean;
  loadedIds: string[];
  mnVersion: string | null;
  source: string | null;
  fallbackReason: string | null;
  health: SpellHealth | null;
  restReady: Promise<CompleteResult>;
  dead: boolean;
  private readonly _fatalEvent = createEmitter<string>();
  private readonly _dictUpdated = createEmitter<DictUpdate>();
  private readonly _dictScripts = createEmitter<boolean>();
  private _seq: number;
  private _pending: Map<number, PendingEntry>;
  private _initHandler: ((msg: InitProgressMessage) => void) | null;
  private _restResolve: ((value: CompleteResult) => void) | null;

  constructor() {
    this.worker = new Worker(new URL("./worker.ts", import.meta.url), {
      type: "module",
    });
    this.ready = false;
    this.loadedIds = [];
    this.mnVersion = null;
    this.source = null;
    this.fallbackReason = null;
    this.health = null;
    this._seq = 0;
    this._pending = new Map();
    this._initHandler = null;
    this._restResolve = null;
    this.restReady = new Promise((resolve) => (this._restResolve = resolve));
    this.dead = false;
    this.worker.onmessage = (e: MessageEvent<WorkerResponse>) =>
      this._onMessage(e.data);
    this.worker.onerror = (e) =>
      this._fatal((e && e.message) || "worker error");
    this.worker.onmessageerror = () => this._fatal("worker message error");
  }

  onFatal(listener: (reason: string) => void): () => void {
    return this._fatalEvent.on(listener);
  }

  onDictUpdated(
    listener: (id: string, version: string | null) => void,
  ): () => void {
    return this._dictUpdated.on((update) =>
      listener(update.id, update.version),
    );
  }

  onDictScripts(listener: (latin: boolean) => void): () => void {
    return this._dictScripts.on(listener);
  }

  _deadResult(type: RpcType, payload: RpcPayload): RpcResponse {
    if (type === "check") {
      const results: Record<string, boolean> = {};
      const words = "words" in payload ? payload.words : [];
      for (const word of words) results[word] = true;
      return { type: "check", id: 0, results };
    }
    if (type === "lookup") return { type: "lookup", id: 0, found: null };
    if (type === "define")
      return { type: "define", id: 0, source: "", entries: [], dicts: -1 };
    if (type === "listDicts") return { type: "listDicts", id: 0, dicts: [] };
    return { type: "suggest", id: 0, suggestions: [] };
  }

  _fatal(reason: unknown): void {
    if (this.dead) return;
    this.dead = true;
    const pendingList = [...this._pending.values()];
    this._pending.clear();
    for (const pending of pendingList)
      pending.resolve(this._deadResult(pending.type, pending.payload));
    if (!this.ready && this._initHandler) {
      this._initHandler({ type: "error", error: String(reason) });
    } else {
      this._fatalEvent.emit(String(reason));
    }
  }

  _onMessage(msg: WorkerResponse): void {
    if (msg.type === "dictUpdated") {
      if (msg.id === "mn_MN") this.mnVersion = msg.version;
      this._dictUpdated.emit({ id: msg.id, version: msg.version });
      return;
    }
    if (msg.type === "spellHealth") {
      this.health = msg.health;
      return;
    }
    if (msg.type === "dictScripts") {
      this._dictScripts.emit(msg.latin);
      return;
    }
    if (
      msg.type === "check" ||
      msg.type === "suggest" ||
      msg.type === "lookup" ||
      msg.type === "define" ||
      msg.type === "listDicts"
    ) {
      const pendingRequest = this._pending.get(msg.id);
      if (pendingRequest) {
        this._pending.delete(msg.id);
        pendingRequest.resolve(msg);
      }
      return;
    }
    if (this._initHandler) this._initHandler(msg);
  }

  init(base: string): Promise<InitResult> {
    return new Promise((resolve, reject) => {
      this._initHandler = (msg: InitProgressMessage) => {
        if (msg.type === "ready") {
          this.ready = true;
          this.loadedIds = msg.loaded.slice();
          this.mnVersion = msg.mnVersion;
          this.source = msg.source;
          this.fallbackReason = msg.fallbackReason;
          resolve({
            loaded: msg.loaded,
            failed: msg.failed,
            pending: msg.pending,
            mnVersion: msg.mnVersion,
            source: msg.source,
            fallbackReason: msg.fallbackReason,
          });
        } else if (msg.type === "complete") {
          this.loadedIds = this.loadedIds.concat(msg.loaded);
          this._restResolve!({ loaded: msg.loaded, failed: msg.failed });
        } else if (msg.type === "error") {
          if (this.ready) this._fatal(msg.error);
          else reject(new Error(msg.error));
        }
      };
      this.worker.postMessage({ type: "init", base });
    });
  }

  whenComplete(): Promise<CompleteResult> {
    return this.restReady;
  }

  _rpc(type: RpcType, payload: RpcPayload): Promise<RpcResponse> {
    if (this.dead) return Promise.resolve(this._deadResult(type, payload));
    const id = ++this._seq;
    return new Promise((resolve) => {
      this._pending.set(id, { resolve, type, payload });
      this.worker.postMessage({ type, id, ...payload });
    });
  }

  async checkWords(words: string[]): Promise<Record<string, boolean>> {
    if (!this.ready || this.dead || !words.length) {
      const allCorrectResults: Record<string, boolean> = {};
      for (const word of words) allCorrectResults[word] = true;
      return allCorrectResults;
    }
    const msg = await this._rpc("check", { words });
    return msg.type === "check" ? msg.results : {};
  }

  async suggest(word: string): Promise<string[]> {
    if (!this.ready || this.dead) return [];
    const msg = await this._rpc("suggest", { word });
    return msg.type === "suggest" ? msg.suggestions || [] : [];
  }

  async lookup(words: string[]): Promise<Record<string, string> | null> {
    if (!this.ready || this.dead || !words.length) return null;
    const msg = await this._rpc("lookup", { words });
    return msg.type === "lookup" ? msg.found : null;
  }

  async define(word: string): Promise<Definition> {
    if (!this.ready || this.dead) return { source: "", entries: [], dicts: -1 };
    const msg = await this._rpc("define", { word });
    return msg.type === "define"
      ? { source: msg.source, entries: msg.entries, dicts: msg.dicts }
      : { source: "", entries: [], dicts: -1 };
  }

  reloadDicts(): void {
    if (this.dead) return;
    this.worker.postMessage({ type: "reloadDicts" });
  }

  reorderDicts(): void {
    if (this.dead) return;
    this.worker.postMessage({ type: "reorderDicts" });
  }

  async listDicts(opts?: { peek?: boolean }): Promise<DictInfo[]> {
    if (!this.ready || this.dead) return [];
    const msg = await this._rpc("listDicts", opts?.peek ? { peek: true } : {});
    return msg.type === "listDicts" ? msg.dicts : [];
  }

  setActive(ids: string[]): void {
    if (this.dead) return;
    this.worker.postMessage({ type: "setActive", ids });
  }

  refresh(): void {
    if (this.dead || !this.ready) return;
    this.worker.postMessage({ type: "refresh" });
  }
}

const WORD_RE =
  /[\p{L}\p{M}\p{N}](?:[\p{L}\p{M}\p{N}\u00AD]|-(?=[\p{L}\p{M}\p{N}])|['\u2019.](?=[\p{L}\p{M}\p{N}]))*/gu;

export interface RawToken {
  word: string;
  index: number;
  joined?: string;
}

const CLOSING_DASH = /^[”“‘’«»‹›()[\]"]+-$/;

function isSuffix(word: string): boolean {
  return /^\p{Ll}+$/u.test(word);
}

function isDigit(ch: string): boolean {
  return /\p{N}/u.test(ch);
}

function* splitMixed(word: string, index: number): Generator<RawToken> {
  let start = 0;
  for (let i = 1; i + 1 < word.length; i++) {
    if (word.charAt(i) !== "-") continue;
    if (!isDigit(word.charAt(i + 1))) continue;
    yield { word: word.slice(start, i), index: index + start };
    start = i + 1;
  }
  yield { word: word.slice(start), index: index + start };
}

export function* tokenize(text: string): Generator<RawToken> {
  let prev: RawToken | null = null;
  for (const match of text.matchAll(WORD_RE)) {
    for (const token of splitMixed(match[0], match.index)) {
      if (prev) {
        const gap = text.slice(prev.index + prev.word.length, token.index);
        if (
          CLOSING_DASH.test(gap) &&
          isAbbrev(prev.word) &&
          isSuffix(token.word)
        ) {
          token.joined = prev.word + "-" + token.word;
        }
        yield prev;
      }
      prev = token;
    }
  }
  if (prev) yield prev;
}
