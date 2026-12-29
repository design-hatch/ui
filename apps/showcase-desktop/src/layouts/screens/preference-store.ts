import { useSyncExternalStore } from "react";
import { PREFERENCE_VALUES } from "../../samples/chat-preferences";
import { changeShortcuts } from "../commands";
import { createStore } from "../store";

/** 偏好设置里改过的，每个窗口是同一份，换一屏再回来还在；刷新以后恢复 */
export const preferences = createStore(PREFERENCE_VALUES);

const keys = (value: string | boolean | undefined) =>
  typeof value === "string" ? value : undefined;
/** 命令表里也有的几条，改了马上管用 */
preferences.subscribe(() => {
  const { palette, "new-folder": folder, sidebar } = preferences.get();
  changeShortcuts({ palette: keys(palette), "new-folder": keys(folder), sidebar: keys(sidebar) });
});

export const usePreferences = () =>
  useSyncExternalStore(preferences.subscribe, preferences.get, preferences.get);

/** 在别的应用里也能用的两组键，由外壳登记。托盘菜单上写出来 */
export function useGlobalKeys() {
  const { "toggle-window": main, "quick-input": entry } = usePreferences();
  return { main: keys(main), entry: keys(entry) };
}

/** “开机时启动”。首次引导、托盘菜单里改的，和偏好设置里的是同一个 */
export function useOpenAtLogin() {
  const { launch } = usePreferences();
  return [
    launch === true,
    (open: boolean) => preferences.set({ ...preferences.get(), launch: open }),
  ] as const;
}
