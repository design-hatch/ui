"use client";

import { isComposing } from "@ui/base-web/composing";
import {
  type ClipboardEvent,
  type ComponentProps,
  type CSSProperties,
  type DragEvent,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import {
  indexesIn,
  type Layout,
  layoutOf,
  type PlacedSection,
  reach,
  type Rect,
  rectOf,
  rowNear,
  scrollToStay,
  type Shape,
  totalHeight,
  visibleRange,
  sectionsOf,
} from "./list-geometry.ts";
import { commandOf, type ListAction } from "./list-keys.ts";
import type { Renamed, RenameFieldProps } from "../common/rename-field.tsx";
import {
  allState,
  canSelect,
  catchUp,
  clear,
  contextPress,
  FREE,
  handOver,
  type Held,
  type Hidden,
  keep,
  move,
  NO_SELECTION,
  NOTHING,
  type Order,
  orderOf,
  press,
  sameSet,
  type Selection,
  selectAll,
  shownOf,
  sweep,
  toggle,
  toggleAll,
  UNSEEN,
  waitsForRelease,
} from "./selection.ts";
import { findTyped, isTyping, NOTHING_TYPED, typeLetter } from "./typeahead.ts";
import { useItemDrag } from "./use-item-drag.ts";
import { type Point, usePointerDrag } from "../common/use-pointer-drag.ts";
import {
  type Area,
  areaOf,
  framesOf,
  ownScroller,
  pointIn,
  revealItem,
  scrollersOf,
} from "./visible-area.ts";
import { usePlatform } from "../common/platform.tsx";

export type CollectionItem = {
  /** 不能重复，内容换了也不变。不要用序号，也不要用会跟着改名变的路径 */
  key: string;
  /** 名称，文件带后缀。打字跳转、改名、拖动时跟着光标的都是它 */
  label: string;
  /** 不能选、不能停，方向键跳过它 */
  disabled?: boolean;
  /** 能放东西进去；改名时整个名称都能改 */
  folder?: boolean;
};

/** 表格、树、文件宫格、列表对外的参数里都有这一份 */
export type CollectionProps = {
  /** 读屏念的名称，例如“收件箱” */
  label: string;

  /** 选中的 */
  selected?: ReadonlySet<string>;
  /** 不传就不能选，只能移动焦点和打开 */
  onSelectedChange?: (selected: ReadonlySet<string>) => void;
  /** 能不能选几项 */
  multiple?: boolean;
  /** 点空白处、按 Esc 都不取消选中：选了什么右边就显示什么的传。选中的那一项没有了，会选上旁边的 */
  keepSelected?: boolean;

  /** 双击、⌘O、⌘↓、Windows 的回车；macOS 上不能改名的，回车也是打开 */
  onOpen?: (key: string) => void;
  /** 空格 */
  onPreview?: (key: string) => void;
  /** ⌘⌫、Delete。确认由页面弹 */
  onDelete?: (keys: readonly string[]) => void;

  /** 已经剪切、还没粘贴的，画成半透明 */
  cut?: ReadonlySet<string>;
  /** 按 Esc 取消剪切时，传来的是空的 */
  onCut?: (keys: readonly string[]) => void;
  onCopy?: (keys: readonly string[]) => void;
  /** 粘贴到哪里由页面定：现在的文件夹，或者选中的那个文件夹 */
  onPaste?: () => void;

  /** 传了才能改名。名称不能用时返回原因，框留着接着改。可以是异步的，等的时候框里转圈 */
  onRename?: (key: string, name: string) => Renamed | Promise<Renamed>;
  /** 正在改名的是哪一项。要从外面开始时传，例如菜单里的“重命名”、刚新建的文件夹 */
  renaming?: string | null;
  onRenamingChange?: (key: string | null) => void;
  /** 名称不是文件名，例如会话、项目的标题：整个都能改，什么字符都能写。不传就按文件名，后缀不动 */
  plainNames?: boolean;

  /** 传了才能拖进文件夹。copy 是按着 ⌥（Windows 是 Ctrl）放下的 */
  onMove?: (keys: readonly string[], folder: string, copy: boolean) => void;
  /** 能不能放进去。放进自己已经挡住了；它的下级、它现在就在的文件夹写在这里 */
  canMove?: (keys: readonly string[], folder: string) => boolean;
  /** 从系统里拖来的文件，放在了某个文件夹上。放在别处的归 DropZone。拖来的文件夹读不出内容，只在 skipped 里写名称 */
  onDropFiles?: (files: File[], folder: string, skipped: readonly string[]) => void;
  /** 几处写一样的名字就能互相拖，例如文件宫格和侧边栏的树。不传只能在自己里面拖 */
  dragScope?: string;

  /**
   * 不在列表里的还在不在：收进文件夹的返回那个文件夹的 key，被搜索去掉的返回 true，它们还算选中。
   * 要看数据里还有没有它，不能一直返回 true，不然删掉的也一直选着
   */
  hidden?: Hidden;
};

/** 选中、改名、拖动这一套参数，再加上能铺在最外层的属性：右键菜单套在外面时要用 */
export type CollectionBoxProps = CollectionProps &
  Omit<ComponentProps<"div">, keyof CollectionProps | "children" | "role">;

const OWN: Record<keyof CollectionProps, true> = {
  label: true,
  selected: true,
  onSelectedChange: true,
  multiple: true,
  keepSelected: true,
  onOpen: true,
  onPreview: true,
  onDelete: true,
  cut: true,
  onCut: true,
  onCopy: true,
  onPaste: true,
  onRename: true,
  renaming: true,
  onRenamingChange: true,
  plainNames: true,
  onMove: true,
  canMove: true,
  onDropFiles: true,
  dragScope: true,
  hidden: true,
};

/** 把底座要的和铺到最外层的分开：[底座要的, 其余的] */
export function splitCollection<Props extends CollectionProps>(
  props: Props,
): [CollectionProps, Omit<Props, keyof CollectionProps>] {
  const own: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(props))
    (Object.hasOwn(OWN, name) ? own : rest)[name] = value;
  return [own, rest] as unknown as [CollectionProps, Omit<Props, keyof CollectionProps>];
}

export type CollectionOptions = CollectionProps & {
  /** 现在看得到的每一项，从上到下。用 useMemo 包着 */
  items: readonly CollectionItem[];
  /** 怎么排：行高、间隔、留白；写了 min 是宫格 */
  shape: Shape;
  /** 吸在顶上的表头、分组标题有多高 */
  headerHeight?: number;
  role?: keyof typeof ROLES;
  /** 最外面一层，事件都接在它上面 */
  root: RefObject<HTMLElement | null>;
  /** 放各项的一层，每一项的位置从它的左上角量起。滚动的是它外面的哪一层，自己会找 */
  body: RefObject<HTMLElement | null>;
  /** 树用：← → 先问它。返回 key 就移过去，返回 true 是已经处理了 */
  onArrow?: (to: "left" | "right", key: string) => string | boolean | void;
  /** 树用：拖着东西在一个文件夹上停了 0.7 秒 */
  onLinger?: (folder: string) => void;
};

/** 现在要画的一项 */
export type CollectionRow = {
  index: number;
  key: string;
  /** 铺在这一项最外面的元素上 */
  props: RowProps;
  picked: boolean;
  /** 键盘停在这一项。它的“更多”能用 Tab 走到，别的行不能 */
  active: boolean;
  /** 正拖着东西停在它上面，松手就放进来 */
  dropping: boolean;
  /** 已经剪切，或者正被拖走 */
  faded: boolean;
  /** 正在改名：名称换成 <RenameField {...rename} />，这一项的底换成 bg-ui-brand-muted */
  rename?: RenameFieldProps;
};

type RowProps = {
  "data-key": string;
  "data-picked"?: "";
  "data-drop-key"?: string;
  role: string;
  tabIndex?: number;
  "aria-selected"?: boolean;
  "aria-disabled"?: boolean;
  "aria-rowindex"?: number;
  "aria-posinset"?: number;
  "aria-setsize"?: number;
  /** 这一组的标题，跟着第一项念 */
  "aria-description"?: string;
  draggable?: boolean;
  style: CSSProperties;
};

const ROLES = { grid: "row", listbox: "option", tree: "treeitem" } as const;

// 列表、表格、树、文件宫格共用的操作，和长列表只画看得见的。
// 规则都在不碰界面的文件里，这里只接上 React 和页面。
// 最简单的用法看 list-item.tsx 的 List

/** 这么多以内全部画出来，不看滚到哪里 */
const FEW = 100;
/** 滚这么远才重新算一次要画哪些 */
const STRIDE = 100;
/** 已经选中的再点一次名称，等这么久没有双击就改名 */
const SLOW_CLICK = 500;
/** 切回这个窗口的那一下点击，不当成“再点一次”。单位都是毫秒 */
const WAKE = 300;
/** 菜单、确认框还没收起来时，隔这么久看一眼 */
const SETTLE = 100;

/** 点在这些上面，由它们自己管，不算点这一行 */
const CONTROL =
  "a[href], button, input, select, textarea, label, summary, [contenteditable=true], [role=button], [role=checkbox], [role=switch], [role=slider], [role=combobox]";
/** 正在里面打字 */
const TEXT = "input:not([type=checkbox], [type=radio]), textarea, [contenteditable=true]";
/** 从这里打开的菜单、对话框，见 floating.ts */
const FLOATING = "[data-floating], [data-modal]";
/** 焦点哪里都不在 */
const isNowhere = (element: Element | null) => element === null || element === document.body;
const MODIFIER_KEYS = new Set(["Shift", "Control", "Alt", "Meta", "CapsLock", "Fn"]);
/** 带着 ⌘、Ctrl 按的快捷键里，会移动焦点的只有这几个 */
const MOVES_FOCUS = /^(Arrow|Backspace|Delete)/;

/** 看得出落在哪里的事件。键盘、焦点的没有坐标 */
type Spot = { target: EventTarget | null; clientX?: number; clientY?: number };

/** 框选从哪里开始，那时选中了哪些、有哪些项 */
type Sweep = { from: Point; before: Selection; began: Order; held: Held };

export function useCollection({
  label,
  selected = NOTHING,
  onSelectedChange,
  multiple = true,
  keepSelected = false,
  onOpen,
  onPreview,
  onDelete,
  cut = NOTHING,
  onCut,
  onCopy,
  onPaste,
  onRename,
  renaming,
  onRenamingChange,
  plainNames,
  onMove,
  canMove,
  onDropFiles,
  dragScope,
  hidden,
  items,
  shape,
  headerHeight = 0,
  role = "grid",
  root,
  body,
  onArrow,
  onLinger,
}: CollectionOptions) {
  const mac = usePlatform() === "mac";
  const selectable = onSelectedChange !== undefined;
  const mode = multiple ? "multiple" : "single";
  const order = useMemo(
    () =>
      orderOf(
        items.map(({ key }) => key),
        new Set(items.filter(({ disabled }) => disabled).map(({ key }) => key)),
      ),
    [items],
  );

  // ---------- 选中、焦点。内容或者选中在外面换了，趁这次渲染就改好，不会先画一遍旧的 ----------

  const outside = { selected, order, hidden, keepSelected, selectable };
  const [state, setState] = useState(() => catchUp(UNSEEN, outside));
  const current = catchUp(state, outside);
  if (current !== state) setState(current);
  const { owed, shown } = current;
  const now: Selection = { ...current.spot, keys: owed ?? selected };
  const { keys: picked } = now;

  /** 按 Tab 停在哪一项：上次停的，没有就是选中的第一项，再没有就是第一项 */
  const stop = canSelect(order, now.focus)
    ? now.focus
    : (((picked.size > 0 && order.keys.find((key) => picked.has(key) && canSelect(order, key))) ||
        order.keys.find((key) => canSelect(order, key))) ??
      null);

  const commit = (next: Selection) => {
    const { anchor, end, focus } = next;
    const emits = selectable && !sameSet(next.keys, now.keys);
    const spot = { ...current, spot: { anchor, end, focus } };
    setState(emits ? handOver(spot, next.keys) : spot);
    if (emits) onSelectedChange(next.keys);
  };

  // ---------- 位置和滚动 ----------

  /** 看得见的是哪一段。还没量到时先按一个窗口高算 */
  const [view, setView] = useState<Area>({ top: 0, height: 800, width: 0 });
  const grid = shape.min !== undefined;
  const count = items.length;
  const layout = useMemo(() => layoutOf(shape, view.width, count), [shape, view.width, count]);
  const height = totalHeight(layout);
  /** 宫格要先量到有多宽，才知道一行几个、每一项在哪里 */
  const measured = !grid || view.width > 0;
  const frames = useRef<HTMLElement[]>([]);
  /** 最近一次量到的。area 没有取整，换内容时靠它知道原来看着哪一段、滚的是哪一层 */
  const seen = useRef<{ area: Area; view: Area; scroller: Element | undefined; at: number }>(
    undefined,
  );

  /** sync 是马上画完，不然会先露出一截空白。只能在事件里用 */
  const measure = (sync = false) => {
    const area = body.current && areaOf(body.current, frames.current);
    if (!area) return;
    const [scroller] = scrollersOf(frames.current);
    const next = {
      top: Math.floor(area.top / STRIDE) * STRIDE,
      height: Math.ceil(area.height / STRIDE + 1) * STRIDE,
      // 一行一项的不用知道多宽，窗口变宽时不用重画
      width: grid ? area.width : 0,
    };
    const last = seen.current?.view;
    seen.current = { area, view: next, scroller, at: scroller?.scrollTop ?? 0 };
    if (last?.top === next.top && last.height === next.height && last.width === next.width) return;
    // 宫格变宽变窄时，自己的高度也跟着变。马上画的话，外面几层在同一帧里又变一次，浏览器会报错
    if (sync && last?.width === next.width) flushSync(() => setView(next));
    else setView(next);
  };
  /** 上一次画的 */
  const past = useRef<{ order: Order; layout: Layout }>(undefined);
  // 内容换了，或者重新排过：宫格一行放几个、一项多高变了。正看着的几项都留在原来的地方。
  // 要赶在重新量之前，量过就不知道原来滚到哪里了
  useLayoutEffect(() => {
    if (!past.current || !seen.current || !body.current) return;
    const { order: before, layout: from } = past.current;
    const reflowed = from.columns !== layout.columns || from.height !== layout.height;
    if (before === current.order && !reflowed) return;
    // 原来全放得下的，重新排过也可能要滚了
    const { area: was, at, scroller = scrollersOf(frames.current)[0] } = seen.current;
    const area = areaOf(body.current, frames.current);
    if (!area || !scroller) return;
    const { scrollTop, clientHeight, scrollHeight } = scroller;
    // 量过以后又滚了一点的要算上。内容变短、浏览器自己往回收的不算
    const since = scrollTop + clientHeight < scrollHeight - 1 ? scrollTop - at : 0;
    const top = was.top + since;
    const moved = (index: number) => current.order.at.get(before.keys[index] ?? "");
    const anchor = reflowed ? before.at.get(now.focus ?? "") : undefined;
    const next = scrollToStay(from, layout, moved, top, was.height, headerHeight, anchor);
    if (next === top) return;
    scroller.scrollBy({ top: next - area.top, behavior: "instant" });
    measure();
  }, [current.order, layout]);
  useLayoutEffect(() => {
    if (measured) past.current = { order: current.order, layout };
  });
  // 内容变短，滚到的地方也会跟着变
  useLayoutEffect(measure, [height, grid]);
  useLayoutEffect(() => {
    const [box, outer] = [body.current, root.current];
    if (!box || !outer) return;
    frames.current = framesOf(box);
    latest.current.measure();
    const refresh = () => {
      frames.current = framesOf(box);
      latest.current.measure(true);
    };
    const sizes = new ResizeObserver(refresh);
    for (const frame of frames.current) sizes.observe(frame);
    // 排在列表前面的变高、收起来、拿掉了，列表也跟着挪。装着列表的那几层不看，它们会跟着列表自己变
    const isAhead = (node: Node): node is Element =>
      node instanceof Element &&
      node.compareDocumentPosition(box) === Node.DOCUMENT_POSITION_FOLLOWING;
    const nodes = new MutationObserver((records) => {
      for (const { addedNodes, removedNodes } of records) {
        for (const node of addedNodes) if (isAhead(node)) sizes.observe(node);
        for (const node of removedNodes) if (node instanceof Element) sizes.unobserve(node);
      }
      refresh();
    });
    const edge = frames.current.findLast((frame) => frame.contains(outer)) ?? document.body;
    for (let at = outer; at !== edge && at.parentElement; at = at.parentElement) {
      nodes.observe(at.parentElement, { childList: true });
      for (const one of at.parentElement.children) if (isAhead(one)) sizes.observe(one);
    }
    // 改窗口大小时还没轮到上面那个，宽度变了也能马上画完
    const onResize = () => flushSync(refresh);
    addEventListener("resize", onResize);
    // 滚动的可能是里面这一层，也可能是整个页面
    const onScroll = ({ target }: Event) => {
      if (target instanceof Node && target.contains(box)) latest.current.measure(true);
    };
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      sizes.disconnect();
      nodes.disconnect();
      removeEventListener("resize", onResize);
      document.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [root, body]);

  const show = (key: string, scrollers: readonly Element[] = scrollersOf(frames.current)) => {
    const index = order.at.get(key);
    if (!body.current || index === undefined) return;
    revealItem(body.current, scrollers, layout, index, headerHeight);
    measure();
  };
  // 刚打开、外面换了选中：滚到那一项
  useLayoutEffect(() => {
    const own = measured && shown && body.current && ownScroller(body.current, frames.current);
    if (own) show(shown.key, [own]);
  }, [shown, measured]);

  // ---------- 真的焦点 ----------

  const rowOf = (key: string) =>
    body.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`);
  /** 还没画出来的，或者改名框关掉以后，画完再停过去 */
  const goal = useRef<{ key: string; show?: boolean } | null>(null);
  /** 焦点在这里面，或者从这里去了菜单、对话框。停着的那一项被删掉时没有离开的事件，所以自己记着 */
  const inside = useRef(false);
  /** 外面换选中的时候，焦点在从这里打开的菜单、对话框里：等它们收起来再跟过去 */
  const behind = useRef(false);
  /** 用键盘走过去的一定要看得到描边：带 ⌘、Ctrl、⌥ 的按键，浏览器不当成在用键盘 */
  const focusOn = (element: HTMLElement | null | undefined) =>
    element?.focus({
      preventScroll: true,
      ...(!root.current?.hasAttribute("data-pointer") && { focusVisible: true }),
    });
  const land = (key: string) => {
    const row = rowOf(key);
    if (row) focusOn(row);
    else goal.current = { key };
  };
  /**
   * 在从这里打开的菜单、对话框里。列表自己就放在对话框里时，那个对话框不算。
   * 对话框开着、焦点却哪里都不在的也算：窗口嵌在网页的框里，点了框外面就这样
   */
  const isLayer = (element: Element | null) => {
    const layer = isNowhere(element)
      ? [...document.querySelectorAll("[data-modal][data-open]")].at(-1)
      : element?.closest(FLOATING);
    return !!layer && !layer.contains(root.current);
  };
  /** 停在整个列表上，或者外面滚动的那一层上，不是哪一项 */
  const isAround = (element: Element) =>
    !!root.current?.contains(element) && element.contains(body.current);
  /** 停在别的一项上，不是该停的那一项。正在里面打字的不算 */
  const isElsewhere = (element: Element | null) => {
    const row = element?.closest(TEXT) ? null : element?.closest<HTMLElement>("[data-key]");
    return !!row && !!root.current?.contains(row) && row.dataset["key"] !== stop;
  };
  // 外面换了选中：焦点在列表里的，跟到新选中的那一项
  useLayoutEffect(() => {
    if (!shown || !inside.current || stop === null) return;
    const { activeElement: active } = document;
    behind.current = isLayer(active);
    if (isElsewhere(active)) focusOn(rowOf(stop));
  }, [shown]);
  /** 焦点哪里都不在，是停着的那一项没了；停在整个列表上，是原来空着、现在有了 */
  const recover = () => {
    const { activeElement: active } = document;
    const due = isNowhere(active) ? inside.current : stop !== null && active && isAround(active);
    // 人不在这个窗口里时不把焦点抢过来，切回来再看
    if (due && !isLayer(active) && document.hasFocus())
      focusOn(stop === null ? root.current : rowOf(stop));
  };
  useLayoutEffect(() => {
    const target = goal.current;
    // 改完名就不符合筛选了：不等它，不然它回来时会把焦点从别处抢过来
    if (target && !order.at.has(target.key)) goal.current = null;
    const row = target && rowOf(target.key);
    if (!row) return recover();
    goal.current = null;
    if (target.show) show(target.key);
    focusOn(row);
  });
  // 从菜单、对话框里删掉的、换了选中的，等它们收起来，焦点才掉、才回来
  useEffect(() => {
    const timer = setInterval(() => {
      if (isLayer(document.activeElement)) return;
      clearInterval(timer);
      latest.current.recover();
    }, SETTLE);
    return () => clearInterval(timer);
  }, [current.order, shown]);
  useLayoutEffect(() => {
    if (owed === undefined) return;
    onSelectedChange?.(owed);
    setState((last) => (last.owed === owed ? handOver({ ...last, owed: undefined }, owed) : last));
  }, [owed]);

  useEffect(() => {
    const listening = new AbortController();
    const capture = { capture: true, signal: listening.signal };
    /** 现在用的是鼠标还是键盘，写在根元素上，见 item-look.ts 的 itemFocus */
    const mark = (pointer: boolean) => root.current?.toggleAttribute("data-pointer", pointer);
    addEventListener(
      "pointerdown",
      (event) => {
        mark(true);
        presses.current = [...presses.current.slice(-1), latest.current.keyAt(event)];
      },
      capture,
    );
    addEventListener(
      "keydown",
      ({ key, metaKey, ctrlKey }) => {
        if (MODIFIER_KEYS.has(key)) return;
        if ((metaKey || ctrlKey) && !MOVES_FOCUS.test(key)) return;
        mark(false);
      },
      capture,
    );
    // 人动过了：选中的再没了，可以再替人换一次。读屏替人点的只有 click
    for (const type of ["pointerdown", "keydown", "click"])
      addEventListener(
        type,
        () => setState((last) => (last.replaced ? { ...last, replaced: false } : last)),
        capture,
      );
    // 从菜单、对话框再去了别处，就不归这里管了
    addEventListener(
      "focusin",
      ({ target }) => {
        if (!(target instanceof Element) || root.current?.contains(target)) return;
        if (isLayer(target)) return;
        inside.current = false;
        behind.current = false;
      },
      { signal: listening.signal },
    );
    return () => listening.abort();
  }, [root]);

  // ---------- 改名 ----------

  const [ownRenaming, setOwnRenaming] = useState<string | null>(null);
  const wanted = renaming === undefined ? ownRenaming : renaming;
  const editing = onRename && wanted !== null && canSelect(order, wanted) ? wanted : null;
  const rename = (key: string | null) => {
    setOwnRenaming(key);
    onRenamingChange?.(key);
  };
  /** 上一次画的时候在改哪一项 */
  const edited = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (editing !== null) show(editing);
    // 改到一半它没了，就算不改了，不然它回来时又是改名框。先说要改、数据后到的，还没改过，接着等
    else if (wanted !== null && wanted === edited.current) rename(null);
    edited.current = editing;
  }, [editing]);
  /** 改好了，或者取消了。结果来得晚、已经在改别的一项的，不能把那一项的关掉 */
  const endRename = (key: string) => {
    if (key !== wanted) return;
    // 用键盘结束的，焦点回到这一项；点了别处的不抢
    if (rowOf(key)?.contains(document.activeElement)) goal.current = { key, show: true };
    rename(null);
  };
  /** 点在已经选中的名称上，等着看是不是双击 */
  const slow = useRef<{ key: string; timer?: ReturnType<typeof setTimeout> } | null>(null);
  const stopSlow = () => {
    clearTimeout(slow.current?.timer);
    slow.current = null;
  };
  /** 切回这个窗口是什么时候 */
  const woke = useRef(-WAKE);
  useEffect(() => {
    const listening = new AbortController();
    const { signal } = listening;
    const onFocus = ({ timeStamp }: Event) => {
      woke.current = timeStamp;
      latest.current.recover();
    };
    addEventListener("focus", onFocus, { signal });
    addEventListener("blur", stopSlow, { signal });
    // 等的时候又点了哪里、按了什么键、滚了一下，就不改名了
    for (const type of ["pointerdown", "keydown", "scroll"])
      document.addEventListener(type, stopSlow, { capture: true, passive: true, signal });
    return () => {
      listening.abort();
      stopSlow();
    };
  }, []);
  /** 等够了。还选着它、焦点也还在列表里，才改名 */
  const renameSlowly = (key: string) => {
    const here = root.current?.contains(document.activeElement);
    if (here && editing === null && picked.has(key) && canSelect(order, key)) rename(key);
  };

  // ---------- 拖动 ----------

  const ownScope = useId();
  const drag = useItemDrag({
    scope: dragScope ?? ownScope,
    mac,
    onMove,
    canMove,
    onDropFiles,
    onLinger,
    scrollers: () => scrollersOf(frames.current).slice(0, 1),
  });
  /** 拖着的还剩哪几项。和开始拖时一项都对不上的，是换到了别的文件夹，拖着的都还在 */
  const remaining = (keys: readonly string[], began: Order) =>
    began.keys.some((key) => order.at.has(key))
      ? [...keep({ ...NO_SELECTION, keys: new Set(keys) }, began, order, hidden).keys]
      : keys;
  const draggable = onMove !== undefined || dragScope !== undefined;
  const droppable = onMove !== undefined || onDropFiles !== undefined;

  // ---------- 框选 ----------

  const [band, setBand] = useState<Rect | null>(null);
  const sweeping = usePointerDrag<Sweep>({
    onMove: ({ from, before, began, held }, at) => {
      const box = body.current;
      const area = box && areaOf(box, frames.current);
      if (!area) return;
      const to = pointIn(box, at);
      const clamp = (value: number, last: number) => Math.min(Math.max(value, 0), last);
      const x = clamp(to.x, area.width);
      const y = clamp(to.y, Math.max(height, area.top + area.height));
      const rect = {
        left: Math.min(from.x, x),
        top: Math.min(from.y, y),
        width: Math.abs(from.x - x),
        height: Math.abs(from.y - y),
      };
      setBand(rect);
      const hit = indexesIn(layout, rect).map((index) => order.keys[index] ?? "");
      // 框着的时候有几项没了，原来选中的里面也去掉
      const start = keep(before, began, order, hidden);
      const next = sweep(start, hit, held, order);
      // 一直要选着什么的，什么都没框到就还是原来那几项
      commit(keepSelected && next.keys.size === 0 ? start : next);
    },
    onDrop: () => {
      setBand(null);
      if (now.focus !== null) land(now.focus);
    },
    onCancel: ({ before, began }) => {
      setBand(null);
      commit(keep(before, began, order, hidden));
    },
    scrollers: () => scrollersOf(frames.current).slice(0, 1),
  });

  // ---------- 鼠标 ----------

  /** 一行一项的，点在两行中间的缝里也算点了近的那一行。宫格里项和项之间是空白，能从那里开始框选 */
  const rowInGap = ({ target, clientX, clientY }: Spot) => {
    const box = body.current;
    if (!box || grid || target !== box || clientX === undefined || clientY === undefined)
      return null;
    const index = rowNear(layout, pointIn(box, { x: clientX, y: clientY }).y);
    const row = index === undefined ? null : rowOf(order.keys[index] ?? "");
    const { left = 0, right = 0 } = row?.getBoundingClientRect() ?? {};
    return row && clientX >= left && clientX < right ? row : null;
  };
  /** 事件落在哪里：某一项、空白处，或者不归这里管（返回 null）。菜单这类浮层里的事件也会传上来，不算 */
  const locate = (event: Spot) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target || !root.current?.contains(target)) return null;
    const row = target.closest<HTMLElement>("[data-key]") ?? rowInGap(event);
    const control = target.closest(`${CONTROL}, [data-collection-off]`);
    if (row && root.current.contains(row)) {
      const key = row.dataset["key"] ?? "";
      const own = !control || control.contains(row);
      return { key, row, target, own, box: target.closest("[data-toggle]") !== null };
    }
    const box = body.current;
    if (!box || (control && root.current.contains(control))) return null;
    // 空状态盖在上面，点它就是点空白处
    const empty = target.closest("[data-collection-blank]");
    return empty || target.contains(box) || box.contains(target) ? "blank" : null;
  };
  const keyAt = (event: Spot) => {
    const spot = locate(event);
    return spot && spot !== "blank" ? spot.key : null;
  };
  const heldOf = (event: MouseEvent): Held => ({
    toggle: mac ? event.metaKey : event.ctrlKey,
    range: event.shiftKey,
  });
  /** 最近两下按在哪一项上。都是同一项的才算双击 */
  const presses = useRef<(string | null)[]>([]);
  /** 按下时已经选中了几项，或者是手指按的：松手才算。按在空白处的 key 是 null */
  const waiting = useRef<{ key: string | null } | null>(null);
  const choose = (key: string, held: Held, box: boolean) => {
    if (!canSelect(order, key)) return;
    land(key);
    if (!selectable) commit({ ...now, focus: key });
    else if (box && !held.range) commit(toggle(now, key, order, mode));
    // 从复选框连选的，是在原来的基础上再加
    else commit(press(now, key, { toggle: held.toggle || box, range: held.range }, order, mode));
  };
  /** 点了空白处 */
  const unpick = (held: Held) => {
    if (selectable && !keepSelected && !held.toggle && !held.range) commit(clear(now));
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    waiting.current = null;
    const spot = locate(event);
    if (!spot) return;
    behind.current = false;
    // macOS 上 Ctrl 加点按是右键
    if (event.button !== 0 || (mac && event.ctrlKey)) return;
    const held = heldOf(event);
    const mouse = event.pointerType === "mouse";
    if (spot === "blank") {
      const box = body.current;
      if (!box || onScrollbar(event)) return;
      // 手指按下的可能是要滚动
      if (!mouse) {
        waiting.current = { key: null };
        return;
      }
      const from = pointIn(box, { x: event.clientX, y: event.clientY });
      const last = sectionsOf(layout).at(-1)?.bottom ?? 0;
      if (selectable && multiple && (grid || from.y > last))
        sweeping.press(event, { from, before: now, began: order, held });
      unpick(held);
      return;
    }
    const { key, own, box, target } = spot;
    if (!own) return;
    const again =
      onRename !== undefined &&
      editing === null &&
      picked.size === 1 &&
      picked.has(key) &&
      target.closest("[data-name]") !== null &&
      !(held.toggle || held.range || event.altKey) &&
      root.current?.contains(document.activeElement) &&
      event.timeStamp - woke.current > WAKE;
    if (again) slow.current = { key };
    if (!mouse || (selectable && !box && waitsForRelease(now, key, held)))
      waiting.current = { key };
    else choose(key, held, box);
  };
  const onClick = (event: MouseEvent<HTMLElement>) => {
    const spot = locate(event);
    const pressed = waiting.current;
    waiting.current = null;
    if (spot === "blank" && pressed?.key === null) unpick(heldOf(event));
    if (!spot || spot === "blank" || !spot.own) return;
    const { key, box } = spot;
    // 读屏替人点的只有这一下，没有按下的那一步，detail 是 0
    if (pressed?.key === key || event.detail === 0) choose(key, heldOf(event), box);
    if (slow.current?.key === key && event.detail === 1)
      slow.current.timer = setTimeout(() => latest.current.renameSlowly(key), SLOW_CLICK);
  };
  const onDoubleClick = (event: MouseEvent<HTMLElement>) => {
    const spot = locate(event);
    if (!spot || spot === "blank" || !spot.own || spot.box) return;
    // 第一下点的是别处：点完这一行才挪过来，或者点的是刚收起的菜单
    if (presses.current.some((key) => key !== spot.key)) return;
    if (canSelect(order, spot.key)) onOpen?.(spot.key);
  };
  const onContextMenu = (
    event: MouseEvent<HTMLElement> & { preventBaseUIHandler?: () => void },
  ) => {
    stopSlow();
    const target = event.target as Element;
    if (!selectable || !root.current?.contains(target)) return;
    const spot = locate(event);
    const row = spot && spot !== "blank" ? spot : null;
    // 表头、不能选的一项：菜单是对选中的那几项的，在这里弹出来会删错，就不弹
    const off = target.closest("[data-collection-off]");
    if (row ? !canSelect(order, row.key) : off && root.current.contains(off)) {
      event.preventDefault();
      event.preventBaseUIHandler?.();
      return;
    }
    // 右键先选中再弹菜单；点空白处是当前文件夹的菜单
    if (row) {
      // 手指长按的，焦点还没过来
      if (!row.row.contains(document.activeElement)) land(row.key);
      commit(contextPress(now, row.key, order));
    } else if (!keepSelected) commit(clear(now));
  };

  // ---------- 键盘 ----------

  const typed = useRef(NOTHING_TYPED);
  const can = new Set<ListAction>();
  if (onOpen) can.add("open");
  if (onPreview) can.add("preview");
  if (onRename) can.add("rename");
  if (onDelete) can.add("delete");
  if (onCut) can.add("cut");
  if (onCopy) can.add("copy");
  if (onPaste) can.add("paste");

  const go = (key: string, held: Held) => {
    show(key);
    land(key);
    commit(selectable ? move(now, key, held, order, mode) : { ...now, focus: key });
  };
  /** from 是键盘停在的那一项，还没停过时是 null。返回 false 是没有东西可以打开 */
  const act = (action: ListAction, from: string | null) => {
    const keys = shownOf(picked, order);
    // 选中的优先。什么都没选，但是描边停在一项上的，打开、预览、改名就是它
    const one = from !== null && (keys.length === 0 || picked.has(from)) ? from : keys[0];
    // 会丢东西的只看选中的，不能选的列表才看停在哪里
    const many = keys.length > 0 || selectable ? keys : from === null ? [] : [from];
    if (action === "open" && one === undefined) return false;
    if (action === "paste") onPaste?.();
    else if (action === "open") one !== undefined && onOpen?.(one);
    else if (action === "preview") one !== undefined && onPreview?.(one);
    else if (action === "rename") one !== undefined && keys.length < 2 && rename(one);
    else if (many.length === 0) return true;
    else if (action === "delete") onDelete?.(many);
    else if (action === "cut") onCut?.(many);
    else onCopy?.(many);
    return true;
  };
  /** 一次只退一层。返回 false 是没有可退的，留给外面 */
  const back = () => {
    if (onCut && cut.size > 0) onCut([]);
    else if (selectable && !keepSelected && picked.size > 0) commit(clear(now));
    else return false;
    return true;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || isComposing(event) || target.closest(TEXT)) return;
    const spot = locate(event);
    if (!spot) return;
    const row = spot === "blank" ? null : spot;
    // 停在“更多”这类按钮上时，回车和空格是按它
    if (row && !row.own && (event.key === "Enter" || event.key === " ")) return;
    const from = row && canSelect(order, row.key) ? row.key : stop;
    // 只是点了一下空白处，看不出停在哪里：方向键先停到这一项上，不跳过它
    const fresh = now.focus === null && !(from !== null && picked.has(from));
    const typing = isTyping(typed.current, event.timeStamp);
    const command = commandOf(event, { mac, can, typing });
    if (!command) return;
    if (command.type === "escape") {
      if (!back()) return;
      event.stopPropagation();
      event.preventDefault();
      return;
    }
    if (command.type === "letter") {
      const labels = items.map((item) => (item.disabled ? "" : item.label));
      const next = typeLetter(typed.current, command.letter, event.timeStamp);
      const at = from === null || fresh ? -1 : (order.at.get(from) ?? -1);
      const key = order.keys[findTyped(labels, next.text, at)];
      // 没有对得上的，留给页面的快捷键，例如画布的 V、R、T
      if (key === undefined && !typing) return;
      event.preventDefault();
      typed.current = next;
      if (key !== undefined) go(key, FREE);
      return;
    }
    if (command.type === "move") {
      const { to, held } = command;
      if (from === null) return;
      if (to === "left" || to === "right") {
        const answer = onArrow?.(to, from);
        if (answer) event.preventDefault();
        if (typeof answer === "string") go(answer, held);
        if (answer || !grid) return;
      }
      event.preventDefault();
      const near = to === "up" || to === "down" || to === "left" || to === "right";
      const area = body.current && areaOf(body.current, frames.current);
      const index = reach(
        layout,
        order.at.get(from) ?? 0,
        to,
        (area?.height ?? 0) - headerHeight,
        (at) => !canSelect(order, order.keys[at] ?? null),
      );
      go(fresh && near ? from : (order.keys[index] ?? from), held);
      return;
    }
    if (command.type === "action") {
      // 没有东西可以打开时不拦，应用自己的“打开”才收得到
      if (event.repeat || act(command.action, fresh ? null : from)) event.preventDefault();
      return;
    }
    event.preventDefault();
    if (!selectable) return;
    else if (command.type === "selectAll") multiple && commit(selectAll(now, order));
    else if (from !== null && !event.repeat) commit(toggle(now, from, order, mode));
  };
  /** 从系统的“编辑”菜单里点的，没有按键，只有这个事件 */
  const clipboard = (action: ListAction) => (event: ClipboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || !can.has(action) || !locate(event) || target.closest(TEXT))
      return;
    // 粘贴的是系统里的文件，归页面
    if (action === "paste" && event.clipboardData.files.length > 0) return;
    event.preventDefault();
    act(action, now.focus);
  };

  // ---------- 焦点进出 ----------

  const onFocus = (event: FocusEvent<HTMLElement>) => {
    inside.current = true;
    const target = event.target as HTMLElement;
    // 行里打开的菜单、对话框里的，也会传到这里
    if (!root.current?.contains(target)) return;
    const late = behind.current && isElsewhere(target);
    behind.current = false;
    // 点了空白处、对话框关掉以后回来：转给该停的那一项。在对话框里换了选中的，也不回原来那一项
    if (stop !== null && (late || isAround(target)))
      return rowOf(stop)?.focus({ preventScroll: true });
    const spot = locate(event);
    if (!spot || spot === "blank" || spot.key === now.focus || !canSelect(order, spot.key)) return;
    // 看不到描边的不算停过，见 onKeyDown 的 fresh
    if (spot.key === stop && target === spot.row && !target.matches(":focus-visible")) return;
    commit({ ...now, focus: spot.key });
  };
  const onBlur = ({ relatedTarget }: FocusEvent<HTMLElement>) => {
    // 切到别的应用时焦点还在原处，回来就恢复，不算离开
    if (!document.hasFocus()) return;
    inside.current =
      relatedTarget instanceof Element &&
      (!!root.current?.contains(relatedTarget) || isLayer(relatedTarget));
  };

  const onDragStart = (event: DragEvent<HTMLElement>) => {
    const spot = locate(event);
    if (!spot || spot === "blank") return;
    // 改名框里选中的文字照常拖
    if (spot.target.closest(TEXT)) return;
    // 只有整行能拖，行里的图片、选中的文字不能单独拖走
    if (spot.target !== spot.row) return event.preventDefault();
    waiting.current = null;
    const { key, row } = spot;
    const { label: name = "" } = items[order.at.get(key) ?? -1] ?? {};
    const keys = picked.has(key) ? shownOf(picked, order) : [key];
    drag.start(event, {
      key,
      row,
      label: name,
      keys,
      left: () => latest.current.remaining(keys, order),
    });
  };

  /** 监听器、定时器、异步的结果里用的，每次画完换成新的 */
  const later = { measure, recover, remaining, renameSlowly, endRename, keyAt };
  const latest = useRef(later);
  useLayoutEffect(() => {
    latest.current = later;
  });

  // ---------- 要画的 ----------

  const drawn = useMemo(() => {
    const { from, to } =
      count <= FEW ? { from: 0, to: count } : visibleRange(layout, view.top, view.height);
    const indexes = Array.from({ length: to - from }, (_, step) => from + step);
    // 键盘停着的、正在改名的、正拖着的，滚出去了也留着，不然焦点会丢、拖动会断
    for (const key of [stop, editing, drag.origin]) {
      const at = key === null ? undefined : order.at.get(key);
      if (at !== undefined && (at < from || at >= to) && !indexes.includes(at)) indexes.push(at);
    }
    return indexes.sort((a, b) => a - b);
  }, [count, layout, view.top, view.height, stop, editing, drag.origin, order]);

  const rows = drawn.map((index): CollectionRow => {
    const { key, label: name, disabled = false, folder = false } = items[index] as CollectionItem;
    const isPicked = picked.has(key);
    const isEditing = key === editing;
    const { left, top, width, height: tall } = rectOf(layout, index) as Rect;
    return {
      index,
      key,
      picked: isPicked,
      active: key === stop,
      dropping: key === drag.target,
      faded: cut.has(key) || drag.keys.has(key),
      rename:
        isEditing && onRename
          ? {
              name,
              folder,
              plain: plainNames,
              onSave: (next) => onRename(key, next),
              onClose: () => latest.current.endRename(key),
            }
          : undefined,
      props: {
        "data-key": key,
        "data-picked": isPicked ? "" : undefined,
        "data-drop-key": droppable && folder && !disabled ? key : undefined,
        role: ROLES[role],
        tabIndex: disabled ? undefined : key === stop ? 0 : -1,
        "aria-selected": selectable && !disabled ? isPicked : undefined,
        "aria-disabled": disabled || undefined,
        "aria-rowindex": role === "grid" ? index + 1 : undefined,
        "aria-posinset": role === "listbox" ? index + 1 : undefined,
        "aria-setsize": role === "listbox" ? count : undefined,
        // 改名时不能拖，不然框里选不了字
        draggable: (draggable && !disabled && !isEditing) || undefined,
        style: {
          position: "absolute",
          top,
          height: tall,
          left,
          ...(grid ? { width } : { right: left }),
          // 按 Tab 走过来时浏览器自己会滚，让开吸顶的表头
          scrollMarginTop: headerHeight || undefined,
        },
      },
    };
  });

  return {
    /** 铺在 root 上 */
    root: {
      // 能用脚本停过来，例如对话框的 finalFocus，再转给该停的那一项
      tabIndex: -1,
      // 刚换的选中外面还没传回来，右键菜单要等它，见 context-menu.tsx
      "data-pending": current.sent.length > 0 ? "" : undefined,
      onPointerDown,
      onClick,
      onClickCapture: sweeping.onClickCapture,
      onDoubleClick,
      onContextMenu,
      onKeyDown,
      onFocus,
      onBlur,
      onCopy: clipboard("copy"),
      onCut: clipboard("cut"),
      onPaste: clipboard("paste"),
      onDragStart,
      ...drag.handlers,
    },
    /** 铺在装着每一项的元素上。就是 root 自己时，写在 root 后面 */
    list: {
      role,
      "aria-label": label,
      "aria-multiselectable": (selectable && multiple) || undefined,
      "aria-rowcount": role === "grid" ? count : undefined,
      // 空的列表也要停得上来，才能粘贴
      ...(stop === null && { tabIndex: 0 }),
    },
    /** body 的高度 */
    height,
    /** 现在要画的 */
    rows,
    /** 每一组的标题画在哪里 */
    sections: sectionsOf(layout) as readonly PlacedSection[],
    /** 正在框选时的框 */
    band,
    /** 全选的复选框 */
    get all() {
      return allState(picked, order);
    },
    toggleAll: () => commit(toggleAll(now, order)),
  };
}

/** 点在系统自带的滚动条上 */
function onScrollbar({ target, clientX, clientY }: PointerEvent) {
  const box = target as HTMLElement;
  const { left, top } = box.getBoundingClientRect();
  return (
    clientX > left + box.clientLeft + box.clientWidth ||
    clientY > top + box.clientTop + box.clientHeight
  );
}
