import type { Late } from "../core/late.ts";
import type { WriteMode } from "../ui/writemode.ts";
import type { Appearance } from "../ui/appearance.ts";
import type { Emitter } from "../core/emitter.ts";
import type { EditorPort } from "../core/ports.ts";
import type { Layout } from "../ui/layout.ts";
import type { SpellChecker } from "../spell/spellchecker.ts";
import type { createSpellSession } from "../spell/spellsession.ts";
import type { createProjectStore } from "../project/projectstore.ts";
import type { queryControls, queryShell } from "./dom.ts";
import type { createBackdrop } from "../editor/backdrop.ts";
import type { createEditorView } from "./editorview.ts";
import type { createDictStatus } from "../spellui/dictstatus.ts";
import type { createLastCaret } from "./lastcaret.ts";
import type { createMarkupMode } from "./markupmode.ts";
import type { initStatus } from "../ui/status.ts";
import type { createOfficeSession } from "./officesession.ts";
import type { createDocumentSession } from "../office/docsession.ts";
import type { createDocStatus } from "./docstatus.ts";
import type { createDocMode } from "../doc/docmode.ts";
import type { createTexMode } from "./texmode.ts";
import type { createMarkLayer } from "../editor/marklayer.ts";
import type { createPreviewMode } from "../ui/previewmode.ts";
import type { createEmptyTips } from "../ui/emptytips.ts";
import type { createEmptyState } from "./emptystate.ts";
import type { createCheckLoop } from "./checkloop.ts";
import type { createPopovers } from "./popovers.ts";
import type { createEditorWiring } from "./editorwiring.ts";
import type { initMeasureControl } from "../ui/measure.ts";
import type { createPreviewPane } from "./previewpane.ts";
import type { initAppUpdate } from "./appupdate.ts";
import type { createFileWiring } from "./filewiring.ts";
import type { initMdToolbar } from "../mdbar/mdtoolbar.ts";
import type { initAppHints } from "./apphints.ts";
import type { createProjectWiring } from "./projectwiring.ts";
import type { initKeyboardLayout } from "../editor/kblayout.ts";
import type { initUndoHistory } from "../editor/undohistory.ts";
import type { initAppExport } from "./appexport.ts";
import type { createCollabWiring } from "./collabwiring.ts";
import type { watchTabs } from "./tabwatch.ts";
import type { startApp } from "./startup.ts";

type Popovers = ReturnType<typeof createPopovers>;
type EditorWiring = ReturnType<typeof createEditorWiring>;
type PreviewPane = ReturnType<typeof createPreviewPane>;
type FileWiring = ReturnType<typeof createFileWiring>;

export interface AppParts {
  readonly entryUrl: string;
  readonly projectStore: ReturnType<typeof createProjectStore>;
  readonly els: ReturnType<typeof queryShell>;
  readonly controls: ReturnType<typeof queryControls>;
  readonly layoutChanged: Emitter<Layout>;
  readonly backdrop: ReturnType<typeof createBackdrop>;
  readonly view: ReturnType<typeof createEditorView>;
  readonly checker: SpellChecker;
  readonly spell: ReturnType<typeof createSpellSession>;
  readonly dicts: ReturnType<typeof createDictStatus>;
  readonly lastCaret: ReturnType<typeof createLastCaret>;
  readonly markupMode: ReturnType<typeof createMarkupMode>;
  readonly enterMdMode: (on: boolean) => void;
  readonly status: ReturnType<typeof initStatus>;
  readonly editor: EditorPort;
  readonly office: ReturnType<typeof createOfficeSession>;
  readonly officeActive: () => boolean;
  readonly doc: ReturnType<typeof createDocumentSession>;
  readonly docStatus: ReturnType<typeof createDocStatus>;
  readonly docMode: ReturnType<typeof createDocMode>;
  readonly isLatexText: (text: string) => boolean;
  readonly isTexFile: () => boolean;
  readonly texMode: ReturnType<typeof createTexMode>;
  readonly marks: ReturnType<typeof createMarkLayer>;
  readonly previewMode: ReturnType<typeof createPreviewMode>;
  readonly emptyTips: ReturnType<typeof createEmptyTips>;
  readonly syncEmptyState: ReturnType<typeof createEmptyState>;
  readonly loop: ReturnType<typeof createCheckLoop>;
  readonly defDock: Popovers["defDock"];
  readonly defTip: Popovers["defTip"];
  readonly pop: Popovers["pop"];
  readonly errorPanel: Popovers["errorPanel"];
  readonly editorText: EditorWiring["editorText"];
  readonly fixFlow: EditorWiring["fixFlow"];
  readonly fixers: EditorWiring["fixers"];
  readonly draft: EditorWiring["draft"];
  readonly measureCtl: ReturnType<typeof initMeasureControl>;
  readonly writeMode: WriteMode;
  readonly appearance: Appearance;
  readonly manageDicts: Popovers["manageDicts"];
  readonly previewCtl: PreviewPane["preview"];
  readonly paneCtl: PreviewPane["pane"];
  readonly appUpdate: ReturnType<typeof initAppUpdate>;
  readonly saveChain: FileWiring["saveChain"];
  readonly fileIO: FileWiring["fileIO"];
  readonly slots: FileWiring["slots"];
  readonly mdBar: ReturnType<typeof initMdToolbar>;
  readonly nudgeHints: ReturnType<typeof initAppHints>;
  readonly projectLink: ReturnType<typeof createProjectWiring>;
  readonly kbLayout: ReturnType<typeof initKeyboardLayout>;
  readonly undoCtl: ReturnType<typeof initUndoHistory>;
  readonly exportCtl: ReturnType<typeof initAppExport>;
  readonly collab: ReturnType<typeof createCollabWiring>;
  readonly tabGuard: ReturnType<typeof watchTabs>;
  readonly dictionaries: ReturnType<typeof startApp>;
}

export type App = Late<AppParts>;

export type Part = keyof AppParts;

export type Scope<Reads extends Part, Gives extends Part = never> = Readonly<
  Pick<AppParts, Reads>
> & {
  provide(parts: Partial<Pick<AppParts, Gives>>): void;
};

export type GivesOf<F> = F extends (app: infer S) => void
  ? S extends { provide(parts: Partial<Pick<AppParts, infer G>>): void }
    ? G
    : never
  : never;
