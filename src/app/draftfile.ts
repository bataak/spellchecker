import { loadDraftFile, type DraftFile } from "../core/storage.ts";

export interface DraftFileDeps {
  readonly slot: () => string;
  readonly restoreOffice: (name: string) => Promise<boolean>;
  readonly restoreText: (ref: DraftFile) => void;
  readonly targetName: () => string | null;
  readonly opened: (name: string | null) => void;
}

export async function restoreDraftFile(deps: DraftFileDeps): Promise<void> {
  const slot = deps.slot();
  const ref = loadDraftFile(slot);
  if (!ref) return;
  if (ref.kind === "office" && (await deps.restoreOffice(ref.name))) {
    if (slot === deps.slot()) deps.opened(ref.name);
    return;
  }
  if (slot !== deps.slot()) return;
  deps.restoreText(ref);
  deps.opened(deps.targetName());
}
