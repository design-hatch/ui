"use client";

import { Search } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type FocusEvent,
  Fragment,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useFocusKeep, useFocusReturn } from "@/components/ui/focus-return";
import { IconButton, type IconButtonProps } from "@/components/ui/icon-button";
import {
  cx,
  dragArea,
  focusInner,
  focusOuter,
  type IconComponent,
  isVisible,
  layer,
  layerHover,
  noDrag,
  placeSelected,
  placeSelectedIcon,
} from "@/components/ui/lib";
import { NavLink } from "@/components/ui/nav-link";
import { FoldedSearch } from "@/components/ui/parts/folded-search";
import { sizeMotion } from "@/components/ui/parts/transitions";
import { useKeepInView } from "@/components/ui/parts/use-keep-in-view";
import {
  useDragRegion,
  useMergedTitleBar,
  useWindowState,
} from "@/components/ui/parts/window-state";
import { usePlatform } from "@/components/ui/platform";
import { ScrollArea } from "@/components/ui/scroll-bar";
import { Tooltip } from "@/components/ui/tooltip";
import { WindowControls } from "@/components/ui/window-controls";

export type SidebarItem = {
  key: string;
  label: string;
  icon: IconComponent;
  /** 有自己的地址就传，是链接；没有的是按钮。两种点了都会叫 onSelect */
  href?: string;
  /** 一共有多少，灰色徽标 */
  count?: number;
  /** 有几条新的，红色徽标；收成图标栏时图标上有红点 */
  unread?: number;
  disabled?: boolean;
};

export type SidebarGroup = {
  key: string;
  /** 组标题。没有标题的第一组是主导航，固定在上面，后面的一起滚动 */
  label?: string;
  /** 组标题右边的按钮，用 size="sm" 的 IconButton，例如“新建项目” */
  action?: ReactNode;
  items?: readonly SidebarItem[];
  /** 自己的内容，例如文件树、图层，排在 items 后面。收成图标栏时藏起来，不卸载 */
  content?: ReactNode;
};

export type SidebarProps = {
  /** 读屏念的名称 */
  label?: string;
  groups: readonly SidebarGroup[];
  /** 现在在哪一项，写它的 key */
  current?: string;
  onSelect?: (key: string) => void;
  /** 收成图标栏。要不要收由外面决定，这里不看窗口宽度 */
  collapsed?: boolean;
  /** 展开时的宽度。写成 "var(--sidebar)" 时，拖动只改变量，不用重画 */
  width?: number | string;
  /** macOS 圆钮右边：BackForward，或者收起侧边栏的按钮。收成图标栏时藏起来，快捷键照样能用 */
  nav?: ReactNode;
  /** 搜索框，on="panel"。收成图标栏时藏起来，不卸载，写着的字还在 */
  search?: ReactNode;
  /** 收成图标栏时搜索换成一个图标，点它、按搜索框的快捷键时做什么，例如临时展开。不传就没有这个图标 */
  onSearch?: () => void;
  /** 最下面的账号，用 SidebarAccount，可以直接当 DropdownMenu 的 trigger */
  account?: ReactNode;
  /** 最下面的通知、设置，用 SidebarAction，可以直接当 Popover 的 trigger */
  actions?: ReactNode;
  /** 给 Splitter 的 controls 用 */
  id?: string;
  className?: string;
};

/** 是不是收成了图标栏，每一项和底部的两个部件要知道 */
const CollapsedContext = createContext(false);

/** 收起、展开的那一下，里面的尺寸和文字跟着一起变。平时不加，拖动宽度才跟手 */
const morph =
  "in-data-smooth:transition-[width,height,min-height,margin,padding,gap,opacity,border-radius] in-data-smooth:duration-ui-normal in-data-smooth:ease-ui-standard motion-reduce:transition-none";

/**
 * 侧边栏 Sidebar：左侧一张白卡，能收成图标栏。macOS 的窗口没有标题栏时，圆钮、前进后退和搜索并在它顶上。
 * 选中的位置是实心品牌色；方向键在各项之间走，Tab 只停一次
 */
export function Sidebar({
  label = "侧边栏",
  groups,
  current,
  onSelect,
  collapsed = false,
  width = 208,
  nav,
  search,
  onSearch,
  account,
  actions,
  id,
  className,
}: SidebarProps) {
  const mac = usePlatform() === "mac";
  const merged = useMergedTitleBar();
  const dragRegion = useDragRegion();
  const { fullScreen } = useWindowState();
  const head = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [smooth, settle] = useSmoothToggle(collapsed, width);
  const [root, focusProps] = useFocusInside(collapsed);
  useKeepInView(head, "[aria-current]", current);
  useKeepInView(body, "[aria-current]", current);

  const items = groups.flatMap((group) => group.items ?? []).filter((item) => !item.disabled);
  const [last, setLast] = useState<{ key: string; current: string | undefined }>();
  // Tab 停在上次那一项；换了位置以后停在新的当前项
  const stop = [last?.current === current ? last?.key : undefined, current, items[0]?.key].find(
    (key) => items.some((item) => item.key === key),
  );

  const lights = merged && !fullScreen;
  const windowRow = lights || (!!nav && !collapsed);
  const inset = collapsed ? (mac ? "px-5" : "px-4") : "px-2";
  /** 各项和上面的搜索、窗口按钮隔开多少 */
  const above = !collapsed && (windowRow || search) ? "pt-4" : "pt-2";

  const main = groups[0] && !groups[0].label ? groups[0] : undefined;
  const others = main ? groups.slice(1) : groups;
  const show = (group: SidebarGroup) => (
    <Group key={group.key} group={group}>
      {group.items?.map((item) => (
        <Item
          key={item.key}
          item={item}
          selected={item.key === current}
          tabStop={item.key === stop}
          onFocus={() => setLast({ key: item.key, current })}
          onClick={({ metaKey, ctrlKey, shiftKey }) => {
            // 按着这几个键点链接是在别处打开，这里不换
            if (item.href === undefined || !(metaKey || ctrlKey || shiftKey)) onSelect?.(item.key);
          }}
        />
      ))}
    </Group>
  );
  const bottom = [
    account && <Fragment key="account">{account}</Fragment>,
    actions && (
      <div
        key="actions"
        className={cx("flex shrink-0", collapsed ? "flex-col gap-1" : "ml-auto gap-2 pr-1")}
      >
        {actions}
      </div>
    ),
  ];

  return (
    <CollapsedContext value={collapsed}>
      <div
        ref={root}
        id={id}
        {...focusProps}
        data-smooth={smooth ? "" : undefined}
        onTransitionEnd={({ target, currentTarget, propertyName }) =>
          target === currentTarget && propertyName === "width" && settle()
        }
        style={collapsed ? undefined : { width }}
        className={cx(
          "flex shrink-0 flex-col overflow-clip rounded-ui-xl bg-ui-bg-surface shadow-ui-sm forced-colors:outline",
          collapsed && (mac ? "w-20" : "w-18"),
          smooth && sizeMotion,
          className,
        )}
      >
        {(lights || nav) && (
          <div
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
            {nav && (
              <div hidden={collapsed} className={cx("flex", noDrag)}>
                {nav}
              </div>
            )}
          </div>
        )}
        {search && (
          <div
            data-search={collapsed ? undefined : ""}
            hidden={collapsed}
            className="shrink-0 px-2 pt-2"
          >
            <FoldedSearch value={collapsed ? { onSearch } : null}>{search}</FoldedSearch>
          </div>
        )}
        {collapsed && onSearch && (
          <div data-search="" className={cx("flex shrink-0 pt-2", inset)}>
            <IconButton
              size="lg"
              icon={Search}
              label="搜索"
              tooltip="right"
              onClick={() => onSearch()}
            />
          </div>
        )}
        <nav aria-label={label} onKeyDown={moveFocus} className="flex min-h-0 flex-1 flex-col">
          {main && (
            // 平时整个露出来，窗口矮到放不下时才缩短，自己滚
            <ScrollArea viewportRef={head} focusable={false} className="min-h-0">
              <div className={cx(morph, inset, above, collapsed ? "pb-1" : "pb-2")}>
                {show(main)}
              </div>
            </ScrollArea>
          )}
          <ScrollArea
            viewportRef={body}
            focusable={false}
            className={cx("flex-1", others.length > 0 && "min-h-12")}
          >
            <div
              className={cx(
                "flex flex-col",
                morph,
                inset,
                // 图标栏里组和组之间是 8，展开时是 16，两个滚动区各占一半，焦点描边才不会被裁掉
                main ? (collapsed ? "pt-1" : "pt-2") : above,
                collapsed ? "gap-2 pb-1" : "gap-4 pb-2",
              )}
            >
              {others.map(show)}
            </div>
          </ScrollArea>
        </nav>
        {(account || actions) && (
          <div
            className={cx(
              "flex shrink-0 items-center pt-2 pb-2",
              inset,
              collapsed ? "flex-col gap-1" : "gap-2",
            )}
          >
            {/* 展开时账号在左边，图标栏里账号在最下面。真的换先后，Tab 走过去的顺序才对 */}
            {collapsed ? bottom.reverse() : bottom}
          </div>
        )}
      </div>
    </CollapsedContext>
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

function Group({ group, children }: { group: SidebarGroup; children: ReactNode }) {
  const collapsed = use(CollapsedContext);
  const { label, action, items, content } = group;
  const id = useId();
  return (
    <div
      role="group"
      aria-labelledby={label ? id : undefined}
      hidden={collapsed && !items?.length}
      className={cx("flex flex-col", morph, collapsed ? "gap-1" : "gap-0.5")}
    >
      {label && (
        <div
          className={cx(
            "flex shrink-0 items-center gap-1 pr-1 pl-3 text-ui-xs font-medium text-ui-text-tertiary",
            morph,
            // 收起后高 0，再往回收掉它占的那份间隔
            collapsed ? "invisible -mb-1 h-0 opacity-0" : "h-7",
          )}
        >
          <span id={id} className="min-w-0 flex-1 truncate">
            {label}
          </span>
          {action}
        </div>
      )}
      {children}
      {content && <div hidden={collapsed}>{content}</div>}
    </div>
  );
}

function Item({
  item: { key, label, icon: Icon, href, count, unread = 0, disabled = false },
  selected,
  tabStop,
  ...events
}: {
  item: SidebarItem;
  selected: boolean;
  tabStop: boolean;
  onFocus: () => void;
  onClick: (event: MouseEvent) => void;
}) {
  const collapsed = use(CollapsedContext);
  const look = {
    className: cx(
      "flex w-full shrink-0 cursor-default items-center gap-2 text-left text-ui-sm select-none",
      morph,
      collapsed ? "min-h-10 rounded-ui-lg px-2.5" : "min-h-9 rounded-ui-md px-3",
      layer,
      // 图标栏里和图标按钮一样描在外面；展开时描在里面，实心底上换成离边 2 的一圈白线
      collapsed
        ? focusOuter
        : selected
          ? "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ui-brand-on-solid"
          : focusInner,
      disabled
        ? "font-medium text-ui-text-disabled forced-colors:text-[GrayText]"
        : selected
          ? cx(
              placeSelected,
              "font-semibold in-data-window-inactive:font-medium",
              "forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1",
            )
          : cx(layerHover, "font-medium text-ui-text-primary"),
    ),
    children: (
      <>
        <Icon
          className={cx(
            "shrink-0",
            morph,
            collapsed ? "size-5" : "size-4",
            selected ? placeSelectedIcon : !disabled && "text-ui-text-secondary",
          )}
        />
        <span className={cx("min-w-0 flex-1 truncate", morph, collapsed && "text-clip opacity-0")}>
          {label}
        </span>
        {collapsed ? (
          unread > 0 && (
            <>
              <Badge type="dot" className="absolute top-2 right-2" />
              <span className="sr-only">有新内容</span>
            </>
          )
        ) : (
          <>
            {count !== undefined && (
              <Badge
                type="muted"
                value={count}
                className={selected ? "not-in-data-window-inactive:text-ui-brand-text" : undefined}
              />
            )}
            <Badge value={unread} />
          </>
        )}
      </>
    ),
  };
  const own = {
    ...look,
    ...events,
    "data-item": key,
    // 徽标看它换白底
    "data-picked": selected ? "" : undefined,
    tabIndex: tabStop ? 0 : -1,
  };
  return (
    <Tooltip label={label} placement="right" disabled={!collapsed}>
      {disabled ? (
        <span role={href === undefined ? "button" : "link"} aria-disabled {...look} />
      ) : href !== undefined ? (
        <NavLink href={href} aria-current={selected ? "page" : undefined} {...own} />
      ) : (
        <button type="button" aria-current={selected || undefined} {...own} />
      )}
    </Tooltip>
  );
}

/** 底部的图标按钮，例如通知、设置。大小跟着侧边栏换 */
export function SidebarAction(props: Omit<IconButtonProps, "variant" | "size" | "tooltip">) {
  const collapsed = use(CollapsedContext);
  return (
    <IconButton {...props} size={collapsed ? "lg" : "sm"} tooltip={collapsed ? "right" : "top"} />
  );
}

/** 底部的头像和姓名，图标栏里只剩头像。点了展开账号菜单 */
export function SidebarAccount({
  name,
  src,
  className,
  ...rest
}: Omit<ComponentProps<"button">, "name" | "children"> & { name: string; src?: string }) {
  const collapsed = use(CollapsedContext);
  return (
    <Tooltip label={name} placement="right" disabled={!collapsed}>
      <button
        type="button"
        aria-label={`账号，${name}`}
        {...rest}
        className={cx(
          "flex shrink-0 cursor-default items-center text-ui-sm font-medium text-ui-text-primary select-none",
          collapsed
            ? cx("rounded-ui-full", focusOuter)
            : cx("min-h-10 min-w-0 flex-1 gap-2 rounded-ui-md px-2", layer, layerHover, focusInner),
          className,
        )}
      >
        <Avatar name={name} src={src} size={collapsed ? "md" : "sm"} />
        {!collapsed && <span className="truncate">{name}</span>}
      </button>
    </Tooltip>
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
