import { test } from "node:test";
import assert from "node:assert/strict";
import { installDom } from "./helpers/dom.ts";

const dom = installDom('<div id="tree"></div>');
const { renderTree } = await import("../src/project/panelrender.ts");
const { createTreeState } = await import("../src/project/treecontrol.ts");
type View = Parameters<typeof renderTree>[2];

test.after(() => dom.close());

function view(files: string[]): View {
  return {
    id: 1,
    kind: "memory",
    name: "p",
    label: "p",
    files,
    dirs: ["chapters"],
    main: "main.tex",
    active: "main.tex",
    dirty: new Set(),
    unsaved: false,
    pending: false,
    version: files.length,
    exportedAt: null,
    uid: "u",
    provider: null,
  } as unknown as View;
}

test("renderTree: нэр сольсон мөрөнд focus буцна", () => {
  const tree = document.querySelector<HTMLElement>("#tree")!;
  const state = createTreeState();
  renderTree(tree, state, view(["main.tex", "chapters/detail.tex"]));
  const row = tree.querySelector<HTMLElement>(
    '[data-path="chapters/detail.tex"]',
  )!;
  const input = document.createElement("input");
  row.append(input);
  input.focus();
  state.selected = "chapters/renamed.tex";
  renderTree(tree, state, view(["main.tex", "chapters/renamed.tex"]));
  const focused = (document.activeElement as HTMLElement).closest<HTMLElement>(
    ".project-row",
  );
  assert.equal(focused?.dataset.path, "chapters/renamed.tex");
});
