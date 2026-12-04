import { html } from "../core/htmlutil.ts";
import type { Html } from "../core/htmlutil.ts";
import { askChoice, type AskOptions } from "../ui/ask.ts";
import { flash } from "../ui/clipboard.ts";
import type { FileIODeps } from "../files/fileio.ts";
import { FILE_LIMIT } from "../core/fileslots.ts";
import type { MdToolbar } from "../mdbar/mdtoolbar.ts";

const LIMIT_HOLD_MS = 8000;

export type OpenSlots = Pick<
  MdToolbar,
  "findFiles" | "findNames" | "showFile" | "fileDirty" | "openFile"
>;

function changedAsk(name: string): AskOptions {
  return {
    title:
      "«" + name + "» файл дискэн дээр өөрчлөгджээ. Файлыг дахин дуудах уу?",
    text: "Таны өөрчлөлт устаж болзошгүй.",
    yes: "Дахин дуудах",
    no: "Болих",
  };
}

function reopenAsk(name: string): AskOptions {
  return {
    title:
      "«" +
      name +
      "» нээлттэй бөгөөд хадгалаагүй өөрчлөлттэй. Файлаас дахин нээх үү?",
    yes: "Дахин нээх",
    no: "Болих",
  };
}

export interface OpenPolicyDeps {
  readonly slots: () => OpenSlots;
  readonly hold: (markup: Html, ms: number, animate: boolean) => void;
  readonly openButton?: HTMLElement | null;
  readonly ask?: (options: AskOptions) => Promise<boolean>;
  readonly handleOf?: (slot: string) => FileSystemFileHandle | null;
}

async function sameEntry(
  known: FileSystemFileHandle | null,
  handle: FileSystemFileHandle | null,
  handlelessMatch: boolean,
): Promise<boolean> {
  if (!known || !handle) return !known && !handle && handlelessMatch;
  return known === handle || known.isSameEntry(handle).catch(() => false);
}

export function createOpenPolicy({
  slots,
  hold,
  openButton = null,
  ask = askChoice,
  handleOf = () => null,
}: OpenPolicyDeps): FileIODeps["prepareOpen"] {
  return async (name, hash, text, handle = null, intent = "open") => {
    const bar = slots();
    const pick = async (
      ids: readonly string[],
      exact: boolean,
    ): Promise<string | null> => {
      const handlelessMatch =
        exact || (intent === "single-pick" && ids.length === 1);
      for (const id of ids)
        if (await sameEntry(handleOf(id), handle, handlelessMatch)) return id;
      return null;
    };
    const same =
      intent === "new"
        ? null
        : await pick(bar.findFiles(name, hash, text), true);
    const open =
      same ??
      (intent === "new" || text === null
        ? null
        : await pick(bar.findNames(name), false));
    if (open !== null) {
      bar.showFile(open);
      if (text === null) return "open";
      const dirty = bar.fileDirty(open);
      if (same === null)
        return !dirty || (await ask(changedAsk(name))) ? "reload" : "keep";
      return dirty && (await ask(reopenAsk(name))) ? "reload" : "open";
    }
    if (bar.openFile(name, hash)) return "new";
    hold(
      html`Нэг дор ${FILE_LIMIT} хүртэл файл нээнэ — шинэ файл нээхийн тулд ядаж
      нэг хуучин файлыг хаана уу`,
      LIMIT_HOLD_MS,
      false,
    );
    flash(openButton, "Хязгаар");
    return false;
  };
}
