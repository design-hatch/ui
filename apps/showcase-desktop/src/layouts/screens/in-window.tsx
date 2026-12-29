import { useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ConfirmHost } from "@/components/ui/dialog";
import { usePlatform } from "@/components/ui/platform";
import { Toaster } from "@/components/ui/toast";
import { useFullScreen, useOuterMenu, useWindowActive } from "../../stage/frame";
import type { AppPaletteProps } from "../app-palette";
import { AppWindow, type AppWindowProps } from "../app-window";
import type { Actions } from "../commands";
import type { ScreenName } from "../names";
import { UpdateReady } from "../update-window";
import { useSystemMenu } from "../use-system-menu";
import { AccountSwitcher, useAccount } from "./account-switcher";
import { MAIN_GROUPS } from "./main-groups";
import { needsShell, notYet } from "./not-here";
import { NoticeBell, useUnread } from "./notice-bell";
import { closeUpdateReady, updateScreen, useUpdateReady } from "./update-download";
import { useBackForward } from "./use-back-forward";
import { useFocusAcrossScreens } from "./use-focus-across-screens";
import { useGo } from "./use-go";
import { WindowPalette } from "./window-palette";

export { needsShell, notYet };

/** 侧边栏每一项打开哪一屏。没写的还没做 */
const SCREENS: Readonly<Record<string, ScreenName>> = {
  inbox: "主窗口_双栏",
  mail: "主窗口_三栏",
  chat: "会话_聊天",
  today: "主窗口_单栏",
  starred: "内容_媒体库",
  plan: "主窗口_带检查器",
  design: "异常_没有权限",
  meetings: "内容_文件管理",
  books: "异常_空状态",
};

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

export type InWindowProps = Partial<
  Omit<AppWindowProps, "children" | "maximized" | "fullScreen">
> & {
  /** 轻提示离窗口底边多远。状态栏自己会让开，下面有悬浮工具条、消息输入栏时才写 */
  toastBottom?: number;
  /** 在侧边栏里点的就是现在这一屏时做什么，例如清空搜索词 */
  onStay?: () => void;
  /** 不放在台子里、单独打开时，这一屏就是铺满的 */
  fullScreen?: boolean;
  /** 命令面板里要换掉的：一开始就打开着、写着什么字，搜哪些文件 */
  palette?: Partial<AppPaletteProps>;
  children: ReactNode;
};

/** 接上示例数据的主窗口外框，各屏只写中间的内容 */
export function InWindow({
  groups = MAIN_GROUPS,
  current = "inbox",
  actions,
  toastBottom,
  onStay,
  fullScreen = false,
  palette,
  children,
  ...rest
}: InWindowProps) {
  const go = useGo();
  const router = useRouter();
  const nav = useBackForward();
  const active = useWindowActive();
  const filled = useFullScreen(fullScreen);
  const mac = usePlatform() === "mac";
  const account = useAccount();
  const unread = useUnread();
  const updated = useUpdateReady();
  const frame = useFocusAcrossScreens();
  return (
    <AppWindow
      ref={frame}
      groups={groups}
      current={current}
      onSelect={(key) => {
        const name = SCREENS[key];
        if (!name) notYet();
        else if (router.matchRoute({ to: "/layout/$name", params: { name } })) onStay?.();
        else go(name);
      }}
      nav={nav}
      active={active}
      // Windows 上铺满就是最大化，中间的窗口按钮换成“还原”
      maximized={filled && !mac}
      fullScreen={filled && mac}
      account={account}
      accountMenu={(trigger) => <AccountSwitcher trigger={trigger} />}
      unread={unread}
      bell={(trigger) => <NoticeBell trigger={trigger} />}
      // 只放在主窗口：写东西、画画的窗口带标题，不去打断
      notice={
        updated && !rest.title && <UpdateReady onRestart={needsShell} onClose={closeUpdateReady} />
      }
      onSettings={() => go("偏好设置_常规")}
      onClose={needsShell}
      onMinimize={needsShell}
      onMaximizedChange={needsShell}
      actions={{
        ...SHELL,
        new: () => go("编辑器_文档"),
        "new-folder": notYet,
        help: notYet,
        update: () => go(updateScreen()),
        about: () => go("系统_关于"),
        ...actions,
      }}
      {...rest}
    >
      {children}
      <WindowPalette {...palette} />
      <Hosts toastBottom={toastBottom} />
    </AppWindow>
  );
}

/** 每个窗口放一份的：轻提示、确认框，还有窗口外面的菜单栏 */
export function Hosts({ toastBottom }: { toastBottom?: number }) {
  const { states, run } = useSystemMenu();
  useOuterMenu(states, run);
  return (
    <>
      <Toaster bottom={toastBottom} />
      <ConfirmHost />
    </>
  );
}
