import { html, escapeHtml } from "../core/htmlutil.ts";
import type { Scope } from "./appparts.ts";
import { initAppExport } from "./appexport.ts";
import { bindAppChrome } from "./chromewiring.ts";
import { createCollabWiring } from "./collabwiring.ts";
import { watchTabs } from "./tabwatch.ts";
import { startApp } from "./startup.ts";
import { offerLink } from "./linkpaste.ts";
import { fileSlot, slotKey } from "../collab/roomslot.ts";
import { PROJECT_SLOT } from "../core/fileslots.ts";
import { clearedComments } from "../collab/commentbus.ts";
import { keepLayoutOnReload } from "../ui/layoutsnapshot.ts";
import { wireSettings } from "./settingswiring.ts";

type ShellReads =
  | "appearance"
  | "collab"
  | "controls"
  | "dicts"
  | "dictionaries"
  | "doc"
  | "editor"
  | "els"
  | "emptyTips"
  | "enterMdMode"
  | "errorPanel"
  | "fileIO"
  | "fixers"
  | "isTexFile"
  | "kbLayout"
  | "lastCaret"
  | "manageDicts"
  | "marks"
  | "mdBar"
  | "measureCtl"
  | "nudgeHints"
  | "office"
  | "officeActive"
  | "paneCtl"
  | "pop"
  | "previewCtl"
  | "previewMode"
  | "projectLink"
  | "projectStore"
  | "saveChain"
  | "status"
  | "writeMode";
type ShellGives = "exportCtl";

export function composeShell(app: Scope<ShellReads, ShellGives>): void {
  const { els, status, doc, mdBar, projectLink, fileIO } = app;
  const exportCtl = initAppExport({
    saveChain: app.saveChain,
    editor: els.editor,
    templateId: () => mdBar.template(),
    isMarkdownFile: doc.isMarkdownFile,
    isTex: app.isTexFile,
    baseName: doc.baseName,
    blocked: app.officeActive,
    project: () => projectLink,
    pdf: () => app.previewCtl.pdf(),
    saveSource: fileIO.saveSource,
    hold: status.hold,
  });
  app.provide({ exportCtl });
  app.enterMdMode(doc.markdownActive());
  els.editor.addEventListener("input", app.nudgeHints);

  els.desktopMQ.addEventListener("change", () => {
    app.paneCtl.sync();
    app.pop.hide();
    app.errorPanel.render();
  });

  bindAppChrome({
    view: {
      editor: els.editor,
      port: app.editor,
      status,
      backdropEl: els.backdrop,
    },
    office: app.office,
    marks: app.marks,
    fixers: app.fixers,
    lastCaret: app.lastCaret,
    hasOpenFile: () => doc.fileName() !== null,
    pasteTarget: () => {
      const slot = mdBar.slot();
      if (slot !== PROJECT_SLOT) return slot;
      return JSON.stringify([
        slot,
        app.projectStore.projectFiles()?.uid,
        projectLink.path(),
      ]);
    },
    invite: async (text) => (await app.collab.invite(text)) || offerLink(text),
    forgetFile: () => {
      app.previewMode.cleared();
      projectLink.cleared();
      fileIO.forgetFile();
      const slot = fileSlot(mdBar.slot());
      const leaving = app.collab.forget(slot);
      clearedComments.emit({ slot: slotKey(slot), leaving });
      if (leaving)
        status.hold(
          html`Хамтын засвараас гарлаа. Бусдын бичвэр хэвээр үлдэнэ.`,
        );
    },
    confirmClear: () => {
      const slot = mdBar.slot();
      const ok = app.collab.clearShared(fileSlot(slot));
      if (typeof ok === "boolean") return ok;
      return ok.then((sure) => sure && mdBar.slot() === slot);
    },
    closeProject: () => {
      if (!projectLink.bound() && mdBar.template() !== PROJECT_SLOT)
        return false;
      projectLink.close();
      return true;
    },
    afterClear: (cleared) => {
      mdBar.reset(cleared);
      app.emptyTips.rotate();
    },
    openDictMenu: () => app.dictionaries.openMenu(),
  });
  wireSettings({
    appearance: app.appearance,
    writeMode: app.writeMode,
    kbLayout: app.kbLayout,
    dictionaries: () => app.dictionaries,
    english: () => app.dicts.english(),
    manageDicts: () => void app.manageDicts(),
    mirrorLayout: (target) => app.measureCtl.mirror(target),
    toolsChanged: () => app.measureCtl.refresh(),
  });
  keepLayoutOnReload();
}

type SessionReads =
  | "appUpdate"
  | "backdrop"
  | "checker"
  | "dicts"
  | "doc"
  | "docStatus"
  | "draft"
  | "els"
  | "entryUrl"
  | "errorPanel"
  | "fileIO"
  | "isTexFile"
  | "loop"
  | "marks"
  | "mdBar"
  | "measureCtl"
  | "nudgeHints"
  | "office"
  | "officeActive"
  | "projectLink"
  | "projectStore"
  | "status"
  | "undoCtl";
type SessionGives = "collab" | "dictionaries" | "tabGuard";

export function composeSession(app: Scope<SessionReads, SessionGives>): void {
  const { els, status, doc, mdBar, projectLink, projectStore } = app;
  const collab = createCollabWiring({
    editor: els.editor,
    view: {
      host: els.editorWrap,
      caretRect: app.backdrop.caretRect,
      rangeRects: app.backdrop.rangeRects,
      onRender: app.backdrop.onRender,
    },
    mdBar,
    doc,
    store: projectStore,
    project: projectLink,
    isTex: app.isTexFile,
    officeActive: app.officeActive,
    undo: () => app.undoCtl,
    notify: (markup) => status.hold(markup, 8000, false),
    pin: status.pin,
    picking: () => app.errorPanel.picking(),
  });
  const tabGuard = watchTabs({
    slot: () => mdBar.slot(),
    project: () => projectStore.project()?.uid ?? null,
    onProjectChange: projectStore.onProjectChange,
    warn: (message) => {
      if (!collab.locked()) status.hold(escapeHtml(message), 8000, false);
    },
  });
  app.provide({ collab, tabGuard });

  const dictionaries = startApp({
    entryUrl: app.entryUrl,
    editor: els.editor,
    backdropEl: els.backdrop,
    statusEl: els.status,
    backdrop: app.backdrop,
    checker: app.checker,
    dicts: app.dicts,
    docStatus: app.docStatus,
    status,
    appUpdate: app.appUpdate,
    loop: app.loop,
    marks: app.marks,
    draft: app.draft,
    undo: () => app.undoCtl,
    mdBar,
    office: app.office,
    fileIO: app.fileIO,
    doc,
    project: projectLink,
    store: projectStore,
    collab,
    measure: app.measureCtl,
    nudge: app.nudgeHints,
  });
  app.provide({ dictionaries });
}
