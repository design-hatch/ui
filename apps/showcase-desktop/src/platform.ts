import { useSyncExternalStore } from "react";
import { dropFromUrl, fromUrl } from "./url-choice";

export type Platform = "mac" | "windows";
export const PLATFORMS: readonly { value: Platform; label: string }[] = [
  { value: "mac", label: "macOS" },
  { value: "windows", label: "Windows" },
];

const KEY = "showcase-platform";
const listeners = new Set<() => void>();
/** 网址里写了 ?platform=windows 就听它的，直到自己点了开关 */
let forced = fromUrl("platform", PLATFORMS);

/** 设计稿大多数画的是 macOS，没选过时用它 */
const read = (): Platform =>
  forced ?? PLATFORMS.find(({ value }) => value === localStorage.getItem(KEY))?.value ?? "mac";

/** 没有窗口框时弹层挂在 body 上，所以平台写在 html 上，弹层才看得到 */
function apply() {
  document.documentElement.dataset.platform = read();
  for (const listener of listeners) listener();
}

export function setPlatform(platform: Platform) {
  forced = undefined;
  dropFromUrl("platform");
  localStorage.setItem(KEY, platform);
  apply();
}

/** 在渲染前调用一次 */
export function startPlatform() {
  apply();
  // 在别的标签页或外面的台子里改了，这里跟着变
  window.addEventListener("storage", apply);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useChosenPlatform = () => useSyncExternalStore(subscribe, read);
