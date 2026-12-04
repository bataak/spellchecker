import { askChoice } from "./ask.ts";
import { KEYS, read, write } from "../core/store.ts";
import { attempt } from "../core/attempt.ts";
const DATABASES = [
  "mn-spell",
  "mn-spell-user-dicts",
  "stardict",
  "bichig-undo",
  "bichig-tex",
  "bichig-images",
  "bichig-collab",
  "bichig-project",
];
const USER_CACHES = ["tex-preview", "tex-packages"];

function clearKeys(storage: Storage): void {
  const keys = Object.values(KEYS);
  for (let index = storage.length - 1; index >= 0; index--) {
    const name = storage.key(index);
    if (
      name &&
      (name.startsWith("mn-spell:") ||
        keys.some((key) =>
          key.name.endsWith(":")
            ? name.startsWith(key.name)
            : name === key.name,
        ))
    )
      storage.removeItem(name);
  }
}

function wipeNow(): void {
  attempt(() => clearKeys(localStorage), undefined);
  attempt(() => clearKeys(sessionStorage), undefined);
  attempt(() => {
    for (const name of DATABASES) indexedDB.deleteDatabase(name);
  }, undefined);
  attempt(() => {
    for (const name of USER_CACHES) void caches.delete(name);
  }, undefined);
}

export function confirmWipe(): void {
  void askChoice({
    title: "Бүх өгөгдлийг устгах уу?",
    text:
      "Монгол үгийн алдаа шалгагч веб аптай холбоотой бүх өгөгдөл, жишээлбэл, " +
      "бичвэрүүд, зураг, түүх, толь зэрэг нь буцаах боломжгүйгээр устах болно.",
    yes: "Устгах",
    no: "Болих",
    danger: true,
  }).then((sure) => {
    if (sure) requestWipe();
  });
}

const LONG_PRESS_MS = 550;

export function initWipeButton(btn: HTMLElement): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let armed = false;
  btn.addEventListener("pointerdown", () => {
    armed = false;
    clearTimeout(timer);
    timer = setTimeout(() => {
      armed = true;
    }, LONG_PRESS_MS);
  });
  btn.addEventListener("pointerup", () => clearTimeout(timer));
  for (const type of ["pointercancel", "pointerleave"])
    btn.addEventListener(type, (event) => {
      clearTimeout(timer);
      if (type === "pointercancel" || (event as PointerEvent).buttons)
        armed = false;
    });
  btn.addEventListener("contextmenu", (event) => event.preventDefault());
  btn.addEventListener(
    "click",
    (event) => {
      if (!armed && !event.shiftKey) return;
      armed = false;
      event.preventDefault();
      event.stopImmediatePropagation();
      confirmWipe();
    },
    true,
  );
}

export function requestWipe(): void {
  if (!write(KEYS.wipe, "1")) wipeNow();
  location.reload();
}

export function finishRequestedWipe(): void {
  if (read(KEYS.wipe)) wipeNow();
}

finishRequestedWipe();
