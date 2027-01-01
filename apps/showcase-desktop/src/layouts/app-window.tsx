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
import { isComposing } from "@ui/base-web/composing";
import { rememberPlace } from "@ui/base-web/focus-return";
import { Badge } from "@ui/desktop/badge";
import { IconButton } from "@ui/desktop/icon-button";
import { isVisible } from "@ui/desktop/lib";
import { MenuBar } from "@ui/desktop/menu-bar";
import { usePlatform } from "@ui/desktop/platform";
import { SearchField } from "@ui/desktop/search-field";
import { SidebarAction } from "@ui/desktop/sidebar";
import { BackForward, type BackForwardProps, TitleBar } from "@ui/desktop/title-bar";
import { WindowFrame, type WindowFrameProps } from "@ui/desktop/window-frame";
import {
  AppSidebar,
  type AppSidebarProps,
  SidebarAccount,
  type SidebarSection,
} from "../components/app-sidebar";
import { BrandLogo } from "../components/brand-logo";
import {
  type Actions,
  APP_MENUS,
  CommandItems,
  CommandScope,
  useCommands,
  useShortcutOf,
} from "./commands";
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
  /**
   * 侧边栏里的几组。文件树、图层写在组的 content 里。空的 [] 就是没有侧边栏，例如单栏。
   * 每一组都只有 content 的收成图标栏就看不懂了，窗口窄时直接关掉，点“显示侧栏”换回来
   */
  groups: readonly SidebarSection[];
  /**
   * 文档窗口的标题，例如编辑器。换文档靠标签，所以顶上不放前进后退和搜索，放收起侧栏的按钮，
   * ⌘[ 和鼠标侧键照样能用；侧边栏里是大纲、图层，窗口窄时也是直接关掉
   */
  title?: string;
  /** 文档窗口里左右放着两份：侧边栏窄于 1208 就关 */
  split?: boolean;
  current?: string;
  onSelect?: (key: string) => void;
  /** 侧边栏一直收成图标栏，例如聊天。不传时窗口窄于 900 才收 */
  rail?: boolean;
  /** 内容自己又分成列表和详情：侧边栏窄于 920 就收，拖宽时也多给它们留一点 */
  threeColumns?: boolean;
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
  /** 应用自己的横幅，例如新版本已准备好。由 ContentColumn 放在标题行和内容中间 */
  notice?: ReactNode;
  /** 盖在整个窗口上面的，例如拖文件进来时 */
  children: ReactNode;
};

const isFlag = (value: unknown) => typeof value === "boolean";
const asIs = (trigger: ReactElement): ReactNode => trigger;
/** 通知面板开着时，铃铛是选中的样子。打开菜单的按钮只是按下的样子 */
const openBell =
  "data-popup-open:bg-ui-brand-muted data-popup-open:text-ui-brand-text data-popup-open:after:hidden";
/** 侧边栏里能用 Tab 停上去的那一项，放的是文件树时就是树的那一行 */
const TAB_STOP = 'nav [tabindex="0"]';

/**
 * 主窗口的外框：侧边栏、标题栏和菜单栏按平台放好，能开关的几块记到本机。
 * macOS 的圆钮、前进后退和搜索并在侧边栏顶上，没有侧边栏、关掉以后才有标题栏；Windows 一直有标题栏和菜单栏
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
  notice,
  groups,
  title,
  split = false,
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
  const named = title !== undefined;
  const foldable = !named && groups.some(({ items }) => items);
  const limit = split ? "split" : threeColumns ? "threeColumns" : "sidebar";
  const part = usePart("sidebar", useNarrow(limit) && !foldable);
  const sidebarShown = hasSidebar && part.shown;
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
  /** 光标在搜索框里。侧边栏开了、关了，搜索框会换地方，光标跟过去接着写 */
  const typing = useRef(false);
  /** 去搜索之前在哪里。换了地方的搜索框自己不知道，按 Esc 时替它回去 */
  const place = useRef<() => boolean>(undefined);
  useLayoutEffect(() => {
    if (!mac || !typing.current) return;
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
      toggle: part.toggle,
    }),
    [sidebarShown, part],
  );
  const statusBar = useMemo(
    () => ({ shown: statusShown, toggle: () => setStatusShown(!statusShown) }),
    [statusShown],
  );

  const field = search && (
    <SearchField
      ref={input}
      shortcut="mod+f"
      placeholder="搜索"
      // macOS 有侧边栏时在侧边栏里，铺满
      className={mac ? (sidebarShown ? undefined : "w-70") : "w-60 @max-[750px]/window:w-50"}
      value={search.value}
      onValueChange={search.onValueChange}
      onFocus={({ relatedTarget }) => {
        typing.current = true;
        if (relatedTarget instanceof HTMLElement) place.current = rememberPlace(relatedTarget);
      }}
      onBlur={() => {
        typing.current = false;
        // 切到别的应用不算离开
        if (document.hasFocus()) place.current = undefined;
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !isComposing(event) && !event.currentTarget.value)
          place.current?.();
      }}
    />
  );
  const backForward = <BackForward {...nav} />;
  const shortcutOf = useShortcutOf();
  /** 点的东西跟着没了，侧边栏变好以后焦点去它的哪里 */
  const landing = useRef<"item" | "search">(undefined);
  const toggle = hasSidebar && (
    <IconButton
      icon={PanelLeft}
      label={sidebarShown ? "隐藏侧栏" : "显示侧栏"}
      shortcut={shortcutOf("sidebar")}
      // 用鼠标点时不拿走焦点，正在写的字接着写
      onMouseDown={(event) => event.preventDefault()}
      onClick={({ currentTarget }) => {
        if (mac && !sidebarShown && document.activeElement === currentTarget)
          landing.current = "item";
        sidebar.toggle();
      }}
    />
  );
  // macOS 的标题栏里不放应用图标
  const icon = !mac && <BrandLogo type="mark" size={16} />;
  const titleBar =
    mac && sidebarShown ? undefined : named ? (
      <TitleBar
        leading={icon}
        title={title}
        trailing={
          <>
            {!mac &&
              bell(
                <IconButton
                  icon={Bell}
                  label="通知"
                  badge={unread && <Badge />}
                  className={openBell}
                />,
              )}
            {toggle}
          </>
        }
      />
    ) : (
      <TitleBar
        size="lg"
        leading={
          <>
            {icon}
            {backForward}
          </>
        }
        trailing={
          <>
            {bell(
              <IconButton
                icon={Bell}
                label="通知"
                badge={unread && <Badge />}
                className={openBell}
              />,
            )}
            {hasSidebar && !sidebarShown && (
              <IconButton icon={Settings} label="偏好设置" shortcut="mod+," onClick={onSettings} />
            )}
            {!sidebarShown && toggle}
          </>
        }
      >
        {field}
      </TitleBar>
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
      <WindowFrame {...frame} titleBar={titleBar} menuBar={menuBar}>
        <Panes
          sidebar={sidebar}
          statusBar={statusBar}
          inspector={inspector}
          notice={notice}
          threeColumns={threeColumns}
          split={split}
          sidebarPane={(room) =>
            sidebarShown && (
              <SidebarPane
                {...room}
                rail={rail}
                foldable={foldable}
                limit={limit}
                searching={searching}
                onSearchingChange={setSearching}
                input={input}
                landing={landing}
                hasQuery={mac && !!search?.value}
                onSearch={mac && search ? find : undefined}
                groups={groups}
                current={current}
                onSelect={onSelect}
                titleBar={mac && (named ? toggle : backForward)}
                search={mac && field}
                account={accountMenu(<SidebarAccount {...account} />)}
                actions={
                  <>
                    {mac &&
                      bell(
                        <SidebarAction
                          icon={Bell}
                          label="通知"
                          badge={unread && <Badge />}
                          className={openBell}
                        />,
                      )}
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
          {named && <div hidden>{backForward}</div>}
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
    AppSidebarProps,
    "groups" | "current" | "onSelect" | "onSearch" | "titleBar" | "search" | "account" | "actions"
  > & {
    rail: boolean;
    /** 窄的时候能不能收成图标栏。不能的 AppWindow 会关掉，自己又打开时用最窄的宽度 */
    foldable: boolean;
    /** 窗口窄于多少算窄，见 use-window-width.ts */
    limit: "sidebar" | "threeColumns" | "split";
    searching: boolean;
    onSearchingChange: (searching: boolean) => void;
    input: RefObject<HTMLInputElement | null>;
    /** 出现、收起以后焦点去哪里：现在的一项，或者搜索图标 */
    landing: RefObject<"item" | "search" | undefined>;
    hasQuery: boolean;
  };

/**
 * 窄窗口里收成图标栏。点了里面的搜索就先展开，光标还在搜索框里、写了字的一直展开，
 * 不然看不到搜的是什么。这样展开时用最窄的宽度，内容才放得下
 */
function SidebarPane({
  rest: contentRoom,
  squeezed,
  onWidth,
  rail,
  foldable,
  limit,
  searching,
  onSearchingChange,
  input,
  landing,
  hasQuery,
  ...rest
}: SidebarPaneProps) {
  const mac = usePlatform() === "mac";
  const narrow = useNarrow(limit);
  const small = rail || narrow;
  const collapsed = small && foldable && !searching && !hasQuery;
  const box = useRef<HTMLDivElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!landing.current) return;
    const place =
      landing.current === "search"
        ? searchButton.current
        : box.current?.querySelector<HTMLElement>(TAB_STOP);
    place?.focus();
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
        if (small && document.activeElement === document.body) landing.current = "search";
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
            <AppSidebar
              id={id}
              width={width}
              collapsed={collapsed}
              searchButton={searchButton}
              {...rest}
            />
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
  notice,
  threeColumns,
  split,
  sidebarPane,
  children,
}: {
  sidebar: WindowPart;
  statusBar: WindowPart;
  inspector?: ReactNode;
  notice?: ReactNode;
  threeColumns: boolean;
  split: boolean;
  sidebarPane: (room: SidebarRoom) => ReactNode;
  children: ReactNode;
}) {
  const inspector = usePart("inspector", useNarrow("inspector"));
  const inspecting = !!panel && inspector.shown;
  const squeezed = useNarrow("panes") && inspecting;
  const [sidebarWidth] = useState(() => createStore(0));
  // 旁边有几栏，就按它们最窄的宽度给它们留着
  const rest = threeColumns
    ? DETAIL + GAP + LIST[0]
    : split
      ? CONTENT + GAP + CONTENT
      : CONTENT + (inspecting ? GAP + INSPECTOR[0] : 0);
  useCommands(panel ? { inspector: { checked: inspector.shown, run: inspector.toggle } } : {});
  const parts = useMemo(
    () => ({ sidebar, statusBar, inspector, notice }),
    [sidebar, statusBar, inspector, notice],
  );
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

/** 能开关的一块，记到本机。窗口窄到放不下时先关上；窄的时候自己打开过，就留着；再变宽又回到原来记着的 */
function usePart(name: "sidebar" | "inspector", narrow: boolean): WindowPart {
  const [wanted, setWanted] = useRemembered(name, true, isFlag);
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
