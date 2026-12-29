import { useLocation } from "@tanstack/react-router";
import { RELEASE, UPDATE_SIZE, VERSION } from "../../samples/windows-release";
import { MB } from "../file-size";
import type { Screens } from "../names";
import { UpdateAvailable, UpdateDownload } from "../update-window";
import type { Download } from "../use-download";
import { InSmallWindow } from "./in-small-window";
import { needsShell } from "./in-window";
import { useGo } from "./use-go";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** 从“有新版本”点了下载过来的，从头开始下 */
    fromStart?: boolean;
  }
}

function UpdateScreen() {
  const go = useGo();
  const home = () => go("主窗口_双栏");
  return (
    <InSmallWindow>
      <UpdateAvailable
        release={RELEASE}
        current={VERSION}
        onDownload={() => go("系统_正在下载", { fromStart: true })}
        onLater={home}
        onSkip={home}
      />
    </InSmallWindow>
  );
}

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

function DownloadScreen() {
  const go = useGo();
  const { fromStart } = useLocation().state;
  return (
    <InSmallWindow>
      <UpdateDownload
        release={RELEASE}
        total={UPDATE_SIZE}
        loaded={fromStart ? 0 : 46 * MB}
        download={download}
        onCancel={() => go("系统_有新版本")}
        onBackground={() => go("主窗口_双栏")}
        onInstall={needsShell}
      />
    </InSmallWindow>
  );
}

// 登记系统_有新版本、系统_正在下载、系统_关于、系统_权限引导、系统_恢复
export default {
  系统_有新版本: UpdateScreen,
  系统_正在下载: DownloadScreen,
} satisfies Screens;
