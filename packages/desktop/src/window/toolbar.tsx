"use client";

import { Toolbar as Base } from "@base-ui/react/toolbar";
import { Ellipsis, X } from "lucide-react";
import {
  type ComponentProps,
  Fragment,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Divider } from "../basic/divider.tsx";
import { DropdownMenu, MenuCheck, MenuDivider, MenuItem, MenuSub } from "./dropdown-menu.tsx";
import { useFocusKeep, useFocusReturn } from "../common/focus-return.ts";
import { IconButton } from "../basic/icon-button.tsx";
import { cx, dragArea, type IconComponent, isComposing, noDrag } from "../common/lib.ts";
import { floatingShadow } from "../parts/floating.ts";
import { fitGroups, fitTools, type Room } from "../parts/toolbar-fit.ts";
import { fadeMotion } from "../parts/transitions.ts";
import { useDragRegion, useMergedTitleBar } from "../parts/window-state.ts";
import type { Shortcut } from "../common/shortcut.ts";

/** 从工具打开的浮层贴着谁，给 Popover 的 anchor。工具收进、放出“更多”以后，浮层跟着换地方 */
export type ToolAnchor = { getBoundingClientRect: () => DOMRect; contextElement: Element };

export type ToolbarTool = {
  key: string;
  icon: IconComponent;
  label: string;
  /** 只写出来，按键用 useShortcut 接 */
  shortcut?: Shortcut;
  /** 能切换的传 true 或 false，例如“列表”“加粗” */
  selected?: boolean;
  disabled?: boolean;
  /** 要在旁边打开浮层时，拿 from 当 Popover 的 anchor */
  onSelect?: (from: ToolAnchor) => void;
  /** 点了展开菜单，例如“排序”：放 MenuChoices、MenuItem。收进“更多”以后变成下一级 */
  menu?: ReactNode;
  /** 一直留在外面，排在最后，例如开关检查器。只用在 Toolbar 和 SelectionToolbar 里 */
  pinned?: boolean;
};

export type ToolbarProps = {
  /** 标题。传 Breadcrumb 时原样放 */
  title: ReactNode;
  /** 标题后面的小字：128、“5 人”、“已保存” */
  count?: ReactNode;
  /** 工具前面的分段按钮，用 variant="elevated" */
  views?: ReactNode;
  tools?: readonly ToolbarTool[];
  /** 最右边的主要按钮，用 size="lg" 的 Button，最多一个 */
  action?: ReactNode;
  className?: string;
};

const heading = "min-w-0 truncate text-ui-3xl font-ui-bold text-ui-text-primary";

/**
 * 工具栏 Toolbar：内容卡片上面的标题行，直接放在窗口底色上。左边写现在在哪里，右边放操作。
 * 窗口变窄时标题先截短，工具再从最后一个往前收进“更多”
 */
export function Toolbar({ title, count, views, tools, action, className }: ToolbarProps) {
  return (
    <TitleRow views={views} tools={tools} action={action} className={className}>
      {typeof title === "string" ? (
        <h1 data-title="" className={cx("pl-2", heading)}>
          {title}
        </h1>
      ) : (
        <div data-title="" className={cx("min-w-0 pl-2", noDrag)}>
          {title}
        </div>
      )}
      {count !== undefined && (
        <span className="shrink-0 font-ui-number text-ui-md text-ui-text-tertiary">
          {typeof count === "number" ? count.toLocaleString("en-US") : count}
        </span>
      )}
    </TitleRow>
  );
}

export type SelectionToolbarProps = Pick<ToolbarProps, "tools" | "action" | "className"> & {
  /** 这一页平时的标题。画面上不出现，读屏还能按标题找到这里 */
  title: string;
  /** 选了多少 */
  count: number;
  /** 点叉、按 Esc 都会来 */
  onClear: () => void;
};

/** 选中 2 项起换成它，原地淡入。取消以后焦点回到选之前的地方。最右边的 action 一般是 danger 的“删除” */
export function SelectionToolbar({
  title,
  count,
  onClear,
  tools,
  action,
  className,
}: SelectionToolbarProps) {
  return (
    <TitleRow
      tools={tools}
      action={action}
      // 键盘停在按钮上时文字提示开着，Esc 会先被它拿去收起提示，所以赶在它前面
      onKeyDownCapture={(event) => {
        const target = event.target as Element;
        // 菜单里的按键也会传到这里，那时 Esc 只收起菜单
        if (!event.currentTarget.contains(target) || target.closest("[data-popup-open]")) return;
        if (event.key !== "Escape" || event.defaultPrevented || isComposing(event)) return;
        event.preventDefault();
        event.stopPropagation();
        onClear();
      }}
      className={cx(fadeMotion, "starting:opacity-0", className)}
    >
      <IconButton
        icon={X}
        label="取消选择"
        shortcut="escape"
        variant="elevated"
        size="lg"
        onClick={() => onClear()}
        className={noDrag}
      />
      <div data-title="" className={heading}>
        <h1 className="sr-only">{title}</h1>
        <span role="status">已选 {count.toLocaleString("en-US")} 项</span>
      </div>
    </TitleRow>
  );
}

export type EditorToolbarProps = {
  /** 读屏念的名称 */
  label?: string;
  /**
   * 组和组之间有竖线。content 放段落样式这类选择框，排在这一组最前面，不会收起来；
   * 它自己停一次 Tab，不跟着方向键走
   */
  groups: readonly { key: string; tools?: readonly ToolbarTool[]; content?: ReactNode }[];
  /** “更多”里一直有的项目，用 MenuItem。放不下的工具也收在这里 */
  more?: ReactNode;
  /** 停止输入几秒以后传 true，变淡。鼠标移上去、焦点进来、菜单开着时照样看得清 */
  faded?: boolean;
  /** 只用来定位，例如 absolute inset-x-3 bottom-3。它占满这么宽，工具条在正中，两边的空白不挡鼠标 */
  className?: string;
};

/** 编辑时悬浮在纸面下方的工具条。用鼠标点它，光标和选中的文字都还留在正文里 */
export function EditorToolbar({
  label = "编辑工具",
  groups,
  more,
  faded = false,
  className,
}: EditorToolbarProps) {
  const place = useRef<HTMLDivElement>(null);
  const room = useRoom(place, (box) => {
    const contents = box.querySelectorAll<HTMLElement>("[data-content]");
    return [...contents].reduce((left, { offsetWidth }) => left - offsetWidth, box.clientWidth);
  });
  const { groups: shown, hidden } = fitGroups<ToolbarTool, EditorToolbarProps["groups"][number]>(
    groups,
    room,
    !!more,
  );
  return (
    <div ref={place} className={cx("pointer-events-none flex justify-center", className)}>
      <Tools
        label={label}
        onMouseDown={(event) => {
          // 弹出来的菜单里按鼠标也会传到这里，不管；里面放了输入框的，要点得进去
          const target = event.target as Element;
          if (event.currentTarget.contains(target) && !target.closest("input, textarea"))
            event.preventDefault();
        }}
        className={cx(
          "pointer-events-auto flex min-h-12 items-center gap-2 rounded-ui-xl bg-ui-bg-raised ground-ui-raised px-2 transition-opacity duration-ui-normal",
          floatingShadow,
          noDrag,
          faded &&
            "opacity-50 focus-within:opacity-100 hover:opacity-100 has-data-popup-open:opacity-100",
        )}
      >
        {shown.map(({ group: { key, content }, tools }, index) => (
          <Fragment key={key}>
            {index > 0 && <Divider orientation="vertical" />}
            <div className="flex items-center gap-0.5">
              {content && <div data-content="">{content}</div>}
              {tools.map((tool) => (
                <Tool key={tool.key} tool={tool} />
              ))}
            </div>
          </Fragment>
        ))}
        <More hidden={hidden}>{more}</More>
      </Tools>
    </div>
  );
}

/** 标题行里各块之间，等于 gap-3 */
const SPACE = 12;

/** 标题最短截到 120。面包屑自己写了最窄多少，前面还有 8 的留白 */
function leastTitle(title: HTMLElement) {
  const inside = title.firstElementChild;
  const own = inside ? Number.parseFloat(getComputedStyle(inside).minWidth) + 8 : 0;
  return Math.min(title.scrollWidth, Math.max(120, own || 0));
}

/**
 * 两种标题行是原地互换的：在“删除”上连点两下，第二下会落在刚换上来的按钮上。
 * 没在这一行里点过第一下的，后面几下都不算
 */
function useOwnClicks() {
  const own = useRef(false);
  const onCapture = (event: MouseEvent) => {
    if (event.detail === 1) own.current = true;
    if (event.detail < 2 || own.current) return;
    event.preventDefault();
    event.stopPropagation();
  };
  return {
    onMouseDownCapture: onCapture,
    onClickCapture: onCapture,
    onDoubleClickCapture: onCapture,
  };
}

/** 标题行的骨架。标题上写 data-title，只有它会缩 */
function TitleRow({
  views,
  tools = [],
  action,
  className,
  children,
  ...rest
}: Pick<ToolbarProps, "views" | "tools" | "action"> & ComponentProps<"div">) {
  const merged = useMergedTitleBar();
  const dragRegion = useDragRegion();
  const row = useRef<HTMLDivElement>(null);
  const leave = useFocusReturn(row);
  const ownClicks = useOwnClicks();
  // 别的都放好、标题缩到最短以后，工具还能用多宽
  const room = useRoom(row, (box) => {
    const parts = [...box.children] as HTMLElement[];
    const used = parts.map((part) =>
      "title" in part.dataset ? leastTitle(part) : part.offsetWidth,
    );
    const group = box.querySelector<HTMLElement>("[role=toolbar]")?.offsetWidth ?? 0;
    return used.reduce((left, width) => left - width - SPACE, box.clientWidth + SPACE) + group;
  });
  const { shown, hidden, pinned } = fitTools(tools, room);
  return (
    <div
      {...rest}
      {...ownClicks}
      ref={row}
      onFocus={leave.onFocus}
      {...(merged && dragRegion)}
      className={cx(
        "flex min-h-10 shrink-0 items-center gap-3 select-none",
        merged && dragArea,
        className,
      )}
    >
      {children}
      <div className={cx("ml-auto flex shrink-0 items-center gap-3", noDrag)}>
        {views}
        {tools.length > 0 && (
          <Tools
            label="工具"
            className="flex items-center gap-0.5 rounded-ui-lg bg-ui-bg-raised ground-ui-raised p-1 shadow-ui-sm forced-colors:outline"
          >
            {shown.map((tool) => (
              <Tool key={tool.key} tool={tool} />
            ))}
            <More hidden={hidden} />
            {pinned.map((tool) => (
              <Tool key={tool.key} tool={tool} />
            ))}
          </Tools>
        )}
        {action}
      </div>
    </div>
  );
}

/** 每次画完、外框或者里面哪一块变了宽度，都重新量一遍 */
function useRoom(box: RefObject<HTMLElement | null>, measure: (box: HTMLElement) => number): Room {
  const [room, setRoom] = useState(Number.POSITIVE_INFINITY);
  const [button, setButton] = useState(0);
  const update = useRef(() => {});
  useLayoutEffect(() => {
    update.current = () => {
      // 藏起来时量到的是 0，不算变窄
      if (!box.current?.offsetWidth) return;
      setRoom(measure(box.current));
      // 应用可以改控件的高，图标按钮跟着变宽，所以不写死
      const first = box.current.querySelector<HTMLElement>("[data-tool], [data-more]");
      if (first) setButton(first.offsetWidth);
    };
    update.current();
  });
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(() => update.current());
    for (const part of [element, ...element.children]) observer.observe(part);
    return () => observer.disconnect();
  }, [box]);
  return { room, button };
}

/** 一排工具，Tab 只停一次，方向键走。停着的那个收起来时，焦点去“更多”；整排没了就回到进来之前的地方 */
function Tools({
  label,
  children,
  ...rest
}: { label: string } & Omit<ComponentProps<typeof Base.Root>, "aria-label">) {
  const root = useRef<HTMLDivElement>(null);
  const leave = useFocusReturn(root);
  const keep = useFocusKeep(
    root,
    () =>
      root.current?.querySelector<HTMLElement>("[data-more]") ??
      root.current?.querySelector<HTMLElement>("button"),
  );
  return (
    <Base.Root
      ref={root}
      aria-label={label}
      onFocus={(event) => {
        leave.onFocus(event);
        keep.onFocus();
      }}
      onBlur={keep.onBlur}
      {...rest}
    >
      {children}
    </Base.Root>
  );
}

/** 贴着这个工具，它收起来以后贴着“更多” */
function anchorAt(button: Element, key: string): ToolAnchor {
  const bar = button.closest("[role=toolbar]") ?? button;
  const own = `[data-tool="${CSS.escape(key)}"]`;
  let last = button.getBoundingClientRect();
  return {
    contextElement: bar,
    getBoundingClientRect: () => {
      const now = bar.querySelector(own) ?? bar.querySelector("[data-more]");
      // 整排都没了时停在原来的地方
      if (now?.isConnected) last = now.getBoundingClientRect();
      return last;
    },
  };
}

function Tool({ tool }: { tool: ToolbarTool }) {
  const { key, icon, label, shortcut, selected, disabled, onSelect, menu } = tool;
  const button = (
    <Base.Button
      data-tool={key}
      disabled={disabled}
      onClick={({ currentTarget }) => onSelect?.(anchorAt(currentTarget, key))}
      render={
        <IconButton
          icon={icon}
          label={label}
          shortcut={shortcut}
          selected={selected}
          // 刚按完就变成禁用的，例如撤销到头，焦点还在它上面
          focusableWhenDisabled
        />
      }
    />
  );
  return menu ? <DropdownMenu trigger={button}>{menu}</DropdownMenu> : button;
}

/** 放不下的工具都在里面。children 是本来就有的项目 */
function More({ hidden, children }: { hidden: readonly ToolbarTool[]; children?: ReactNode }) {
  const button = useRef<HTMLButtonElement>(null);
  if (hidden.length === 0 && !children) return null;
  return (
    <DropdownMenu
      trigger={
        <Base.Button
          ref={button}
          data-more=""
          render={<IconButton icon={Ellipsis} label="更多" />}
        />
      }
    >
      {hidden.map(({ key, icon, label, shortcut, selected, disabled, onSelect, menu }) => {
        const run = () => button.current && onSelect?.(anchorAt(button.current, key));
        if (menu)
          return (
            <MenuSub key={key} icon={icon} label={label} disabled={disabled}>
              {menu}
            </MenuSub>
          );
        return selected === undefined ? (
          <MenuItem key={key} icon={icon} shortcut={shortcut} disabled={disabled} onSelect={run}>
            {label}
          </MenuItem>
        ) : (
          <MenuCheck
            key={key}
            checked={selected}
            onCheckedChange={run}
            shortcut={shortcut}
            disabled={disabled}
          >
            {label}
          </MenuCheck>
        );
      })}
      {hidden.length > 0 && children && <MenuDivider />}
      {children}
    </DropdownMenu>
  );
}
