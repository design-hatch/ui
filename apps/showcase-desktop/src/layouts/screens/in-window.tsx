import { Plus } from "lucide-react";
import {
  cloneElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { ConfirmHost } from "@/components/ui/dialog";
import { tabStopIn } from "@/components/ui/focus-return";
import { IconButton } from "@/components/ui/icon-button";
import { toast, Toaster } from "@/components/ui/toast";
import { NAVIGATION } from "../../samples/navigation";
import { ME } from "../../samples/people";
import { useFullScreen, useOuterMenu, useWindowActive } from "../../stage/frame";
import type { AppPaletteProps } from "../app-palette";
import { AppWindow, type AppWindowProps } from "../app-window";
import type { Actions } from "../commands";
import type { ScreenName } from "../names";
import { useSystemMenu } from "../use-system-menu";
import { useBackForward } from "./use-back-forward";
import { useGo } from "./use-go";
import { WindowPalette } from "./window-palette";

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
  /** 轻提示离窗口底边多远。状态栏自己会让开，下面有悬浮工具条、消息输入栏时才写 */
  toastBottom?: number;
  /** 命令面板一开始就打开着，写着什么字 */
  palette?: Pick<AppPaletteProps, "defaultOpen" | "defaultQuery">;
  children: ReactNode;
};

/** 接上示例数据的主窗口外框，各屏只写中间的内容 */
export function InWindow({
  groups = MAIN_GROUPS,
  current = "inbox",
  actions,
  toastBottom,
  palette,
  children,
  ...rest
}: InWindowProps) {
  const go = useGo();
  const nav = useBackForward();
  const active = useWindowActive();
  const fullScreen = useFullScreen();
  const frame = useFocusAcrossScreens();
  return (
    <AppWindow
      ref={frame}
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
      <WindowPalette {...palette} />
      <Hosts toastBottom={toastBottom} />
    </AppWindow>
  );
}

/** 换屏时焦点在哪一块 */
let left: "sidebar" | "main" | undefined;

/**
 * 真的应用里换一页时外框不动，焦点还在侧边栏那一项上。展示应用每一屏是一个新的窗口，
 * 所以走的时候记下，到了新的一屏再放回同一块。返回的写在窗口框的 ref 上
 */
function useFocusAcrossScreens() {
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = frame.current;
    // 要在这里看：里面的侧边栏也跟着被拿掉，它会先把焦点挪走
    return () => {
      const { activeElement } = document;
      if (!activeElement || !root?.contains(activeElement)) return;
      left = activeElement.closest("[data-item]") ? "sidebar" : "main";
    };
  }, []);
  useEffect(() => {
    const from = left;
    left = undefined;
    if (!from || document.activeElement !== document.body) return;
    // 去的那一屏可能没有侧边栏，就停在内容里
    const item =
      from === "sidebar" && frame.current?.querySelector<HTMLElement>("[data-item][aria-current]");
    (item || tabStopIn(frame.current?.querySelector("main")))?.focus();
  }, []);
  return frame;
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
  const { states, run } = useSystemMenu();
  useOuterMenu(states, run);
  return (
    <>
      <Toaster bottom={toastBottom} />
      <ConfirmHost />
    </>
  );
}
