"use client";

import { useFocusKeep, useFocusReturn } from "@ui/base-web/focus-return";
import { Search } from "lucide-react";
import {
  Children,
  createContext,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { IconButton, type IconButtonProps } from "../basic/icon-button.tsx";
import {
  cx,
  dragArea,
  focusInner,
  focusOuter,
  type IconComponent,
  isVisible,
  layer,
  layerHover,
  mergeClasses,
  noDrag,
  currentSelected,
} from "../common/lib.ts";
import { currentSelectedIcon } from "../parts/selected.ts";
import { NavLink } from "../common/nav-link.tsx";
import { useDragRegion, usePlatform } from "../common/platform.tsx";
import { Tooltip } from "../feedback/tooltip.tsx";
import { BadgeSlot } from "../parts/badge-slot.ts";
import { FoldedSearch } from "../parts/folded-search.ts";
import { sizeMotion } from "../parts/transitions.ts";
import { useKeepInView } from "../parts/use-keep-in-view.ts";
import { useWindowState } from "../parts/window-state.ts";
import { useMergedTitleBar } from "../parts/merged-title-bar.ts";
import { ScrollArea } from "../window/scroll-bar.tsx";
import { WindowControls } from "../window/window-controls.tsx";

export type SidebarClassNames = {
  header?: string;
  /** 滚动的那一块：几组之间的间隔、左右的留白 */
  content?: string;
  /** 每一项 */
  item?: string;
  footer?: string;
};

export type SidebarProps = {
  /** 读屏念的名称 */
  label?: string;
  /** macOS 圆钮那一行的右边，例如 BackForward，或者收起侧边栏的按钮。收成图标栏时藏起来，快捷键照样能用 */
  titleBar?: ReactNode;
  /** 最上面，不跟着滚动，例如 SidebarSearch */
  header?: ReactNode;
  /** 固定在上面的一组，例如主导航。窗口矮到放不下时才缩短，自己滚 */
  pinned?: ReactNode;
  /** 几个 SidebarGroup，一起滚动 */
  children?: ReactNode;
  /** 最下面的一行，例如账号和 SidebarAction。收成图标栏时从上往下排，要换先后用 useSidebarCollapsed */
  footer?: ReactNode;
  /** 收成图标栏。要不要收由外面决定，这里不看窗口宽度 */
  collapsed?: boolean;
  /** 展开时的宽度。写成 "var(--sidebar)" 时，拖动只改变量，不用重画 */
  width?: number | string;
  /** 给 Splitter 的 controls 用 */
  id?: string;
  className?: string;
  classNames?: SidebarClassNames;
};

type Inside = {
  collapsed: boolean;
  /** Tab 停在哪一项 */
  stop?: string;
  /** 焦点到了这一项 */
  onEnter: (id: string) => void;
  /** 多了、少了一项，或者换了位置 */
  sync: () => void;
  itemClass?: string;
};

const InsideContext = createContext<Inside>({
  collapsed: false,
  onEnter: () => {},
  sync: () => {},
});

/** 是不是收成了图标栏。放在 footer、header 里的自己的部件用它换样子、换先后 */
export const useSidebarCollapsed = () => use(InsideContext).collapsed;

/** 收起、展开的那一下，里面的尺寸和文字跟着一起变。平时不加，拖动宽度才跟手 */
const morph =
  "in-data-smooth:transition-[width,height,min-height,margin,padding,gap,opacity,border-radius] in-data-smooth:duration-ui-normal in-data-smooth:ease-ui-standard motion-reduce:transition-none";

/**
 * 侧边栏 Sidebar：左侧一张白卡，能收成图标栏。macOS 的窗口没有标题栏时，圆钮并在它顶上。
 * 选中的位置是实心品牌色；方向键在各项之间走，Tab 只停一次
 */
export function Sidebar({
  label = "侧边栏",
  titleBar,
  header,
  pinned,
  children,
  footer,
  collapsed = false,
  width = 208,
  id,
  className,
  classNames = {},
}: SidebarProps) {
  const mac = usePlatform() === "mac";
  const merged = useMergedTitleBar();
  const dragRegion = useDragRegion();
  const { fullScreen } = useWindowState();
  const nav = useRef<HTMLElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [smooth, settle] = useSmoothToggle(collapsed, width);
  const [root, focusProps] = useFocusInside(collapsed);
  const { current, ...stops } = useStops(nav);
  useKeepInView(head, "[aria-current]", current);
  useKeepInView(body, "[aria-current]", current);

  const lights = merged && !fullScreen;
  const windowRow = lights || (!!titleBar && !collapsed);
  const inset = collapsed ? (mac ? "px-5" : "px-4") : "px-2";
  /** 各项和上面的搜索、窗口按钮隔开多少 */
  const above = !collapsed && (windowRow || header) ? "pt-4" : "pt-2";

  return (
    <InsideContext value={{ collapsed, ...stops, itemClass: classNames.item }}>
      <div
        ref={root}
        id={id}
        {...focusProps}
        data-smooth={smooth ? "" : undefined}
        onTransitionEnd={({ target, currentTarget, propertyName }) =>
          target === currentTarget && propertyName === "width" && settle()
        }
        style={collapsed ? undefined : { width }}
        className={mergeClasses(
          "flex shrink-0 flex-col overflow-clip rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm forced-colors:outline",
          collapsed && (mac ? "w-20" : "w-18"),
          smooth && sizeMotion,
          className,
        )}
      >
        {(lights || titleBar) && (
          <div
            data-title-bar=""
            hidden={!windowRow}
            {...(merged && dragRegion)}
            className={cx(
              "flex min-h-10 shrink-0 items-center justify-between pr-2",
              morph,
              collapsed ? "pl-2.5" : "pl-5",
              merged && dragArea,
            )}
          >
            {lights && <WindowControls />}
            {/* 只藏起来，不拿掉：里面的前进后退还要接快捷键 */}
            {titleBar && (
              <div hidden={collapsed} className={cx("flex", noDrag)}>
                {titleBar}
              </div>
            )}
          </div>
        )}
        {header && (
          <div
            className={mergeClasses(
              // 里面的都藏起来时，这一块也不占地方
              "flex shrink-0 flex-col gap-2 pt-2 [&:not(:has(>:not([hidden])))]:hidden",
              inset,
              classNames.header,
            )}
          >
            {header}
          </div>
        )}
        <nav
          ref={nav}
          aria-label={label}
          onKeyDown={moveFocus}
          className="flex min-h-0 flex-1 flex-col"
        >
          {pinned && (
            // 平时整个露出来，窗口矮到放不下时才缩短，自己滚
            <ScrollArea viewportRef={head} focusable={false} className="min-h-0">
              <div className={cx(morph, inset, above, collapsed ? "pb-1" : "pb-2")}>{pinned}</div>
            </ScrollArea>
          )}
          <ScrollArea
            viewportRef={body}
            focusable={false}
            className={cx("flex-1", Children.toArray(children).length > 0 && "min-h-12")}
          >
            <div
              className={mergeClasses(
                "flex flex-col",
                morph,
                inset,
                // 图标栏里组和组之间是 8，展开时是 16，两个滚动区各占一半，焦点描边才不会被裁掉
                pinned ? (collapsed ? "pt-1" : "pt-2") : above,
                collapsed ? "gap-2 pb-1" : "gap-4 pb-2",
                classNames.content,
              )}
            >
              {children}
            </div>
          </ScrollArea>
        </nav>
        {footer && (
          <div
            className={mergeClasses(
              "flex shrink-0 items-center pt-2 pb-2",
              inset,
              collapsed ? "flex-col gap-1" : "gap-2",
              classNames.footer,
            )}
          >
            {footer}
          </div>
        )}
      </div>
    </InsideContext>
  );
}

/** ↑↓ 走一项，Home、End 到两头。只管自己的各项，里面放的树有自己的按键 */
function moveFocus(event: KeyboardEvent<HTMLElement>) {
  const { currentTarget, target, key } = event;
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const items = [...currentTarget.querySelectorAll<HTMLElement>("[data-item]")];
  const at = items.findIndex((item) => item === target);
  if (at < 0) return;
  const to = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: items.length - 1 }[key];
  if (to === undefined) return;
  event.preventDefault();
  items[to]?.focus();
}

/**
 * Tab 停在上次那一项；换了位置以后停在新的当前项，都没有就是第一项。
 * 有哪几项、谁在前面，看页面上画出来的，子组件怎么拼都行
 */
function useStops(box: RefObject<HTMLElement | null>) {
  const [current, setCurrent] = useState<string>();
  const [stop, setStop] = useState<string>();
  const last = useRef<{ id: string; current: string | undefined }>(undefined);
  const sync = () => {
    const items = [...(box.current?.querySelectorAll<HTMLElement>("[data-item]") ?? [])];
    const ids = items.map(({ dataset }) => dataset["item"]);
    const now = items.find((item) => item.hasAttribute("aria-current"))?.dataset["item"];
    const kept = last.current?.current === now ? last.current?.id : undefined;
    setCurrent(now);
    setStop([kept, now].find((id) => id !== undefined && ids.includes(id)) ?? ids[0]);
  };
  // 第一次画出来时，里面各项的 effect 比外层的 ref 早，那时还找不到它们，这里再看一次
  useLayoutEffect(sync, []);
  const onEnter = (id: string) => {
    last.current = { id, current };
    setStop(id);
  };
  return { current, stop, sync, onEnter };
}

export type SidebarGroupProps = {
  /** 组标题。不写时读屏念不出这是哪一组，只有主导航这样 */
  title?: ReactNode;
  /** 组标题右边的按钮，用 size="sm" 的 IconButton，例如“新建项目” */
  actions?: ReactNode;
  /** 几个 SidebarItem，也可以是自己的内容，例如文件树、图层。自己的内容在收成图标栏时藏起来，不卸载 */
  children: ReactNode;
};

/** 收成图标栏时只留各项：一项都没有的组、组里不是项的内容都藏起来。包着一层右键菜单的也算项 */
const onlyItems =
  "[&:not(:has([data-item],[data-item-off]))]:hidden [&>:not([data-group-title],[data-item],[data-item-off],:has([data-item],[data-item-off]))]:hidden";

/** 侧边栏里的一组 */
export function SidebarGroup({ title, actions, children }: SidebarGroupProps) {
  const collapsed = useSidebarCollapsed();
  const id = useId();
  return (
    <div
      role="group"
      aria-labelledby={title ? id : undefined}
      className={cx("flex flex-col", morph, collapsed ? cx("gap-1", onlyItems) : "gap-0.5")}
    >
      {title && (
        <div
          data-group-title=""
          className={cx(
            "flex shrink-0 items-center gap-1 pr-1 pl-3 text-ui-xs font-ui-medium text-ui-text-tertiary",
            morph,
            // 收起后高 0，再往回收掉它占的那份间隔
            collapsed ? "invisible -mb-1 h-0 opacity-0" : "h-7",
          )}
        >
          <span id={id} className="min-w-0 flex-1 truncate">
            {title}
          </span>
          {actions}
        </div>
      )}
      {children}
    </div>
  );
}

export type SidebarItemProps = {
  icon: IconComponent;
  /** 名称。收成图标栏时写进文字提示 */
  children: ReactNode;
  /** 现在就在这里 */
  selected?: boolean;
  disabled?: boolean;
  /** 有自己的地址就传，是链接；没有的是按钮 */
  href?: string;
  /** 按着 ⌘、Ctrl、Shift 点链接是在别处打开，不叫它 */
  onClick?: () => void;
  /** 右边的 Badge。收成图标栏时，红色的变成图标上的圆点，灰色的不画 */
  badge?: ReactNode;
  /** 行尾的一个操作，用 size="sm" 的 IconButton。鼠标移上去、键盘停到这一项时出现，右边一直给它留着位置 */
  actions?: ReactNode;
  className?: string;
};

/** 侧边栏里的一项 */
export function SidebarItem({
  icon: Icon,
  children,
  selected = false,
  disabled = false,
  href,
  onClick,
  badge,
  actions,
  className,
}: SidebarItemProps) {
  const { collapsed, stop, onEnter, sync, itemClass } = use(InsideContext);
  const id = useId();
  useLayoutEffect(() => {
    sync();
    // 这一项拿掉时，等它真的从页面上没了再看
    return () => queueMicrotask(sync);
  }, [selected, disabled]);

  const look = {
    className: mergeClasses(
      "flex w-full shrink-0 cursor-default items-center gap-2 text-left text-ui-sm select-none",
      morph,
      collapsed ? "min-h-10 rounded-ui-lg px-2.5" : "min-h-9 rounded-ui-md px-3",
      actions !== undefined && !collapsed && "pr-9",
      layer,
      // 图标栏里和图标按钮一样描在外面；展开时描在里面，实心底上换成离边 2 的一圈白线
      collapsed
        ? focusOuter
        : selected
          ? "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ui-brand-on-solid"
          : focusInner,
      disabled
        ? "font-ui-medium text-ui-text-disabled forced-colors:text-[GrayText]"
        : selected
          ? cx(
              currentSelected,
              "font-ui-semibold",
              "forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1",
            )
          : cx(layerHover, "font-ui-medium text-ui-text-primary"),
      itemClass,
      className,
    ),
    children: (
      <>
        <Icon
          className={cx(
            "shrink-0",
            morph,
            collapsed ? "size-5" : "size-4",
            selected ? currentSelectedIcon : !disabled && "text-ui-text-secondary",
          )}
        />
        <span className={cx("min-w-0 flex-1 truncate", morph, collapsed && "text-clip opacity-0")}>
          {children}
        </span>
        {badge && (
          <BadgeSlot value={collapsed ? "folded" : selected ? "solid" : null}>
            {collapsed ? <span className="absolute top-2 right-2 flex">{badge}</span> : badge}
          </BadgeSlot>
        )}
      </>
    ),
  };
  const own = {
    ...look,
    onFocus: () => onEnter(id),
    onClick: ({ metaKey, ctrlKey, shiftKey }: MouseEvent) => {
      if (href === undefined || !(metaKey || ctrlKey || shiftKey)) onClick?.();
    },
    "data-item": id,
    // 应用放进来的东西可以看着它换样子
    "data-picked": selected ? "" : undefined,
    tabIndex: stop === id ? 0 : -1,
  };
  const target = (
    <Tooltip label={children} placement="right" disabled={!collapsed}>
      {disabled ? (
        <span
          role={href === undefined ? "button" : "link"}
          aria-disabled
          data-item-off=""
          {...look}
        />
      ) : href !== undefined ? (
        <NavLink href={href} aria-current={selected ? "page" : undefined} {...own} />
      ) : (
        <button type="button" aria-current={selected || undefined} {...own} />
      )}
    </Tooltip>
  );
  if (actions === undefined || disabled) return target;
  return (
    // 一直包着这一层，收起、展开时才不会换掉里面的按钮
    <div className="group/item relative flex shrink-0 flex-col">
      {target}
      <div
        hidden={collapsed}
        className={cx(
          "absolute inset-y-0 right-1.5 z-1 flex items-center",
          // 只有键盘停着的那一项能用 Tab 走进来，别的整个藏起来
          stop === id
            ? "opacity-0 group-hover/item:opacity-100 group-has-focus-visible/item:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100"
            : "invisible group-hover/item:visible has-data-popup-open:visible pointer-coarse:visible",
        )}
      >
        {actions}
      </div>
    </div>
  );
}

export type SidebarSearchProps = {
  /** 搜索框。收成图标栏时藏起来，不卸载，写着的字还在 */
  children: ReactNode;
  /** 收成图标栏时换成一个图标，点它、按搜索框的快捷键时做什么，例如临时展开。不传就没有这个图标 */
  onExpand?: () => void;
  /** 收成图标栏时的那个图标，收起以后要把焦点放上去时用 */
  buttonRef?: Ref<HTMLButtonElement>;
};

/** 放在 header 里的搜索 */
export function SidebarSearch({ children, onExpand, buttonRef }: SidebarSearchProps) {
  const collapsed = useSidebarCollapsed();
  return (
    <>
      <div data-search={collapsed ? undefined : ""} hidden={collapsed}>
        <FoldedSearch value={collapsed ? { onSearch: onExpand } : null}>{children}</FoldedSearch>
      </div>
      {collapsed && onExpand && (
        <div data-search="" className="flex">
          <IconButton
            ref={buttonRef}
            size="lg"
            icon={Search}
            label="搜索"
            tooltip="right"
            onClick={onExpand}
          />
        </div>
      )}
    </>
  );
}

/** 放在 footer 里的图标按钮，例如通知、设置。大小跟着侧边栏换，可以直接当 Popover 的 trigger */
export function SidebarAction(props: Omit<IconButtonProps, "variant" | "size" | "tooltip">) {
  const collapsed = useSidebarCollapsed();
  return (
    <IconButton {...props} size={collapsed ? "lg" : "sm"} tooltip={collapsed ? "right" : "top"} />
  );
}

/** 刚收起或展开时是 true，这一下宽度要滑过去。拖动宽度、刚打开时是 false，要跟手 */
function useSmoothToggle(collapsed: boolean, width: number | string) {
  const [smooth, setSmooth] = useState(false);
  const [before, setBefore] = useState({ collapsed, width });
  // 窗口框比屏幕窄时，量过以后才知道一打开就该是图标栏，那一下不能滑
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const next = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(next);
  }, []);
  if (before.collapsed !== collapsed || before.width !== width) {
    setBefore({ collapsed, width });
    setSmooth(shown && before.collapsed !== collapsed);
  }
  return [smooth, () => setSmooth(false)] as const;
}

/**
 * 收起以后有的东西藏起来、有的拿掉，焦点在它们上面时挪到现在的一项。搜索框和搜索图标是互相换的，
 * 焦点也跟着换。整个侧边栏关掉时，回到进来之前的地方
 */
function useFocusInside(collapsed: boolean) {
  const root = useRef<HTMLDivElement>(null);
  /** 焦点最后停在搜索那里 */
  const inSearch = useRef(false);
  const place = () => {
    const find = (what: string) => root.current?.querySelector<HTMLElement>(what);
    const search = inSearch.current && find("[data-search] :is(input, button)");
    return search || find('[data-item][tabindex="0"]');
  };
  const leave = useFocusReturn(root);
  const keep = useFocusKeep(root, place);
  useLayoutEffect(() => {
    const at = document.activeElement;
    if (at && root.current?.contains(at) && !isVisible(at)) place()?.focus();
    // 只在收起、展开的那一下看
  }, [collapsed]);
  const focusProps = {
    onFocus: (event: FocusEvent) => {
      inSearch.current = event.target.closest("[data-search]") !== null;
      leave.onFocus(event);
      keep.onFocus();
    },
    onBlur: keep.onBlur,
  };
  return [root satisfies RefObject<HTMLDivElement | null>, focusProps] as const;
}
