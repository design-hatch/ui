import { useSyncExternalStore } from "react";

export type Appearance = "system" | "light" | "dark";
export const APPEARANCES: readonly { value: Appearance; label: string }[] = [
  { value: "system", label: "跟随系统" },
  { value: "light", label: "浅色" },
  { value: "dark", label: "深色" },
];

const KEY = "showcase-appearance";
const system = matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set<() => void>();

const read = (): Appearance =>
  APPEARANCES.find(({ value }) => value === localStorage.getItem(KEY))?.value ?? "system";

/** 主题看 html 上有没有 dark，见 @ui/tokens 的 web.css */
function apply() {
  const appearance = read();
  const dark = appearance === "dark" || (appearance === "system" && system.matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  for (const listener of listeners) listener();
}

export function setAppearance(appearance: Appearance) {
  localStorage.setItem(KEY, appearance);
  apply();
}

/** 在渲染前调用一次，免得先闪一下浅色 */
export function startAppearance() {
  apply();
  system.addEventListener("change", apply);
  // 在别的标签页里改了，这里跟着变
  window.addEventListener("storage", apply);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useAppearance = () => useSyncExternalStore(subscribe, read);
