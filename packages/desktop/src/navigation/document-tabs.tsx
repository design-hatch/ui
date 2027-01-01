"use client";

import { Toolbar } from "@base-ui/react/toolbar";
import { useFocusKeep } from "@ui/base-web/focus-return";
import { ChevronDown, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { ContextMenu } from "../window/context-menu.tsx";
import { DropdownMenu, MenuChoices } from "../window/dropdown-menu.tsx";
import { IconButton } from "../basic/icon-button.tsx";
import {
  cx,
  type IconComponent,
  lockedFill,
  lockedText,
  mergeClasses,
  noDrag,
} from "../common/lib.ts";
import { cycleTab, dragTab, giveWay, moveTab, nextTab, type TabBox } from "../parts/tab-order.ts";
import { useCut } from "../parts/use-cut.ts";
import { useKeepInView } from "../parts/use-keep-in-view.ts";
import { type Point, usePointerDrag } from "../common/use-pointer-drag.ts";
import { usePlatform, usePopupContainer } from "../common/platform.tsx";
import { type Shortcut } from "../common/shortcut.ts";
import { matchesShortcut } from "../parts/shortcut-keys.ts";
import { Tooltip } from "../feedback/tooltip.tsx";
import { useShortcuts } from "../common/use-shortcut.ts";

export type DocumentTab = {
  value: string;
  /** 文档的名称，放不下时截断，停上去看全 */
  label: string;
  icon?: IconComponent;
  /** 有没保存的修改：关闭的位置换成圆点，悬停时变回叉 */
  unsaved?: boolean;
  /** 一直留着的写 false */
  closable?: boolean;
};

export type DocumentTabsProps = {
  items: readonly DocumentTab[];
  /** 当前的文档 */
  value: string;
  /** 能不能换由页面决定：不改 value，当前的标签不会变 */
  onValueChange: (value: string) => void;
  /**
   * 点叉、点鼠标中键、按 Delete 或 ⌘W。没保存的由页面先问，再从 items 里去掉它。
   * next 是关掉后该显示的：关的是当前的，就是补上来的那一个；都关完了是 undefined
   */
  onClose?: (value: string, next: string | undefined) => void;
  /** 拖动或按键换了顺序，给的是新的一整排。不传就不能换 */
  onOrderChange?: (values: string[]) => void;
  /** 新建一个标签。不传时没有加号 */
  onAdd?: () => void;
  addLabel?: string;
  /** 只负责写在提示里，按键由页面接 */
  addShortcut?: Shortcut;
  /** 拖到窗口外面放下，一般是开一个新窗口。at 是鼠标在页面里的位置，会是负数 */
  onDropOutside?: (value: string, at: Point) => void;
  /** 拖到下面的内容上放下，例如放到右半边就分屏 */
  onDropOver?: (value: string, at: Point) => void;
  /** 正拖在内容上面，用来画放下的位置；离开、放下、取消时给 null */
  onDragOver?: (value: string, at: Point | null) => void;
  /**
   * 换标签（⌃Tab）和关闭（⌘W）的按键。并排两条时，只给正在用的那一条写 true。
   * 一个能关的标签都没有时不接 ⌘W，留给外壳去关窗口；停在不能关的上面时按了没有反应
   */
  shortcuts?: boolean;
  /** 读屏念的名称 */
  label?: string;
  /**
   * 右键菜单，用下拉菜单的 MenuItem、MenuDivider。value 是点在哪个标签上，点在空白处是 undefined。
   * 菜单里的操作别处也要有
   */
  menu?: (value: string | undefined) => ReactNode;
  className?: string;
  classNames?: {
    /** 一个标签。默认宽 184、最窄 120，改宽度写 w-60 min-w-20 */
    item?: string;
  };
  /** 指向当前的标签。关闭前先问的，传给对话框，问完焦点回到这里 */
  ref?: Ref<HTMLElement>;
};

const CURRENT = "[data-tab][aria-current]";
/** 标签之间隔多远 */
const GAP = 4;
/** 上下离开这一条多远，算拖出去了 */
const AWAY = 24;
/** 两个滚动按钮占的宽度 */
const ARROWS = 2 * (24 + GAP);

type Dragging = {
  value: string;
  from: number;
  to: number;
  /** 离原处多远 */
  shift: number;
  /** 旁边的让开多远 */
  step: number;
  /** 拖出这一条以后，鼠标在哪里 */
  away: Point | null;
};

/**
 * 文档标签 DocumentTabs：每个标签是一个打开的文档，直接放在窗口底色上。能关、能拖动换位置、能拖出去。
 * 放不下时先变窄，最窄 120，再出现左右滚动；最右边能列出全部。
 * 整条只停一次 Tab：← → 移动，回车或空格换过去，Delete 关闭，Ctrl+Shift+Page Up、Page Down 挪位置
 */
export function DocumentTabs({
  items,
  value,
  onValueChange,
  onClose,
  onOrderChange,
  onAdd,
  addLabel = "新标签",
  addShortcut,
  onDropOutside,
  onDropOver,
  onDragOver,
  shortcuts = true,
  label = "打开的文档",
  menu,
  className,
  classNames,
  ref,
}: DocumentTabsProps) {
  const box = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const windowBox = usePopupContainer();
  const platform = usePlatform();
  const values = items.map((item) => item.value);

  const tabs = () => [...(bar.current?.querySelectorAll<HTMLElement>("[data-tab]") ?? [])];
  const current = () => bar.current?.querySelector<HTMLElement>(CURRENT) ?? null;
  useImperativeHandle(ref, current as () => HTMLElement, [items, value]);
  useKeepInView(bar, "[data-current]", value);
  const arrows = useArrows(bar, items.length);

  /** 正在关的原来排第几。它不见了以后，焦点落到补上来的一个 */
  const closing = useRef<{ value: string; index: number }>(undefined);
  /** 刚用按键挪了位置的那一个 */
  const moved = useRef<string>(undefined);
  const [news, setNews] = useState("");
  useLayoutEffect(() => {
    // 换了顺序，React 可能把停着的那个从页面上拿下来再放回去，焦点会丢
    const mover = moved.current;
    moved.current = undefined;
    if (mover !== undefined && document.activeElement === document.body)
      tabs()[items.findIndex((item) => item.value === mover)]?.focus();

    const last = closing.current;
    if (!last || items.some((item) => item.value === last.value)) return;
    closing.current = undefined;
    // 先问过的，焦点还在对话框里，由对话框放回来
    if (document.activeElement !== document.body) return;
    const left = tabs();
    const next =
      left[Math.min(last.index, left.length - 1)] ??
      box.current?.querySelector<HTMLElement>("button:not(:disabled)");
    next?.focus();
  }, [items]);
  // 停在标签上，用 ⌃Tab 这些换的，焦点跟着走
  useLayoutEffect(() => {
    const { activeElement: active } = document;
    if (active?.matches("[data-tab]") && bar.current?.contains(active)) current()?.focus();
  }, [value]);
  // 停着的标签被外面关掉了，例如文件被删了：放到接着打开的那个上
  const keep = useFocusKeep(box, () =>
    items.length > 0 ? current() : box.current?.querySelector<HTMLElement>("button:not(:disabled)"),
  );

  /** 放在 <fieldset disabled> 里：按键、中键不经过按钮，要自己看 */
  const locked = () => !!box.current?.closest("fieldset:disabled");
  const close = (own: string) => {
    const index = values.indexOf(own);
    if (!onClose || items[index]?.closable === false || index < 0 || locked()) return;
    // 焦点不在这个标签上的不用管。读屏点叉时，焦点会先停到叉上
    if (tabs()[index]?.closest("[data-item]")?.contains(document.activeElement))
      closing.current = { value: own, index };
    onClose(own, nextTab(values, value, own));
  };
  const canClose = (item: DocumentTab | undefined) =>
    onClose !== undefined && item !== undefined && item.closable !== false;

  const cycle = (by: 1 | -1) => () => {
    const next = cycleTab(values, value, by);
    if (next !== undefined && next !== value && !locked()) onValueChange(next);
  };
  useShortcuts([
    { shortcut: "ctrl+tab", run: cycle(1), disabled: !shortcuts },
    { shortcut: "ctrl+shift+tab", run: cycle(-1), disabled: !shortcuts },
    {
      shortcut: "mod+w",
      run: () => close(value),
      // 停在不能关的上面时也接住，不然外壳会去关窗口，旁边没保存的跟着丢
      disabled: !shortcuts || !items.some(canClose),
    },
  ]);

  const onKeyDown = (event: KeyboardEvent, own: string) => {
    const by = matchesShortcut(event.nativeEvent, "ctrl+shift+pageup", platform)
      ? -1
      : matchesShortcut(event.nativeEvent, "ctrl+shift+pagedown", platform)
        ? 1
        : 0;
    if (by) {
      event.preventDefault();
      const from = values.indexOf(own);
      const to = from + by;
      if (!onOrderChange || to < 0 || to >= values.length) return;
      moved.current = own;
      setNews(`${items[from]?.label}，第 ${to + 1} 个，共 ${values.length} 个`);
      onOrderChange(moveTab(values, from, to));
      return;
    }
    // Mac 键盘上写着 delete 的是退格
    const wanted = event.key === "Delete" || (platform === "mac" && event.key === "Backspace");
    if (!wanted || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (!event.repeat) close(own);
  };

  /** 右键点在哪个标签上 */
  const [pointed, setPointed] = useState<string>();

  const [dragging, setDragging] = useState<Dragging | null>(null);
  /** 拖起来那一刻各个标签在哪里 */
  const start = useRef<{ boxes: TabBox[]; from: number; scroll: number; order: string } | null>(
    null,
  );
  const canLeave = onDropOutside !== undefined || onDropOver !== undefined;
  const order = values.join("\n");

  /** 鼠标在这一条里、在内容上面，还是在窗口外面 */
  const where = (at: Point): "bar" | "over" | "outside" => {
    const own = box.current?.getBoundingClientRect();
    if (!canLeave || !own) return "bar";
    const frame = windowBox?.current?.getBoundingClientRect();
    const { left, top, right, bottom } =
      frame ?? new DOMRect(0, 0, window.innerWidth, window.innerHeight);
    if (at.x < left || at.x > right || at.y < top || at.y > bottom) return "outside";
    return at.y < own.top - AWAY || at.y > own.bottom + AWAY ? "over" : "bar";
  };
  const follow = (own: string, at: Point, from: Point): Dragging | null => {
    const scroller = bar.current;
    const index = values.indexOf(own);
    if (!scroller || index < 0) return null;
    // 拖着的时候多了、少了标签，重新量
    if (start.current?.order !== order)
      start.current = {
        boxes: tabs().map((tab) => {
          const { offsetLeft: left, offsetWidth: width } = tab.closest(
            "[data-item]",
          ) as HTMLElement;
          return { left, width };
        }),
        from: index,
        scroll: start.current?.scroll ?? scroller.scrollLeft,
        order,
      };
    const { boxes, scroll } = start.current;
    const away = where(at) === "bar" ? null : at;
    const step = (boxes[index]?.width ?? 0) + GAP;
    const stay = { value: own, from: index, to: index, shift: 0, step, away };
    if (away || !onOrderChange) return stay;
    return { ...stay, ...dragTab(boxes, index, at.x - from.x + scroller.scrollLeft - scroll) };
  };
  const over = useRef(false);
  const tellOver = (own: string, at: Point | null) => {
    if (at || over.current) onDragOver?.(own, at);
    over.current = at !== null;
  };
  const finish = (own: string) => {
    start.current = null;
    setDragging(null);
    tellOver(own, null);
  };
  const drag = usePointerDrag<string>({
    onMove: (own, at, from) => {
      setDragging(follow(own, at, from));
      tellOver(own, values.includes(own) && where(at) === "over" ? at : null);
    },
    onDrop: (own, at, from) => {
      const last = follow(own, at, from);
      const place = where(at);
      finish(own);
      if (!last) return;
      if (place === "outside") onDropOutside?.(own, at);
      else if (place === "over") onDropOver?.(own, at);
      else if (last.to !== last.from) onOrderChange?.(moveTab(values, last.from, last.to));
    },
    onCancel: finish,
    scrollers: (at) => (where(at) === "bar" ? [bar.current] : []),
  });
  const draggable = onOrderChange !== undefined || canLeave;
  const lifted = dragging && items.find((item) => item.value === dragging.value);

  const strip = (
    <div
      ref={box}
      {...keep}
      onContextMenuCapture={
        menu &&
        (({ target }) =>
          setPointed((target as Element).closest<HTMLElement>("[data-item]")?.dataset["item"]))
      }
      className={mergeClasses("relative flex min-h-10 min-w-0 items-center gap-1", className)}
    >
      {arrows.shown && (
        <Arrow icon={ChevronLeft} label="往左滚" disabled={!arrows.left} onClick={arrows.back} />
      )}
      <Toolbar.Root
        ref={bar}
        aria-label={label}
        onFocusCapture={(event) => {
          const { currentTarget, relatedTarget, target } = event;
          const tab = current();
          if (!relatedTarget || !tab || target === tab) return;
          if (currentTarget.contains(relatedTarget) || !target.matches(":focus-visible")) return;
          // 从外面按 Tab 进来时，先停在当前的标签上。拦住这一次，方向键才从它算起
          event.stopPropagation();
          tab.focus();
        }}
        className={cx(
          // 滚动的一层会裁掉影子，四周多留一点再收回来。多留的地方不挡下面的内容
          "pointer-events-none relative -mt-4 -mb-8 flex min-w-0 gap-1 overflow-x-auto pt-4 pb-8 [scrollbar-width:none] *:pointer-events-auto",
          !arrows.shown && "-mx-6 px-6",
          // 拖着的时候要跟手
          !dragging && "motion-safe:scroll-smooth",
        )}
      >
        {items.map((item, index) => {
          const own = item.value;
          const held = dragging?.value === own;
          return (
            <Tab
              key={own}
              item={item}
              selected={own === value}
              held={held && !dragging.away}
              gone={held && dragging.away !== null}
              shift={
                !dragging
                  ? undefined
                  : held
                    ? dragging.shift
                    : giveWay(index, dragging.from, dragging.to, dragging.step)
              }
              onSelect={() => own !== value && onValueChange(own)}
              onClose={canClose(item) ? () => close(own) : undefined}
              onKeyDown={(event) => onKeyDown(event, own)}
              movable={onOrderChange !== undefined}
              onPress={draggable ? (event) => drag.press(event, own) : undefined}
              onClickCapture={drag.onClickCapture}
              className={classNames?.item}
            />
          );
        })}
      </Toolbar.Root>
      {arrows.shown && (
        <Arrow
          icon={ChevronRight}
          label="往右滚"
          disabled={!arrows.right}
          onClick={arrows.forward}
        />
      )}
      {onAdd && (
        <IconButton
          icon={Plus}
          label={addLabel}
          shortcut={addShortcut}
          onClick={() => onAdd()}
          className={noDrag}
        />
      )}
      {items.length > 0 && (
        <div className={cx("ml-auto flex", noDrag)}>
          <DropdownMenu align="end" trigger={<IconButton icon={ChevronDown} label="全部标签" />}>
            <MenuChoices options={items} value={value} onValueChange={onValueChange} />
          </DropdownMenu>
        </div>
      )}
      <span role="status" className="sr-only">
        {news}
      </span>
      {lifted && dragging.away && <Ghost item={lifted} at={dragging.away} />}
    </div>
  );
  return menu ? <ContextMenu menu={() => menu(pointed)}>{strip}</ContextMenu> : strip;
}

type ArrowProps = {
  icon: IconComponent;
  label: string;
  disabled: boolean;
  onClick: () => void;
};

const Arrow = ({ ...rest }: ArrowProps) => (
  // 用键盘的按方向键就会滚过去，不用停在这里
  <IconButton {...rest} size="sm" tabIndex={-1} className={noDrag} />
);

/** 放不放得下，两边还有没有 */
function useArrows(bar: { current: HTMLElement | null }, count: number) {
  const [state, setState] = useState({ shown: false, left: false, right: false });
  useEffect(() => {
    const scroller = bar.current;
    if (!scroller) return;
    const look = () =>
      setState((last) => {
        const { scrollLeft, scrollWidth, clientWidth } = scroller;
        // 按钮自己也占地方：收起它们就放得下的，不算放不下，不然会来回跳
        const shown = scrollWidth > clientWidth + (last.shown ? ARROWS : 0) + 1;
        const left = shown && scrollLeft > 1;
        const right = shown && scrollLeft < scrollWidth - clientWidth - 1;
        return last.shown === shown && last.left === left && last.right === right
          ? last
          : { shown, left, right };
      });
    look();
    const observer = new ResizeObserver(look);
    observer.observe(scroller);
    scroller.addEventListener("scroll", look, { passive: true });
    return () => {
      observer.disconnect();
      scroller.removeEventListener("scroll", look);
    };
  }, [bar, count]);
  const go = (by: number) => () => {
    const scroller = bar.current;
    scroller?.scrollBy({ left: by * scroller.clientWidth * 0.8 });
  };
  return { ...state, back: go(-1), forward: go(1) };
}

/** 一个标签的外框：宽 184，放不下时一起变窄 */
const tabBox = "flex min-h-10 items-center rounded-ui-lg";
const tabText = "flex min-w-0 flex-1 items-center gap-2 pl-4 text-left text-ui-sm";
const iconColor = (selected: boolean) =>
  cx("shrink-0", selected ? "text-ui-brand-text" : "text-ui-text-secondary", lockedText);
const picked = "bg-ui-bg-surface shadow-ui-sm forced-colors:outline";
/** 正拖着的。不是当前的也画成当前的字和图标，叉一直在 */
const dragged = "bg-ui-bg-raised shadow-ui-md forced-colors:outline";

type TabProps = {
  item: DocumentTab;
  selected: boolean;
  /** 正拖着它 */
  held: boolean;
  /** 被拖出了这一条，原处变淡 */
  gone: boolean;
  /** 有东西正拖着时，自己离原处多远 */
  shift: number | undefined;
  movable: boolean;
  onSelect: () => void;
  onClose?: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
  onPress?: (event: React.PointerEvent) => void;
  onClickCapture: (event: React.MouseEvent) => void;
  className?: string;
};

function Tab({
  item: { value, label, icon: Icon, unsaved = false },
  selected,
  held,
  gone,
  shift,
  movable,
  onSelect,
  onClose,
  onKeyDown,
  onPress,
  onClickCapture,
  className,
}: TabProps) {
  const text = useRef<HTMLSpanElement>(null);
  const strong = selected || held;
  /** 停上去才出现的叉会占掉一截 */
  const closeLater = onClose !== undefined && !selected && !unsaved;
  const cut = useCut(text, label, closeLater ? 32 : 0);
  const keys = [
    onClose && "Delete",
    movable && "Control+Shift+PageUp",
    movable && "Control+Shift+PageDown",
  ];
  return (
    <div
      data-item={value}
      data-current={selected || undefined}
      style={shift ? { translate: `${shift}px` } : undefined}
      onPointerDown={onPress}
      onClickCapture={onClickCapture}
      onMouseDown={(event) => {
        // 不让 Windows 上的中键变成自动滚动
        if (event.button === 1) event.preventDefault();
      }}
      onAuxClick={(event) => {
        if (event.button === 1) onClose?.();
      }}
      className={mergeClasses(
        "group/tab relative w-46 min-w-30 shrink in-[fieldset:disabled]:pointer-events-none!",
        selected && lockedFill,
        tabBox,
        noDrag,
        "has-[[data-tab]:focus-visible]:outline-2 has-[[data-tab]:focus-visible]:-outline-offset-2 has-[[data-tab]:focus-visible]:outline-ui-border-focus",
        held
          ? cx("z-1", dragged)
          : cx(
              selected ? picked : "transition-colors duration-ui-fast",
              !selected && shift === undefined && "hover:bg-ui-bg-hover",
              shift !== undefined &&
                "transition-[translate] duration-ui-fast ease-ui-standard motion-reduce:transition-none",
            ),
        gone && "opacity-50",
        className,
      )}
    >
      <Tooltip label={label} wrap placement="bottom" disabled={!cut || shift !== undefined}>
        <Toolbar.Button
          data-tab=""
          aria-current={selected ? "page" : undefined}
          aria-keyshortcuts={keys.filter(Boolean).join(" ") || undefined}
          onClick={onSelect}
          onKeyDown={onKeyDown}
          // 点按的范围铺满整个标签，焦点描边由外框画
          className={cx(
            tabText,
            "cursor-default outline-none select-none after:absolute after:inset-0",
            onClose ? "pr-2" : "pr-4",
            strong ? "font-ui-medium text-ui-text-primary" : "text-ui-text-secondary",
            lockedText,
          )}
        >
          {Icon && <Icon size={16} className={iconColor(strong)} />}
          <span ref={text} className="min-w-0 flex-1 truncate">
            {label}
          </span>
          {unsaved && <span className="sr-only">，没保存</span>}
        </Toolbar.Button>
      </Tooltip>
      {unsaved && !(held && onClose) && (
        <span
          aria-hidden
          className={cx(
            "flex size-6 shrink-0 items-center justify-center",
            onClose ? "mr-2 group-hover/tab:hidden pointer-coarse:hidden" : "mr-2",
          )}
        >
          <span className="size-2 rounded-ui-full bg-ui-text-secondary in-[fieldset:disabled]:bg-ui-text-disabled forced-colors:bg-[ButtonText]" />
        </span>
      )}
      {onClose && (
        <span
          className={cx(
            "relative z-1 mr-2",
            !held && (unsaved || !selected)
              ? "hidden group-hover/tab:flex pointer-coarse:flex"
              : "flex",
          )}
        >
          <IconButton
            icon={X}
            label={`关闭“${label}”`}
            tooltip={false}
            size="sm"
            // 用键盘的停在标签上按 Delete，不用再多停一次
            tabIndex={-1}
            onClick={onClose}
            // 按在叉上不算拖标签，也不把正文里的焦点拿走
            onPointerDown={(event) => event.stopPropagation()}
            onMouseDown={(event) => event.preventDefault()}
          />
        </span>
      )}
    </div>
  );
}

/** 拖出这一条以后，跟着鼠标的那一个 */
function Ghost({ item: { label, icon: Icon }, at }: { item: DocumentTab; at: Point }) {
  const container = usePopupContainer();
  const frame = container?.current?.getBoundingClientRect();
  return createPortal(
    <div
      aria-hidden
      style={{ translate: `${at.x - (frame?.left ?? 0)}px ${at.y - (frame?.top ?? 0)}px` }}
      className={cx(
        frame ? "absolute" : "fixed",
        "pointer-events-none top-2 left-2 z-50 w-46 bg-ui-bg-raised pr-4 shadow-ui-md forced-colors:border",
        tabBox,
      )}
    >
      <span className={cx(tabText, "font-ui-medium text-ui-text-primary")}>
        {Icon && <Icon size={16} className={iconColor(true)} />}
        <span className="min-w-0 truncate">{label}</span>
      </span>
    </div>,
    container?.current ?? document.body,
  );
}
