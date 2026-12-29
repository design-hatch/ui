import { useSyncExternalStore } from "react";
import { toast } from "@/components/ui/toast";
import { UPDATE_SIZE } from "../../samples/windows-release";
import { createDownload, type Download, type DownloadTask } from "../download-task";
import { MB } from "../file-size";
import type { ScreenName } from "../names";
import { createStore } from "../store";

/** 假装在下载，每秒 2.6 MB。断网时停下来，在开发者工具里切到离线就能看到 */
const download: Download = ({ from, onProgress, signal }) =>
  new Promise((resolve) => {
    let loaded = from;
    const timer = setInterval(() => {
      if (!navigator.onLine) return finish("网络断开了");
      loaded = Math.min(UPDATE_SIZE, loaded + 0.65 * MB);
      onProgress(loaded);
      if (loaded === UPDATE_SIZE) finish();
    }, 250);
    const finish = (reason?: string) => {
      clearInterval(timer);
      resolve(reason);
    };
    signal.addEventListener("abort", () => finish());
  });

/** 整个应用只有一个下载。换到别的屏也在下，取消以后才没有 */
let current: DownloadTask | undefined;
/** 更新窗口开着，看得到下好了，不用另外提示 */
let watched = false;
/** 在后台下载好了，主窗口顶部出横幅 */
const ready = createStore(false);
export const useUpdateReady = () => useSyncExternalStore(ready.subscribe, ready.get, () => false);
export const closeUpdateReady = () => ready.set(false);

/** 正在下的那一个，没有就从 from 开始下 */
export function takeDownload(from: number): DownloadTask {
  if (current) return current;
  const task = createDownload(download, { from });
  let before = task.get().status;
  task.subscribe(() => {
    const { status } = task.get();
    if (status === before) return;
    before = status;
    if (watched) return;
    if (status === "done") ready.set(true);
    if (status === "failed") toast.error("更新没有下载完，在“检查更新”里重试");
  });
  current = task;
  return task;
}

export function dropDownload() {
  current = undefined;
}

/** 更新窗口打开时调用，返回的在离开时调用 */
export function watchDownload() {
  watched = true;
  closeUpdateReady();
  return () => {
    watched = false;
  };
}

/** “检查更新”打开哪一屏：已经在下的、下好了的，接着看那一份 */
export const updateScreen = (): ScreenName => (current ? "系统_正在下载" : "系统_有新版本");
