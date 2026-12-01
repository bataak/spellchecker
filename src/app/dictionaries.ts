import { initDictMenu, saveEnabledEnglish } from "../dict/dictmenu.ts";
import { initIgnoreList } from "../spellui/ignorelist.ts";
import { onIgnoredChange } from "../spell/ignore.ts";
import { prefOn, setPref } from "../core/prefs.ts";
import { isDashSuffix } from "../spell/textcheck.ts";
import type { Token } from "../spell/textcheck.ts";
import { initSuggest } from "../feedback/suggest.ts";
import {
  createDictLife,
  type DictLife,
  type DictLifeDeps,
} from "./dictlife.ts";

export interface DictionariesDeps extends Omit<DictLifeDeps, "blank"> {
  readonly editor: HTMLTextAreaElement;
  readonly statusEl: HTMLElement;
  readonly badTokens: () => Token[];
  readonly render: () => Promise<void>;
}

export interface Dictionaries {
  readonly life: DictLife;
  readonly openMenu: () => void;
  readonly openIgnored: () => void;
  readonly setMongolian: (on: boolean) => void;
  readonly setEnglishVariant: (id: string, on: boolean) => void;
}

export function initDictionaries(deps: DictionariesDeps): Dictionaries {
  const { editor, checker } = deps;
  const life = createDictLife({
    ...deps,
    blank: () => editor.value.trim() === "",
  });

  const mnReady = (): boolean =>
    checker.ready && !checker.dead && checker.loadedIds.includes("mn_MN");
  initSuggest({
    getBadTokens: deps.badTokens,
    isDashSuffix: (token) => isDashSuffix(editor.value, token),
    checkKnown: (list) =>
      mnReady() ? checker.checkWords(list) : Promise.resolve(null),
    suggest: (word) =>
      mnReady() ? checker.suggest(word) : Promise.resolve([]),
  });

  const openIgnored = initIgnoreList(() => void deps.render());
  const setMongolian = (on: boolean): void => {
    setPref("mongolian", on);
    life.setEnglish(deps.dicts.english());
  };
  onIgnoredChange(() => void deps.render());

  const openMenu = initDictMenu({
    statusEl: deps.statusEl,
    getEnabled: deps.dicts.english,
    onApply: life.setEnglish,
    mongolian: () => prefOn("mongolian"),
    setMongolian,
    onClose: () => editor.focus(),
  });

  const setEnglishVariant = (id: string, on: boolean): void => {
    const next = new Set(deps.dicts.english());
    if (on) next.add(id);
    else next.delete(id);
    saveEnabledEnglish(next);
    life.setEnglish(next);
  };

  return { life, openMenu, openIgnored, setMongolian, setEnglishVariant };
}
