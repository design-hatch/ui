"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  ChevronsUpDown,
  CircleQuestionMark,
  ListFilter,
} from "lucide-react";
import {
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type SyntheticEvent,
  useLayoutEffect,
  useRef,
} from "react";
import { cx, focusInner, focusOuter, isComposing, mergeClasses } from "../common/lib.ts";
import { Spinner } from "../feedback/spinner.tsx";
import type { TableColumn, TableSort } from "../table/table.tsx";
import { Tooltip } from "../feedback/tooltip.tsx";
import { expandMotion } from "./transitions.ts";

// 表格 Table 里面用的部件，不单独对外

export const headCell =
  "h-ui-table-head border-b border-ui-border-default bg-ui-bg-page p-0 text-ui-sm font-ui-medium text-ui-text-secondary";
export const bodyCell = "border-b border-ui-border-subtle px-3 py-0";
/** 表格下面有合计时用。底色和表头一样 */
export const footCell =
  "border-t border-ui-border-default bg-ui-bg-page px-3 py-0 text-left font-ui-semibold text-ui-text-primary";

/** 没写宽度的那一列默认至少这么宽，再窄就横向滚动 */
const FLEXIBLE = 200;
const EXPAND = 40;

/** 固定的格子贴在哪里。没有固定的是空的 */
export type Place = { className: string; style?: CSSProperties };
const LOOSE: Place = { className: "" };

/** 算好列的顺序、宽度和固定的位置：固定在左侧的排最前，固定在右侧的排最后 */
export function tableLayout<Row>(
  columns: readonly TableColumn<Row>[],
  selectWidth: number,
  expandable: boolean,
  /** 展开列排第一时，左边多让出来的 */
  inset: number,
) {
  const left = columns.filter(({ pin }) => pin === "left");
  const right = columns.filter(({ pin }) => pin === "right");
  const middle = columns.filter(({ pin }) => !pin);
  const pinned = left.length + right.length > 0;
  const expandWidth = expandable ? EXPAND + (selectWidth > 0 ? 0 : inset) : 0;
  const lead = selectWidth + expandWidth;
  const widthOf = ({ width, minWidth = FLEXIBLE }: TableColumn<Row>) => width ?? minWidth;
  const total = (list: readonly TableColumn<Row>[]) => list.reduce((sum, c) => sum + widthOf(c), 0);

  const places = new Map<string, Place>();
  /** 细线画在固定的和滚动的之间，往下多盖 1，压住行和行之间的线 */
  const place = (side: "left" | "right", offset: number, edge: boolean): Place => ({
    className: cx(
      "sticky z-1",
      edge &&
        cx(
          "after:pointer-events-none after:absolute after:top-0 after:-bottom-px after:w-px after:bg-ui-border-default forced-colors:after:bg-[CanvasText]",
          side === "left" ? "after:right-0" : "after:left-0",
        ),
    ),
    style: { [side]: offset },
  });
  let offset = lead;
  for (const [index, column] of left.entries()) {
    places.set(column.key, place("left", offset, index === left.length - 1));
    offset += widthOf(column);
  }
  let end = total(right);
  for (const [index, column] of right.entries()) {
    end -= widthOf(column);
    places.set(column.key, place("right", end, index === 0));
  }
  return {
    ordered: pinned ? [...left, ...middle, ...right] : columns,
    pinned,
    lead,
    expandWidth,
    minWidth: lead + total(columns),
    /** 固定的位置按写好的宽度算，所以总得有一列撑满：都写了宽度时，让中间最后一列来 */
    stretch: pinned && columns.every((c) => c.width) ? middle.at(-1)?.key : undefined,
    leftWidth: left.length > 0 ? offset : 0,
    rightWidth: total(right),
    // 勾选列、展开列跟着左边的固定列一起固定
    select: left.length > 0 ? place("left", 0, false) : LOOSE,
    expand: left.length > 0 ? place("left", selectWidth, false) : LOOSE,
    of: (key: string) => places.get(key) ?? LOOSE,
  };
}

/** 数据行里固定的格子：自己铺一层不透明的底，再叠上这一行的颜色，下面滚动的内容就透不出来 */
export const pinnedFill = (place: Place, state: string) =>
  place !== LOOSE &&
  cx(
    "bg-(--ui-ground) before:absolute before:inset-0 before:-z-1 before:transition-colors before:duration-ui-fast",
    state,
  );

export type CellContentProps = {
  align?: "left" | "center" | "right";
  children: ReactNode;
};

/** 上下居中，超出这一列就省略。没有值时写“—”，不留空 */
export function CellContent({ align = "left", children }: CellContentProps) {
  const empty = children === null || children === undefined || children === "";
  return (
    <div
      className={cx(
        "grid grid-cols-[minmax(0,1fr)] items-center *:max-w-full",
        align === "right"
          ? "justify-items-end"
          : align === "center"
            ? "justify-items-center"
            : "justify-items-start",
      )}
    >
      {empty ? (
        <span className="text-ui-text-tertiary">—</span>
      ) : typeof children === "string" ? (
        <span className="truncate">{children}</span>
      ) : (
        children
      )}
    </div>
  );
}

export type HeaderCellProps<Row> = {
  column: TableColumn<Row>;
  sort?: TableSort["direction"];
  onSortChange?: (sort: TableSort | undefined) => void;
  inset: string;
  place: Place;
  className?: string;
};

export function HeaderCell<Row>({
  column: { key, title, align, sortable, help, filtered, menu },
  sort,
  onSortChange,
  inset,
  place,
  className,
}: HeaderCellProps<Row>) {
  const hasMenu = Boolean(menu);
  const box = cx(
    // 只给读屏念的字要有定位的父级，不然会把页面撑高
    "relative flex h-full w-full items-center gap-1 px-3",
    inset,
    align === "right" ? "justify-end" : align === "center" && "justify-center",
    // 菜单出现时，把长的标题让短一点
    hasMenu &&
      (align === "right"
        ? "group-focus-within/head:pl-8 group-hover/head:pl-8 pointer-coarse:pl-8"
        : "group-focus-within/head:pr-8 group-hover/head:pr-8 pointer-coarse:pr-8"),
  );
  const text = <span className="truncate">{title}</span>;
  const mark = filtered && (
    <>
      <ListFilter size={14} className="shrink-0 text-ui-brand-text" />
      <span className="sr-only">，已筛选</span>
    </>
  );
  const cell = {
    scope: "col",
    style: place.style,
    className: mergeClasses(
      headCell,
      place.className || (hasMenu && "relative"),
      hasMenu && "group/head",
      className,
    ),
  };
  // 放在文字的另一边：数字列靠右，菜单就在左边，标题不会被挤动
  const actions = hasMenu && (
    <span
      className={cx(
        "absolute top-2 flex opacity-0 group-focus-within/head:opacity-100 group-hover/head:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100",
        align === "right" ? "left-1" : "right-1",
      )}
    >
      {menu}
    </span>
  );
  if (!sortable || !onSortChange)
    return (
      <th {...cell}>
        <span className={box}>
          {text}
          {help && <Help title={title}>{help}</Help>}
          {mark}
        </span>
        {actions}
      </th>
    );
  const Arrow = sort === "asc" ? ArrowUp : sort === "desc" ? ArrowDown : ChevronsUpDown;
  const next =
    sort === undefined
      ? { key, direction: "asc" as const }
      : sort === "asc"
        ? { key, direction: "desc" as const }
        : undefined;
  return (
    <th
      {...cell}
      aria-sort={sort === "asc" ? "ascending" : sort === "desc" ? "descending" : "none"}
    >
      <button
        type="button"
        onClick={() => onSortChange(next)}
        className={cx(
          box,
          focusInner,
          "group/sort transition-colors duration-ui-fast hover:bg-ui-bg-hover",
        )}
      >
        {text}
        {help && <Help title={title}>{help}</Help>}
        <Arrow
          size={14}
          className={cx(
            "shrink-0",
            sort
              ? "text-ui-brand-text"
              : "hidden text-ui-text-tertiary group-hover/sort:block group-focus-visible/sort:block",
          )}
        />
        {mark}
      </button>
      {actions}
    </th>
  );
}

const Help = ({ title, children }: { title: string; children: string }) => (
  <Tooltip label={children}>
    <span
      role="img"
      aria-label={`${title}的说明：${children}`}
      className={cx("shrink-0 rounded-ui-full text-ui-text-tertiary", focusOuter)}
    >
      <CircleQuestionMark size={14} />
    </span>
  </Tooltip>
);

export type ToggleArrowProps = {
  open: boolean;
  label: string;
  /** 正在取里面的内容，箭头换成转圈 */
  loading?: boolean;
  onToggle: () => void;
} & Pick<ComponentProps<"button">, "aria-controls" | "onKeyDown">;

/** 展开、收起的箭头 */
export function ToggleArrow({ open, label, loading = false, onToggle, ...rest }: ToggleArrowProps) {
  return (
    <button
      {...rest}
      type="button"
      aria-expanded={open}
      aria-label={loading ? `${label}，正在加载` : label}
      onClick={onToggle}
      className={cx(
        // 图标只有 16，点按的范围往外扩 8
        "relative block shrink-0 rounded-ui-xs text-ui-text-secondary after:absolute after:-inset-2",
        focusOuter,
      )}
    >
      {loading ? (
        <Spinner size={16} tone="neutral" />
      ) : (
        <ChevronRight
          size={16}
          className={cx(
            "motion-safe:transition-[rotate] motion-safe:duration-ui-fast motion-safe:ease-ui-standard",
            open && "rotate-90",
          )}
        />
      )}
    </button>
  );
}

export type DetailRowProps = {
  id: string;
  open: boolean;
  colSpan: number;
  /** 勾选列、展开列占的宽度，详情和第一列的文字对齐 */
  lead: number;
  children: () => ReactNode;
};

/** 一行下面展开的详情。收起时留着空的一行，高度是 0，展开和收起才有得放动效 */
export function DetailRow({ id, open, colSpan, lead, children }: DetailRowProps) {
  return (
    <Collapsible.Root open={open} render={<tr aria-hidden={!open || undefined} />}>
      <td colSpan={colSpan} className="p-0">
        {/* 表格比看得见的宽时，详情不跟着横向滚走 */}
        <div className="sticky left-0 w-[100cqw]">
          <Collapsible.Panel id={id} className={expandMotion}>
            <div
              style={{ paddingLeft: lead + 12 }}
              className="border-b border-ui-border-subtle bg-ui-bg-page py-4 pr-4"
            >
              <OnlyWhenOpen render={children} />
            </div>
          </Collapsible.Panel>
        </div>
      </td>
    </Collapsible.Root>
  );
}

/** 面板打开了才执行，没展开的行不白算，也不会读到还没取回来的内容 */
const OnlyWhenOpen = ({ render }: { render: () => ReactNode }) => render();

export type TreeNode = {
  level: number;
  /** 在同级里排第几，从 1 数 */
  position: number;
  siblings: number;
  /** 没有下级时是 undefined */
  open?: boolean;
};

/** 把树摊成一行一行的，收起的下级不算在内 */
export function flattenTree<Row>(
  rows: readonly Row[],
  children: (row: Row) => readonly Row[] | undefined,
  isOpen: (row: Row) => boolean,
  level = 1,
): { row: Row; node: TreeNode }[] {
  return rows.flatMap((row, index) => {
    const below = children(row);
    const open = below && isOpen(row);
    return [
      { row, node: { level, position: index + 1, siblings: rows.length, open } },
      ...(open ? flattenTree(below, children, isOpen, level + 1) : []),
    ];
  });
}

export type TreeCellProps = {
  node: TreeNode;
  label: string;
  loading: boolean;
  onToggle: () => void;
  children: ReactNode;
};

/** 树形表格的第一列：每一级往里 20，没有下级的也留着箭头的位置 */
export function TreeCell({
  node: { level, open },
  label,
  loading,
  onToggle,
  children,
}: TreeCellProps) {
  return (
    <div className="flex items-center gap-1.5" style={{ paddingLeft: (level - 1) * 20 }}>
      {open === undefined ? (
        <span className="w-4 shrink-0" />
      ) : (
        <ToggleArrow
          data-tree-toggle
          open={open}
          label={`${label}的下级`}
          loading={loading}
          onToggle={onToggle}
          onKeyDown={(event) => treeKeys(event, open, onToggle)}
        />
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** → 展开，已经展开时走到下一个；← 收起，已经收起时回到上级 */
function treeKeys(event: KeyboardEvent<HTMLButtonElement>, open: boolean, onToggle: () => void) {
  const { key, currentTarget } = event;
  if (key !== "ArrowRight" && key !== "ArrowLeft") return;
  event.preventDefault();
  if (open === (key === "ArrowLeft")) {
    onToggle();
    return;
  }
  const row = currentTarget.closest("tr");
  const level = levelOf(row);
  const step = key === "ArrowRight" ? "nextElementSibling" : "previousElementSibling";
  let near = row?.[step];
  while (near) {
    const other = levelOf(near);
    // 往下只在自己的下级里找，往上找第一个级别更高的。没有级别的是展开的详情，跳过
    if (other > 0) {
      if (key === "ArrowRight" && other <= level) return;
      const arrow = near.querySelector<HTMLElement>("[data-tree-toggle]");
      if (arrow && (key === "ArrowRight" || other < level)) {
        arrow.focus();
        return;
      }
    }
    near = near[step];
  }
}

const levelOf = (row?: Element | null) => Number(row?.getAttribute("aria-level"));

/** 能停焦点的，不算收在里面的隐藏输入框 */
const FOCUSABLE =
  "a[href], button:enabled, input:enabled:not([aria-hidden=true]), textarea:enabled, [tabindex]:not([tabindex='-1'])";

export type BodyRowProps = Omit<ComponentProps<"tr">, "ref"> & {
  editing: boolean;
  saving?: boolean;
  onSave?: () => void;
  onCancel?: () => void;
};

/** 数据行。整行在编辑时：焦点进到第一个输入框，回车保存，Esc 取消，退出后回到原来那一格 */
export function BodyRow({ editing, saving, onSave, onCancel, ...rest }: BodyRowProps) {
  const row = useRef<HTMLTableRowElement>(null);
  /** 进入编辑前，焦点在第几格 */
  const from = useRef<number>(undefined);
  const wasEditing = useRef(false);
  useLayoutEffect(() => {
    if (editing === wasEditing.current) return;
    wasEditing.current = editing;
    const cells = [...(row.current?.cells ?? [])];
    // “编辑”“保存”这些按钮换掉以后，焦点会落空。人已经点到别处时不抢
    const lost = document.activeElement === document.body;
    if (editing) {
      const fields = row.current?.querySelectorAll<HTMLElement>(
        "input:enabled:not([aria-hidden=true]):not([type=checkbox]), textarea:enabled, [role=combobox]",
      );
      const first = fields?.[0];
      first?.focus();
      if (first instanceof HTMLInputElement) first.select();
    } else if (lost && from.current !== undefined) {
      cells[from.current]?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    }
  }, [editing]);

  const remember = (event: SyntheticEvent) => {
    const cell = (event.target as Element).closest?.<HTMLTableCellElement>("td, th");
    if (!editing && cell && row.current?.contains(cell)) from.current = cell.cellIndex;
  };
  return (
    <tr
      {...rest}
      ref={row}
      onFocusCapture={remember}
      onClickCapture={remember}
      onKeyDown={(event) => {
        const target = event.target as HTMLElement;
        // 下拉面板不在这一行里，它的按键不归这里管
        if (!editing || event.defaultPrevented || !row.current?.contains(target)) return;
        if (isComposing(event)) return;
        if (event.key === "Escape") {
          event.stopPropagation();
          if (!saving) onCancel?.();
        } else if (
          event.key === "Enter" &&
          target instanceof HTMLInputElement &&
          target.getAttribute("aria-expanded") !== "true"
        ) {
          event.preventDefault();
          // 按住不放时只存一次
          if (!saving && !event.repeat) onSave?.();
        }
      }}
    />
  );
}
