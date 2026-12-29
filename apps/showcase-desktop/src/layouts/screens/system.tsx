import { useState } from "react";
import { toast } from "@/components/ui/toast";
import { fakeRequest } from "../../samples/fake-request";
import { NOW } from "../../samples/now";
import { PERMISSIONS } from "../../samples/windows-permissions";
import { RECOVERED } from "../../samples/windows-recovered";
import { BUILD, RELEASE, UPDATE_SIZE, VERSION } from "../../samples/windows-release";
import { About } from "../about";
import { createDownload, type Download, type DownloadTask } from "../download-task";
import { MB } from "../file-size";
import type { Screens } from "../names";
import { type Permission, Permissions } from "../permissions";
import { Recover } from "../recover";
import { UpdateAvailable, UpdateDownload } from "../update-window";
import { useKept } from "../use-kept";
import { InSmallWindow } from "./in-small-window";
import { needsShell, notYet } from "./in-window";
import { useGo } from "./use-go";

function UpdateScreen() {
  const go = useGo();
  const home = () => go("主窗口_双栏");
  return (
    <InSmallWindow>
      <UpdateAvailable
        release={RELEASE}
        current={VERSION}
        onDownload={() => {
          takeDownload(0);
          go("系统_正在下载");
        }}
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

/** 整个应用只有一个下载。换到别的屏也在下，取消以后才没有 */
let current: DownloadTask | undefined;
const takeDownload = (from: number) => (current ??= createDownload(download, { from }));

function DownloadScreen() {
  const go = useGo();
  // 从目录打开的，照设计稿已经下了 46 MB
  const [task] = useState(() => takeDownload(46 * MB));
  return (
    <InSmallWindow>
      <UpdateDownload
        release={RELEASE}
        total={UPDATE_SIZE}
        task={task}
        onCancel={() => {
          current = undefined;
          go("系统_有新版本");
        }}
        onBackground={() => go("主窗口_双栏")}
        onInstall={needsShell}
      />
    </InSmallWindow>
  );
}

function AboutScreen() {
  const go = useGo();
  return (
    <InSmallWindow>
      <About
        name="应用名"
        version={`${VERSION}（${BUILD}）`}
        copyright="© 2026 应用名"
        onCheck={async () => {
          const offline = await fakeRequest();
          if (offline) throw new Error(offline);
          go("系统_有新版本");
          return true;
        }}
        links={[
          { label: "更新说明", onOpen: notYet },
          { label: "开源许可", onOpen: notYet },
          { label: "隐私说明", onOpen: notYet },
        ]}
      />
    </InSmallWindow>
  );
}

function PermissionsScreen() {
  const go = useGo();
  const [permissions, setPermissions] = useKept("permissions", PERMISSIONS);
  const change = (key: string, state: Permission["state"]) =>
    setPermissions((all) => all.map((one) => (one.key === key ? { ...one, state } : one)));
  const home = () => go("主窗口_双栏");
  return (
    <InSmallWindow>
      <Permissions
        permissions={permissions}
        onOpenSettings={(key) => {
          // 假装去系统设置里打开了再回来
          toast.text("装进桌面外壳后会打开系统设置，这里当作已经打开了");
          setTimeout(() => change(key, "allowed"), 600);
        }}
        onPostpone={(key) => change(key, "later")}
        onLater={home}
        onDone={home}
      />
    </InSmallWindow>
  );
}

function RecoverScreen() {
  const go = useGo();
  return (
    <InSmallWindow>
      <Recover
        files={RECOVERED}
        now={NOW}
        onSubmit={async () => {
          const reason = await fakeRequest();
          if (!reason) go("主窗口_双栏");
          return reason;
        }}
      />
    </InSmallWindow>
  );
}

// 登记系统_有新版本、系统_正在下载、系统_关于、系统_权限引导、系统_恢复
export default {
  系统_有新版本: UpdateScreen,
  系统_正在下载: DownloadScreen,
  系统_关于: AboutScreen,
  系统_权限引导: PermissionsScreen,
  系统_恢复: RecoverScreen,
} satisfies Screens;
