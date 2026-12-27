import { Plus } from "lucide-react";
import { cloneElement, type ReactElement, type ReactNode } from "react";
import { ConfirmHost } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { toast, Toaster } from "@/components/ui/toast";
import { NAVIGATION } from "../../samples/navigation";
import { ME } from "../../samples/people";
import { useFullScreen, useOuterMenu, useWindowActive } from "../../stage/frame";
import { AppWindow, type AppWindowProps } from "../app-window";
import { type Actions, useCommandList } from "../commands";
import type { ScreenName } from "../names";
import { useWindowParts } from "../window-parts";
import { useBackForward } from "./use-back-forward";
import { useGo } from "./use-go";

/** 侧边栏每一项打开哪一屏。没写的还没做 */
const SCREENS: Readonly<Record<string, ScreenName>> = {
  inbox: "主窗口_双栏",
  today: "主窗口_单栏",
  starred: "内容_媒体库",
  plan: "主窗口_带检查器",
  design: "异常_没有权限",
  meetings: "内容_文件管理",
};

/** 展示应用里没做的一步 */
export const notYet = () => toast.text("这里还没做");
/** 归桌面外壳管的：关窗口、缩放、全屏，浏览器里做不了 */
export const needsShell = () => toast.text("装进桌面外壳后才能用");

/** 还没接上弹层的按钮，点了提示一句 */
const notYetOn = (trigger: ReactElement) =>
  cloneElement(trigger as ReactElement<{ onClick: () => void }>, { onClick: notYet });

const SHELL: Actions = {
  "new-window": needsShell,
  close: needsShell,
  minimize: needsShell,
  "zoom-in": needsShell,
  "zoom-out": needsShell,
  "full-screen": needsShell,
  hide: needsShell,
  "hide-others": needsShell,
  "show-all": needsShell,
  quit: needsShell,
};

export type InWindowProps = Partial<Omit<AppWindowProps, "children">> & {
  /** 轻提示离窗口底边多远。不传时让开状态栏 */
  toastBottom?: number;
  children: ReactNode;
};

/** 接上示例数据的主窗口外框，各屏只写中间的内容 */
export function InWindow({
  groups = MAIN_GROUPS,
  current = "inbox",
  actions,
  toastBottom,
  children,
  ...rest
}: InWindowProps) {
  const go = useGo();
  const nav = useBackForward();
  const active = useWindowActive();
  const fullScreen = useFullScreen();
  return (
    <AppWindow
      groups={groups}
      current={current}
      onSelect={(key) => {
        const name = SCREENS[key];
        if (name) go(name);
        else notYet();
      }}
      nav={nav}
      active={active}
      fullScreen={fullScreen}
      account={ME}
      accountMenu={notYetOn}
      bell={notYetOn}
      onSettings={() => go("偏好设置_常规")}
      onClose={needsShell}
      onMinimize={needsShell}
      onMaximizedChange={needsShell}
      actions={{
        ...SHELL,
        new: () => go("编辑器_文档"),
        "new-folder": notYet,
        help: notYet,
        update: () => go("系统_有新版本"),
        about: () => go("系统_关于"),
        ...actions,
      }}
      {...rest}
    >
      {children}
      <Hosts toastBottom={toastBottom} />
    </AppWindow>
  );
}

const MAIN_GROUPS: AppWindowProps["groups"] = NAVIGATION.map((group) =>
  group.key === "projects"
    ? {
        ...group,
        action: <IconButton icon={Plus} label="新建项目" size="sm" onClick={notYet} />,
      }
    : group,
);

/** 每个窗口放一份的：轻提示、确认框，还有窗口外面的菜单栏 */
export function Hosts({ toastBottom }: { toastBottom?: number }) {
  const { statusBar } = useWindowParts();
  const { states, run } = useCommandList();
  useOuterMenu(states, run);
  return (
    <>
      <Toaster bottom={toastBottom ?? (statusBar.shown ? 60 : 24)} />
      <ConfirmHost />
    </>
  );
}
