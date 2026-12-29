import { useSyncExternalStore } from "react";
import { PREFERENCE_VALUES } from "../../samples/chat-preferences";
import { createStore } from "../store";

/** 偏好设置里改过的，每个窗口是同一份，换一屏再回来还在；刷新以后恢复 */
export const preferences = createStore(PREFERENCE_VALUES);

export const usePreferences = () =>
  useSyncExternalStore(preferences.subscribe, preferences.get, preferences.get);

/** “开机时启动”。首次引导、托盘菜单里改的，和偏好设置里的是同一个 */
export function useOpenAtLogin() {
  const { launch } = usePreferences();
  return [
    launch === true,
    (open: boolean) => preferences.set({ ...preferences.get(), launch: open }),
  ] as const;
}
