import { useSyncExternalStore } from "react";
import { toast } from "@/components/ui/toast";
import { PERMISSIONS } from "../../samples/windows-permissions";
import type { Permission } from "../permissions";
import { createStore } from "../store";

/** 几项权限打开没有，每个窗口是同一份；刷新以后恢复。skipped 是没都打开就从引导里走了，用到的地方再提示一次 */
const store = createStore({ list: PERMISSIONS, skipped: false });

export function setPermission(key: string, state: Permission["state"]) {
  const now = store.get();
  store.set({ ...now, list: now.list.map((one) => (one.key === key ? { ...one, state } : one)) });
}
export const leavePermissions = () => store.set({ ...store.get(), skipped: true });

export function usePermissions() {
  const { list, skipped } = useSyncExternalStore(store.subscribe, store.get, store.get);
  return {
    permissions: list,
    /** 引导里没打开这一项 */
    isMissing: (key: string) =>
      skipped && list.some((one) => one.key === key && one.state !== "allowed"),
  };
}

/** 假装去系统设置里打开了再回来 */
export function openSystemSettings(key: string) {
  toast.text("装进桌面外壳后会打开系统设置，这里当作已经打开了");
  setTimeout(() => setPermission(key, "allowed"), 600);
}
