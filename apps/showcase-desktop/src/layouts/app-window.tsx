import { Bell, PanelLeft, Settings } from "lucide-react";
import {
  type ReactElement,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { IconButton } from "@/components/ui/icon-button";
import { isComposing, isVisible } from "@/components/ui/lib";
import { MenuBar } from "@/components/ui/menu-bar";
import { usePlatform } from "@/components/ui/platform";
import { SearchField } from "@/components/ui/search-field";
import { Sidebar, SidebarAccount, SidebarAction, type SidebarGroup } from "@/components/ui/sidebar";
import { BackForward, type BackForwardProps, TitleBar } from "@/components/ui/title-bar";
import { WindowFrame, type WindowFrameProps } from "@/components/ui/window-frame";
import { type Actions, APP_MENUS, CommandItems, CommandScope, useCommands } from "./commands";
import { InspectorPane } from "./inspector-pane";
import { CONTENT, DETAIL, GAP, INSPECTOR, LIST, SIDEBAR } from "./pane-widths";
import { ResizablePane, SidebarWidthContext } from "./split-columns";
import { createStore } from "./store";
import { useRemembered } from "./use-remembered";
import { useNarrow } from "./use-window-width";
import { WindowCommands } from "./window-commands";
import { WindowPartsContext, type WindowPart } from "./window-parts";

/** 应用里的搜索。编辑器没有，⌘F 归查找栏 */
export type AppSearch = {
  value: string;
  onValueChange: (value: string) => void;
  /** 写清能搜什么 */
  placeholder?: string;
};

export type AppWindowProps = Pick<
  WindowFrameProps,
  | "active"
  | "maximized"
  | "fullScreen"
  | "native"
  | "onClose"
  | "onMinimize"
  | "onMaximizedChange"
  | "onControlsMove"
  | "ref"
> & {
  /** 侧边栏里的几组。文件树、大纲、图层写在组的 content 里。空的 [] 就是没有侧边栏，例如单栏 */
  groups: readonly SidebarGroup[];
  /** 没有侧边栏时，标题栏里只写这一句，不放前进后退、搜索和铃铛，例如分屏 */
  title?: string;
  current?: string;
  onSelect?: (key: string) => void;
  /** 侧边栏一直收成图标栏，例如聊天。不传时窗口窄于 900 才收 */
  rail?: boolean;
  /** 内容自己又分成列表和详情：侧边栏窄于 920 就收，拖宽时也多给它们留一点 */
  threeColumns?: boolean;
  nav?: BackForwardProps;
  /** 顶上放前进后退。写 false 时换成收起侧栏的按钮，例如换文档靠标签的编辑器，⌘[ 和鼠标侧键照样能用 */
  history?: boolean;
  search?: AppSearch;
  account: { name: string; src?: string };
  /** 点头像展开什么，把 trigger 交给 DropdownMenu */
  accountMenu?: (trigger: ReactElement) => ReactNode;
  /** 有没看过的通知，铃铛上有红点 */
  unread?: boolean;
  /** 点铃铛展开什么，把 trigger 交给 Popover。铃铛在 macOS 的侧边栏底部，在 Windows 的标题栏右边 */
  bell?: (trigger: ReactElement) => ReactNode;
  /** 窗口能做的事，例如“偏好设置”。打开、关掉侧边栏和状态栏这里已经接好，页面自己的用 useCommands */
  actions?: Actions;
  onSettings: () => void;
  /** 右边再加的一张卡，例如 PropertyPanel。窗口窄于 968 时自己收起 */
  inspector?: ReactNode;
  /** 盖在整个窗口上面的，例如拖文件进来时 */
  children: ReactNode;
};

const isFlag = (value: unknown) => typeof value === "boolean";
const asIs = (trigger: ReactElement): ReactNode => trigger;

/**
 * 主窗口的外框：侧边栏、标题栏和菜单栏按平台放好，能开关的几块记到本机。
 * macOS 的圆钮、前进后退和搜索并在侧边栏顶上，没有侧边栏、关掉以后才有标题栏；Windows 一直有标题栏和菜单栏
 */
export function AppWindow({
  search,
  nav = {},
  history = true,
  account,
  accountMenu = asIs,
  unread = false,
  bell = asIs,
  actions,
  onSettings,
  inspector,
  groups,
  title,
  current,
  onSelect,
  rail = false,
  threeColumns = false,
  children,
  ...frame
}: AppWindowProps) {
  const platform = usePlatform();
  const mac = platform === "mac";
  const hasSidebar = groups.length > 0;
  const [sidebarWanted, setSidebarWanted] = useRemembered("sidebar", true, isFlag);
  const sidebarShown = hasSidebar && sidebarWanted;
  const [statusShown, setStatusShown] = useRemembered("status-bar", true, isFlag);
  const input = useRef<HTMLInputElement>(null);
  const [searching, setSearching] = useState(false);
  /** 收成图标栏时搜索框是藏着的，要先展开 */
  const shownInput = () => (input.current && isVisible(input.current) ? input.current : null);
  const find = () => {
    const field = shownInput();
    if (!field) return setSearching(true);
    field.focus();
    field.select();
  };
  /** 正在搜索时开关侧边栏：搜索框换了地方，光标跟过去接着写 */
  const typing = useRef(false);
  useLayoutEffect(() => {
    if (!typing.current) return;
    typing.current = false;
    const field = shownInput();
    if (!field) return setSearching(true);
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
  }, [sidebarShown]);

  // 只有真的开关了才换新的，里面的页面才不会跟着重画
  const sidebar = useMemo(
    () => ({
      shown: sidebarShown,
      toggle: () => {
        typing.current = mac && document.activeElement === input.current;
        setSidebarWanted(!sidebarShown);
      },
    }),
    [sidebarShown, mac],
  );
  const statusBar = useMemo(
    () => ({ shown: statusShown, toggle: () => setStatusShown(!statusShown) }),
    [statusShown],
  );

  const field = (on: "panel" | "page") =>
    search && (
      <SearchField
        ref={input}
        on={on}
        shortcut="mod+f"
        placeholder={search.placeholder ?? "搜索"}
        value={search.value}
        onValueChange={search.onValueChange}
      />
    );
  const backForward = <BackForward {...nav} />;
  /** 点的东西跟着没了，侧边栏变好以后焦点去它的哪里 */
  const landing = useRef<string>(undefined);
  const toggle = hasSidebar && (
    <IconButton
      icon={PanelLeft}
      label={sidebarShown ? "隐藏侧栏" : "显示侧栏"}
      shortcut="mod+b"
      dim
      onClick={() => {
        if (mac && !sidebarShown) landing.current = "[aria-current]";
        sidebar.toggle();
      }}
    />
  );
  const corner = history ? backForward : toggle;
  const icon = <BrandLogo type="mark" size={16} />;
  const onlyTitle = !hasSidebar && title !== undefined;
  const titleBar = onlyTitle ? (
    <TitleBar icon={icon} title={title} />
  ) : (
    (!mac || !sidebarShown) && (
      <TitleBar
        icon={icon}
        nav={corner}
        search={field("page")}
        end={
          <>
            {bell(<IconButton icon={Bell} label="通知" dim dot={unread} />)}
            {hasSidebar && !sidebarShown && (
              <IconButton
                icon={Settings}
                label="偏好设置"
                shortcut="mod+,"
                dim
                onClick={onSettings}
              />
            )}
            {mac && history && toggle}
          </>
        }
      />
    )
  );
  const menuBar = (
    <MenuBar
      menus={APP_MENUS.windows.map(({ label, groups: commands }) => ({
        label,
        content: <CommandItems inMenuBar groups={commands} />,
      }))}
    />
  );

  return (
    <CommandScope
      actions={{
        settings: onSettings,
        ...(hasSidebar && { sidebar: { checked: sidebarShown, run: sidebar.toggle } }),
        "status-bar": { checked: statusShown, run: statusBar.toggle },
        ...(search && { find }),
        ...actions,
      }}
    >
      <WindowFrame {...frame} titleBar={titleBar || undefined} menuBar={menuBar}>
        <Panes
          sidebar={sidebar}
          statusBar={statusBar}
          inspector={inspector}
          threeColumns={threeColumns}
          sidebarPane={(room) =>
            sidebarShown && (
              <SidebarPane
                {...room}
                rail={rail}
                collapseAt={threeColumns ? "threeColumns" : "sidebar"}
                searching={searching}
                onSearchingChange={setSearching}
                input={input}
                landing={landing}
                hasQuery={mac && !!search?.value}
                onSearch={mac && search ? find : undefined}
                groups={groups}
                current={current}
                onSelect={onSelect}
                nav={mac && corner}
                search={mac && field("panel")}
                account={accountMenu(<SidebarAccount {...account} />)}
                actions={
                  <>
                    {mac && bell(<SidebarAction icon={Bell} label="通知" dot={unread} />)}
                    <SidebarAction
                      icon={Settings}
                      label="偏好设置"
                      shortcut="mod+,"
                      onClick={onSettings}
                    />
                  </>
                }
              />
            )
          }
        >
          {children}
          {/* 不画，⌘[ 和鼠标侧键还要能用 */}
          {(onlyTitle || !history) && <div hidden>{backForward}</div>}
        </Panes>
      </WindowFrame>
    </CommandScope>
  );
}

/** 旁边的几块给侧边栏留了多少地方 */
type SidebarRoom = {
  /** 旁边的内容最少要留多宽 */
  rest: number;
  /** 开着检查器、窗口又不够宽时，先压到最窄 */
  squeezed: boolean;
  /** 现在多宽，告诉旁边的几栏 */
  onWidth: (width: number) => void;
};

type SidebarPaneProps = SidebarRoom &
  Pick<
    Parameters<typeof Sidebar>[0],
    "groups" | "current" | "onSelect" | "onSearch" | "nav" | "search" | "account" | "actions"
  > & {
    rail: boolean;
    /** 窗口窄于多少时收成图标栏，见 use-window-width.ts */
    collapseAt: "sidebar" | "threeColumns";
    searching: boolean;
    onSearchingChange: (searching: boolean) => void;
    input: RefObject<HTMLInputElement | null>;
    /** 出现、收起以后焦点去哪里，写选择器 */
    landing: RefObject<string | undefined>;
    hasQuery: boolean;
  };

/**
 * 窄窗口里收成图标栏。点了里面的搜索就先展开，光标还在搜索框里、写了字的一直展开，
 * 不然看不到搜的是什么。这样展开时用最窄的宽度，内容才放得下。
 * 只有文件树、图层的没有图标可画，不收，也是用最窄的宽度
 */
function SidebarPane({
  rest: contentRoom,
  squeezed,
  onWidth,
  rail,
  collapseAt,
  searching,
  onSearchingChange,
  input,
  landing,
  hasQuery,
  ...rest
}: SidebarPaneProps) {
  const mac = usePlatform() === "mac";
  const narrow = useNarrow(collapseAt);
  const small = rail || narrow;
  const hasIcons = rest.groups.some(({ items }) => items);
  const collapsed = small && hasIcons && !searching && !hasQuery;
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!landing.current) return;
    box.current?.querySelector<HTMLElement>(landing.current)?.focus();
    landing.current = undefined;
  }, [landing, collapsed]);

  useEffect(() => {
    if (!searching) return;
    input.current?.focus();
    const leave = () => {
      // 在里面展开了账号菜单、通知：它们画在侧边栏外面，这时收起，打开它们的按钮就挪走了
      if (!box.current?.querySelector("[data-popup-open]")) onSearchingChange(false);
    };
    // 点了、用键盘走到了侧边栏外面，就是搜完了。鼠标要等松开再收：
    // 按着的时候收，里面的内容会挪开，松手时按的已经是别的东西
    const isOutside = ({ target }: Event) =>
      target instanceof Node && !box.current?.contains(target);
    let pressed: "inside" | "outside" | undefined;
    const onDown = (event: Event) => {
      pressed = isOutside(event) ? "outside" : "inside";
    };
    const onUp = () => {
      const left = pressed === "outside";
      pressed = undefined;
      // 松开以后马上还有一下点击，等它过去
      if (left) setTimeout(leave);
    };
    const onFocusIn = (event: Event) => {
      if (!pressed && isOutside(event)) leave();
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    window.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("focusin", onFocusIn);
    };
  }, [searching, input, onSearchingChange]);

  return (
    <div
      ref={box}
      className="contents"
      onFocus={({ target }) => {
        // 光标在里面时把字删光，也不能收起来
        if (target === input.current) onSearchingChange(true);
      }}
      onKeyDown={(event) => {
        // 里面的搜索框已经空了，再按 Esc 才会传到这里
        if (event.key !== "Escape" || !searching || isComposing(event)) return;
        // 焦点回不到来的地方时，去换上来的搜索图标
        if (small && document.activeElement === document.body)
          landing.current = "[data-search] button";
        onSearchingChange(false);
      }}
    >
      <ResizablePane
        name="sidebar"
        label="侧边栏宽度"
        widths={SIDEBAR}
        rest={contentRoom}
        fixed={collapsed}
        squeezed={squeezed || small}
      >
        {({ id, width }) => (
          <>
            <Sidebar id={id} width={width} collapsed={collapsed} {...rest} />
            <Report width={collapsed ? (mac ? 80 : 72) : width} onWidth={onWidth} />
          </>
        )}
      </ResizablePane>
    </div>
  );
}

/** 把侧边栏现在的宽度说出去，没有了就是 0 */
function Report({ width, onWidth }: { width: number; onWidth: (width: number) => void }) {
  useLayoutEffect(() => onWidth(width), [width, onWidth]);
  useLayoutEffect(() => () => onWidth(0), [onWidth]);
  return null;
}

/** 窗口框里面的几块。窗口多宽要在框里面才量得到，所以单独一层 */
function Panes({
  sidebar,
  statusBar,
  inspector: panel,
  threeColumns,
  sidebarPane,
  children,
}: {
  sidebar: WindowPart;
  statusBar: WindowPart;
  inspector?: ReactNode;
  threeColumns: boolean;
  sidebarPane: (room: SidebarRoom) => ReactNode;
  children: ReactNode;
}) {
  const inspector = useInspector();
  const inspecting = !!panel && inspector.shown;
  const squeezed = useNarrow("panes") && inspecting;
  const [sidebarWidth] = useState(() => createStore(0));
  // 旁边有几栏，就按它们最窄的宽度给它们留着
  const rest = threeColumns
    ? DETAIL + GAP + LIST[0]
    : CONTENT + (inspecting ? GAP + INSPECTOR[0] : 0);
  useCommands(panel ? { inspector: { checked: inspector.shown, run: inspector.toggle } } : {});
  const parts = useMemo(() => ({ sidebar, statusBar, inspector }), [sidebar, statusBar, inspector]);
  return (
    <WindowPartsContext value={parts}>
      <WindowCommands />
      {sidebarPane({ rest, squeezed, onWidth: sidebarWidth.set })}
      <SidebarWidthContext value={sidebarWidth}>
        {children}
        {panel && (
          <InspectorPane shown={inspector.shown} squeezed={squeezed}>
            {panel}
          </InspectorPane>
        )}
      </SidebarWidthContext>
    </WindowPartsContext>
  );
}

/** 窗口变窄时先收检查器。窄的时候自己打开过，就留着；再变宽又回到原来记着的 */
function useInspector(): WindowPart {
  const narrow = useNarrow("inspector");
  const [wanted, setWanted] = useRemembered("inspector", true, isFlag);
  const [forced, setForced] = useState(false);
  const [before, setBefore] = useState(narrow);
  if (before !== narrow) {
    setBefore(narrow);
    setForced(false);
  }
  const shown = narrow ? forced : wanted;
  return useMemo(
    () => ({ shown, toggle: () => (narrow ? setForced(!shown) : setWanted(!shown)) }),
    [shown, narrow],
  );
}
