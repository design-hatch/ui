"use client";

import {
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { isComposing } from "@/components/ui/lib";
import {
  layoutOf,
  reach,
  rectOf,
  scrollToShow,
  type Shape,
  totalHeight,
  visibleRange,
} from "@/components/ui/parts/list-geometry";
import { commandOf, type ListAction } from "@/components/ui/parts/list-keys";
import {
  allState,
  canSelect,
  clear,
  contextPress,
  follow,
  type Held,
  keep,
  move,
  NO_SELECTION,
  type Order,
  orderOf,
  press,
  sameOrder,
  sameSet,
  type Selection,
  selectAll,
  shownOf,
  toggle,
  toggleAll,
  waitsForRelease,
} from "@/components/ui/parts/selection";
import { findTyped, isTyping, NOTHING_TYPED, typeLetter } from "@/components/ui/parts/typeahead";
import { usePlatform } from "@/components/ui/platform";

// 表格先用着的一份，参数名照共用的 use-collection.ts 的草案。共用的那份进来以后，这个文件删掉。
// 改名、拖动、框选要等它，这里没有

export type CollectionProps = {
  /** 读屏念的名称 */
  label: string;
  selected: ReadonlySet<string>;
  /** 不传就不能选 */
  onSelectedChange?: (selected: ReadonlySet<string>) => void;
  /** 双击、回车。macOS 接了改名时，回车是改名，打开用 ⌘↓ */
  onOpen?: (key: string) => void;
  /** 空格。不接时空格是选上、去掉这一项 */
  onPreview?: (key: string) => void;
  onDelete?: (keys: readonly string[]) => void;
  onCut?: (keys: readonly string[]) => void;
  onCopy?: (keys: readonly string[]) => void;
  onPaste?: () => void;
  /** 已经剪切、还没粘贴的，画成半透明 */
  cut?: ReadonlySet<string>;
};

export type CollectionItem = { key: string; label: string; disabled: boolean };

type Spot = { top: number; view: number };

export function useCollection({
  selected,
  onSelectedChange,
  onOpen,
  onPreview,
  onDelete,
  onCut,
  onCopy,
  onPaste,
  items,
  shape,
  cover = 0,
  root,
  scroller,
}: CollectionProps & {
  items: readonly CollectionItem[];
  shape: Shape;
  /** 吸在顶上的表头有多高 */
  cover?: number;
  /** 最外面一层，事件只在这里接一次 */
  root: RefObject<HTMLElement | null>;
  scroller: RefObject<HTMLElement | null>;
}) {
  const mac = usePlatform() === "mac";
  const layout = useMemo(() => layoutOf(shape, 0, items.length), [shape, items.length]);
  const fresh = useMemo(
    () =>
      orderOf(
        items.map(({ key }) => key),
        new Set(items.filter(({ disabled }) => disabled).map(({ key }) => key)),
      ),
    [items],
  );

  const [state, setState] = useState<{ order: Order; now: Selection }>({
    order: fresh,
    now: { ...NO_SELECTION, keys: selected },
  });
  const order = fresh;
  let { now } = state;
  // 行换了，或者外面改了选中：焦点、连选从哪里算起，都跟着挪
  if (!sameOrder(state.order, fresh) || !sameSet(now.keys, selected)) {
    if (!sameOrder(state.order, fresh)) now = { ...keep(now, state.order, fresh), keys: now.keys };
    if (!sameSet(now.keys, selected)) now = follow(now, selected, fresh);
    setState({ order, now });
  }

  const can = new Set<ListAction>();
  if (onOpen) can.add("open");
  if (onPreview) can.add("preview");
  if (onDelete) can.add("delete");
  if (onCut) can.add("cut");
  if (onCopy) can.add("copy");
  if (onPaste) can.add("paste");

  /** 滚到哪里、露出多高，只在要画的行变了时才重画 */
  const [spot, setSpot] = useState<Spot>({ top: 0, view: 0 });
  const place = useCallback(() => {
    const box = scroller.current;
    if (!box) return;
    const next = { top: box.scrollTop, view: box.clientHeight };
    setSpot((last) => {
      const a = visibleRange(layout, last.top, last.view);
      const b = visibleRange(layout, next.top, next.view);
      return a.from === b.from && a.to === b.to && last.view === next.view ? last : next;
    });
  }, [layout, scroller]);
  useLayoutEffect(() => {
    const box = scroller.current;
    if (!box) return;
    place();
    const observer = new ResizeObserver(place);
    observer.observe(box);
    box.addEventListener("scroll", place, { passive: true });
    return () => {
      observer.disconnect();
      box.removeEventListener("scroll", place);
    };
  }, [place, scroller]);

  const focus = canSelect(order, now.focus)
    ? now.focus
    : (order.keys.find((key) => canSelect(order, key)) ?? null);
  const focusAt = focus === null ? -1 : (order.at.get(focus) ?? -1);
  const { from, to } = visibleRange(layout, spot.top, spot.view);
  const drawn: number[] = [];
  for (let index = from; index < to; index++) drawn.push(index);
  // 焦点那一行滚出去了也留着，不然焦点会掉到页面上
  if (focusAt >= 0 && focusAt < from) drawn.unshift(focusAt);
  else if (focusAt >= to) drawn.push(focusAt);

  /** 键盘移过去的，画出来以后把焦点放上去 */
  const goal = useRef<string | null>(null);
  /** 焦点在某一行上。那一行被删掉时不会有离开的事件，所以自己记着 */
  const held = useRef(false);
  useLayoutEffect(() => {
    const now = document.activeElement;
    const lost =
      now === document.body ||
      (root.current?.contains(now) && now?.matches("[data-key][aria-disabled]"));
    if (held.current && lost) {
      goal.current ??= focus;
      // 一行都没有了，就停到表头上
      if (focus === null)
        root.current?.querySelector<HTMLElement>("[data-head][tabindex='0']")?.focus();
    }
    if (goal.current === null) return;
    const row = root.current?.querySelector<HTMLElement>(
      `[data-key="${CSS.escape(goal.current)}"]`,
    );
    if (!row) return;
    goal.current = null;
    row.focus({ preventScroll: true });
  });

  // 选中以后才变成不能选的，例如断网了，从选中里去掉
  useLayoutEffect(() => {
    const kept = [...selected].filter((key) => !order.disabled.has(key));
    if (kept.length < selected.size) onSelectedChange?.(new Set(kept));
  }, [order, selected, onSelectedChange]);

  const update = (next: Selection) => {
    if (next === now) return;
    if (!onSelectedChange || sameSet(next.keys, now.keys))
      setState({ order, now: { ...next, keys: now.keys } });
    else {
      setState({ order, now: next });
      onSelectedChange(next.keys);
    }
  };
  const show = (key: string) => {
    const box = scroller.current;
    const at = order.at.get(key);
    if (!box || at === undefined) return;
    box.scrollTop = scrollToShow(layout, at, box.scrollTop, box.clientHeight, cover);
  };
  const go = (key: string, held: Held) => {
    goal.current = key;
    update(onSelectedChange ? move(now, key, held, order) : { ...now, focus: key });
    show(key);
  };

  /** 事件落在哪一行。菜单这类浮层里的事件也会传上来，不算；行里的按钮自己管 */
  const rowOf = (event: { target: EventTarget; currentTarget: EventTarget & HTMLElement }) => {
    const target = event.target as Element;
    if (!event.currentTarget.contains(target)) return null;
    const row = target.closest<HTMLElement>("[data-key]");
    if (!row || target.closest("button, a, input, textarea, [data-collection-off]")) return null;
    return row;
  };
  const heldOf = (event: MouseEvent): Held => ({
    toggle: mac ? event.metaKey : event.ctrlKey,
    range: event.shiftKey,
  });
  const typed = useRef(NOTHING_TYPED);
  /** 按下时已经选中了几项，松手才收成一项 */
  const waiting = useRef<string | null>(null);
  const select = (event: MouseEvent, key: string) => {
    if ((event.target as Element).closest("[data-toggle]") && !event.shiftKey)
      update(toggle(now, key, order));
    else update(press(now, key, heldOf(event), order));
  };

  const handlers = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      waiting.current = null;
      const key = rowOf(event)?.dataset["key"];
      // macOS 上 Ctrl 加点按是右键
      if (key === undefined || event.button !== 0 || (mac && event.ctrlKey)) return;
      if (event.shiftKey) event.preventDefault();
      const boxed = (event.target as Element).closest("[data-toggle]");
      // 手指按下可能是要滚动，松开才算
      if (event.pointerType !== "mouse" || (!boxed && waitsForRelease(now, key, heldOf(event))))
        waiting.current = key;
      else select(event, key);
    },
    // 点空白处：取消选中，焦点留在行上。滚动条在 scroller 外面，点它不算
    onMouseDown: (event: MouseEvent<HTMLElement>) => {
      const target = event.target as Element;
      if (!scroller.current?.contains(target)) return;
      // 点不能选的行什么都不做，焦点也不动
      if (target.closest("[data-key][aria-disabled]")) return event.preventDefault();
      if (target.closest("[data-key], [data-collection-off]")) return;
      event.preventDefault();
      if (event.button !== 0) return;
      goal.current = focus;
      setState({ order, now: { ...now } });
      if (onSelectedChange) update(clear(now));
    },
    onClick: (event: MouseEvent<HTMLElement>) => {
      const key = rowOf(event)?.dataset["key"];
      if (key !== undefined && waiting.current === key) select(event, key);
      waiting.current = null;
    },
    onDoubleClick: (event: MouseEvent<HTMLElement>) => {
      const key = rowOf(event)?.dataset["key"];
      if (key === undefined || !canSelect(order, key)) return;
      if (!(event.target as Element).closest("[data-toggle]")) onOpen?.(key);
    },
    onContextMenu: (event: MouseEvent<HTMLElement> & { preventBaseUIHandler?: () => void }) => {
      if (!event.currentTarget.contains(event.target as Node)) return;
      const key = (event.target as Element).closest<HTMLElement>("[data-key]")?.dataset["key"];
      if (key === undefined) return;
      if (canSelect(order, key)) return update(contextPress(now, key, order));
      // 不能选的行没有菜单，不然弹出来的是别的选中项的
      event.preventDefault();
      event.preventBaseUIHandler?.();
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      // 切到别的应用、这一行被删掉，都不算离开
      if (event.relatedTarget || (document.hasFocus() && event.target.isConnected))
        held.current = false;
    },
    onFocus: (event: FocusEvent<HTMLElement>) => {
      held.current = "key" in (event.target as HTMLElement).dataset;
      const key = (event.target as HTMLElement).dataset["key"];
      if (key !== undefined && key !== now.focus && canSelect(order, key))
        setState({ order, now: { ...now, focus: key } });
    },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      const own = (event.target as HTMLElement).dataset["key"];
      if (own === undefined || !event.currentTarget.contains(event.target as Node)) return;
      if (isComposing(event) || focus === null) return;
      const time = event.timeStamp;
      const typing = isTyping(typed.current, time);
      const command = commandOf(event, { mac, can, typing });
      if (!command) return;
      if (command.type === "escape") {
        if (now.keys.size === 0 || !onSelectedChange) return;
        // 先取消选中，再按一次才轮到外面
        event.stopPropagation();
        update(clear(now));
        return;
      }
      event.preventDefault();
      if (command.type === "move") {
        const view = (scroller.current?.clientHeight ?? 0) - cover;
        const next = reach(
          layout,
          focusAt,
          command.to,
          view,
          (index) => !canSelect(order, order.keys[index] ?? null),
        );
        const key = order.keys[next];
        // 左右键在表格里不动
        if (key !== undefined && command.to !== "left" && command.to !== "right")
          go(key, command.held);
      } else if (command.type === "letter") {
        typed.current = typeLetter(typed.current, command.letter, time);
        const labels = items.map(({ label, disabled }) => (disabled ? "" : label));
        const key = order.keys[findTyped(labels, typed.current.text, focusAt)];
        if (key !== undefined) go(key, { toggle: false, range: false });
      } else if (command.type !== "action")
        update(command.type === "toggle" ? toggle(now, focus, order) : selectAll(now, order));
      else if (!event.repeat) {
        const chosen = shownOf(now.keys, order);
        const keys = chosen.length > 0 ? chosen : [focus];
        const { action } = command;
        if (action === "open") onOpen?.(focus);
        else if (action === "preview") onPreview?.(focus);
        else if (action === "delete") onDelete?.(keys);
        else if (action === "cut") onCut?.(keys);
        else if (action === "copy") onCopy?.(keys);
        else if (action === "paste") onPaste?.();
      }
    },
  };

  return {
    /** 接在最外面一层上 */
    handlers,
    /** 接在每一行上 */
    item: (index: number) => {
      const { key = "", disabled = false } = items[index] ?? {};
      const picked = selected.has(key);
      return {
        "data-key": key,
        "data-picked": picked ? "" : undefined,
        tabIndex: disabled ? undefined : key === focus ? 0 : -1,
        "aria-selected": onSelectedChange && !disabled ? picked : undefined,
        "aria-disabled": disabled || undefined,
        style: { top: rectOf(layout, index)?.top, height: layout.height },
      };
    },
    /** 现在要画哪几行 */
    drawn,
    height: totalHeight(layout),
    /** 全选的复选框 */
    all: allState(selected, order),
    toggleAll: () => update(toggleAll(now, order)),
  };
}
