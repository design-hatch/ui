import { Bell, PanelLeft, Settings } from "lucide-react";
import {
  type ReactElement,
  type ReactNode,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { IconButton } from "@/components/ui/icon-button";
import { MenuBar } from "@/components/ui/menu-bar";
import { usePlatform } from "@/components/ui/platform";
import { SearchField } from "@/components/ui/search-field";
import { Sidebar, SidebarAccount, SidebarAction, type SidebarGroup } from "@/components/ui/sidebar";
import { BackForward, type BackForwardProps, TitleBar } from "@/components/ui/title-bar";
import { WindowFrame, type WindowFrameProps } from "@/components/ui/window-frame";
import { type Actions, APP_MENUS, CommandItems, CommandScope, useCommands } from "./commands";
import { InspectorPane } from "./inspector-pane";
import { ResizablePane, SIDEBAR } from "./split-columns";
import { useRemembered } from "./use-remembered";
import { useNarrow } from "./use-window-width";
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
  "active" | "maximized" | "fullScreen" | "onClose" | "onMinimize" | "onMaximizedChange"
> & {
  /** 侧边栏里的几组。文件树、大纲、图层写在组的 content 里 */
  groups: readonly SidebarGroup[];
  current?: string;
  onSelect?: (key: string) => void;
  /** 侧边栏一直收成图标栏，例如聊天。不传时窗口窄于 900 才收 */
  rail?: boolean;
  nav?: BackForwardProps;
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
 * macOS 的圆钮、前进后退和搜索并在侧边栏顶上，侧边栏关掉以后才有标题栏；Windows 一直有标题栏和菜单栏
 */
export function AppWindow({
  search,
  nav = {},
  account,
  accountMenu = asIs,
  unread = false,
  bell = asIs,
  actions,
  onSettings,
  inspector,
  groups,
  current,
  onSelect,
  rail = false,
  children,
  ...frame
}: AppWindowProps) {
  const platform = usePlatform();
  const mac = platform === "mac";
  const [sidebarShown, setSidebarShown] = useRemembered("sidebar", true, isFlag);
  const [statusShown, setStatusShown] = useRemembered("status-bar", true, isFlag);
  /** 搜索框和图标栏里的搜索图标只会有一个 */
  const input = useRef<HTMLInputElement>(null);
  const [searching, setSearching] = useState(false);
  const find = () => {
    if (!input.current) return setSearching(true);
    input.current.focus();
    input.current.select();
  };

  // 只有真的开关了才换新的，里面的页面才不会跟着重画
  const sidebar = useMemo(
    () => ({ shown: sidebarShown, toggle: () => setSidebarShown(!sidebarShown) }),
    [sidebarShown],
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
  const history = <BackForward {...nav} />;
  /** 点了标题栏上的“显示侧栏”：那个按钮跟着没了，焦点去侧边栏 */
  const landing = useRef(false);
  const titleBar = (!mac || !sidebarShown) && (
    <TitleBar
      icon={<BrandLogo type="mark" size={16} />}
      nav={history}
      search={field("page")}
      end={
        <>
          {bell(<IconButton icon={Bell} label="通知" dim dot={unread} />)}
          {!sidebarShown && (
            <IconButton
              icon={Settings}
              label="偏好设置"
              shortcut="mod+,"
              dim
              onClick={onSettings}
            />
          )}
          {mac && (
            <IconButton
              icon={PanelLeft}
              label="显示侧栏"
              shortcut="mod+b"
              dim
              onClick={() => {
                landing.current = true;
                sidebar.toggle();
              }}
            />
          )}
        </>
      }
    />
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
        sidebar: { checked: sidebarShown, run: sidebar.toggle },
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
          sidebarPane={(squeezed) =>
            sidebarShown && (
              <SidebarPane
                rail={rail}
                squeezed={squeezed}
                searching={searching}
                onSearchingChange={setSearching}
                input={input}
                landing={landing}
                hasQuery={!!search?.value}
                onSearch={mac && search ? find : undefined}
                groups={groups}
                current={current}
                onSelect={onSelect}
                nav={mac && history}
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
        </Panes>
      </WindowFrame>
    </CommandScope>
  );
}

type SidebarPaneProps = Pick<
  Parameters<typeof Sidebar>[0],
  "groups" | "current" | "onSelect" | "onSearch" | "nav" | "search" | "account" | "actions"
> & {
  rail: boolean;
  squeezed: boolean;
  searching: boolean;
  onSearchingChange: (searching: boolean) => void;
  input: RefObject<HTMLInputElement | null>;
  /** 刚出现时要不要接住焦点 */
  landing: RefObject<boolean>;
  hasQuery: boolean;
};

/** 窄窗口里收成图标栏。点了里面的搜索就先展开，写了字的一直展开，不然看不到搜的是什么 */
function SidebarPane({
  rail,
  squeezed,
  searching,
  onSearchingChange,
  input,
  landing,
  hasQuery,
  ...rest
}: SidebarPaneProps) {
  const narrow = useNarrow("sidebar");
  const collapsed = (rail || narrow) && !searching && !hasQuery;
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!landing.current) return;
    landing.current = false;
    box.current?.querySelector<HTMLElement>("[aria-current]")?.focus();
  }, [landing]);

  useEffect(() => {
    if (!searching) return;
    input.current?.focus();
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
      if (left) setTimeout(() => onSearchingChange(false));
    };
    const onFocusIn = (event: Event) => {
      if (!pressed && isOutside(event)) onSearchingChange(false);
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
      onKeyDown={(event) => {
        // 里面的搜索框已经空了，再按 Esc 才会传到这里
        if (event.key === "Escape" && searching) onSearchingChange(false);
      }}
    >
      <ResizablePane
        name="sidebar"
        label="侧边栏宽度"
        widths={SIDEBAR}
        fixed={collapsed}
        squeezed={squeezed}
      >
        {({ id, width }) => <Sidebar id={id} width={width} collapsed={collapsed} {...rest} />}
      </ResizablePane>
    </div>
  );
}

/** 窗口框里面的几块。窗口多宽要在框里面才量得到，所以单独一层 */
function Panes({
  sidebar,
  statusBar,
  inspector: panel,
  sidebarPane,
  children,
}: {
  sidebar: WindowPart;
  statusBar: WindowPart;
  inspector?: ReactNode;
  /** 开着检查器、窗口又不够宽时，侧边栏先压到最窄 */
  sidebarPane: (squeezed: boolean) => ReactNode;
  children: ReactNode;
}) {
  const inspector = useInspector();
  const squeezed = useNarrow("panes") && !!panel && inspector.shown;
  useCommands(panel ? { inspector: { checked: inspector.shown, run: inspector.toggle } } : {});
  const parts = useMemo(() => ({ sidebar, statusBar, inspector }), [sidebar, statusBar, inspector]);
  return (
    <WindowPartsContext value={parts}>
      {sidebarPane(squeezed)}
      {children}
      {panel && (
        <InspectorPane shown={inspector.shown} squeezed={squeezed}>
          {panel}
        </InspectorPane>
      )}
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
