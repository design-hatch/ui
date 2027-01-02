"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cx, focusInner, layer, mergeClasses } from "../common/lib.ts";
import { usePointerDrag } from "../common/use-pointer-drag.ts";
import type { TableColumn, TableSort } from "../display/table.tsx";

// 表格 Table 的表头，不单独对外

/** 键盘改列宽，每次多少 */
const STEP = 8;

export type Resize = {
  /** 拖动两列中间的边，moved 是离按下时多远。done 是松手，这时才记下来 */
  move: (left: string, moved: number, done: boolean) => void;
  /** 按了 Esc，放回拖之前的样子 */
  cancel: () => void;
  /** 双击，按内容自动调 */
  fit: (left: string) => void;
};

export type TableHeaderProps<Row> = {
  columns: readonly TableColumn<Row>[];
  sort: TableSort | undefined;
  onSortChange: ((sort: TableSort) => void) | undefined;
  resize: Resize;
  /** 全选的复选框；没有复选框列时是 null */
  select: ReactNode;
  /** 最后一列放行内操作 */
  actions: boolean;
  className: string | undefined;
};

/**
 * 表头的一行。整行只停一次 Tab，←→ 换列，回车或空格排序，Shift 加 ←→ 改这一列右边的边。
 * 全选用 ⌘A，所以表头的复选框不占 Tab
 */
export function TableHeader<Row>({
  columns,
  sort,
  onSortChange,
  resize,
  select,
  actions,
  className,
}: TableHeaderProps<Row>) {
  const row = useRef<HTMLDivElement>(null);
  const buttons = () => [...(row.current?.querySelectorAll<HTMLElement>("[data-head]") ?? [])];
  const [last, setLast] = useState<string>();
  /** 正在拖哪一列右边的边 */
  const [dragging, setDragging] = useState<string | null>(null);
  const canSort = (column: TableColumn<Row>) => Boolean(onSortChange && column.sortable);
  /** Tab 停在哪一列：上次停过的，没有就是正在排序的，再没有就是第一个能排序的 */
  const stop =
    [last, sort?.key]
      .map((key) => columns.find((column) => canSort(column) && column.key === key))
      .find(Boolean) ?? columns.find(canSort);

  const onKeyDown = (event: KeyboardEvent, key: string) => {
    const side = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (side && event.shiftKey) {
      event.preventDefault();
      resize.move(key, side * STEP, true);
      return;
    }
    const all = buttons();
    const at = all.indexOf(event.currentTarget as HTMLElement);
    const to = side ? all[at + side] : { Home: all[0], End: all.at(-1) }[event.key];
    if (!side && !to) return;
    event.preventDefault();
    to?.focus();
  };

  return (
    <div
      ref={row}
      role="row"
      aria-rowindex={1}
      className="grid min-h-10 grid-cols-(--table-columns) items-stretch"
    >
      {select !== null && (
        <div role="columnheader" aria-label="选择" className="flex items-center px-3">
          {select}
        </div>
      )}
      {columns.map((column, index) => {
        const { key, title, align, sortFirst = "asc" } = column;
        const now = sort?.key === key ? sort.direction : undefined;
        const sortable = canSort(column);
        const box = mergeClasses(
          "flex min-h-10 w-full min-w-0 items-center gap-1 rounded-ui-md px-3 text-left text-ui-xs font-ui-medium select-none",
          // 数字靠右时箭头放左边，列名的右边和下面的数字才对得齐
          align === "right" && "flex-row-reverse",
          now ? "text-ui-text-primary" : "text-ui-text-secondary",
          className,
        );
        const text = <span className="truncate">{title}</span>;
        const Arrow = (now ?? sortFirst) === "asc" ? ArrowUp : ArrowDown;
        return (
          <div
            key={key}
            role="columnheader"
            aria-sort={
              sortable
                ? now === "asc"
                  ? "ascending"
                  : now === "desc"
                    ? "descending"
                    : "none"
                : undefined
            }
            className="relative flex min-w-0"
          >
            {sortable ? (
              <button
                type="button"
                data-head={key}
                tabIndex={column === stop ? 0 : -1}
                aria-keyshortcuts={
                  index < columns.length - 1 ? "Shift+ArrowLeft Shift+ArrowRight" : undefined
                }
                onClick={() =>
                  onSortChange?.({
                    key,
                    direction: now === undefined ? sortFirst : now === "asc" ? "desc" : "asc",
                  })
                }
                onFocus={() => setLast(key)}
                onKeyDown={(event) => onKeyDown(event, key)}
                className={cx(
                  box,
                  layer,
                  focusInner,
                  "group/sort cursor-default hover:after:bg-ui-bg-hover active:after:bg-ui-bg-pressed",
                )}
              >
                {text}
                <Arrow
                  size={12}
                  className={cx(
                    "shrink-0",
                    now
                      ? "text-ui-brand-text"
                      : "text-ui-text-disabled opacity-0 group-hover/sort:opacity-100 group-focus-visible/sort:opacity-100",
                  )}
                />
              </button>
            ) : (
              <span className={box}>{text}</span>
            )}
            {index < columns.length - 1 && (
              <Edge
                left={key}
                resize={resize}
                dragging={dragging === key}
                onDraggingChange={(on) => setDragging(on ? key : null)}
              />
            )}
          </div>
        );
      })}
      {actions && (
        <div role="columnheader" className="relative">
          <span className="sr-only">操作</span>
        </div>
      )}
    </div>
  );
}

type EdgeProps = {
  left: string;
  resize: Resize;
  dragging: boolean;
  onDraggingChange: (dragging: boolean) => void;
};

/** 列右边的边，能拖的地方宽 8。平时不露，停上去是一条短线，拖的时候一直通到最后一行 */
function Edge({ left, resize, dragging, onDraggingChange }: EdgeProps) {
  const drag = usePointerDrag<string>({
    instant: true,
    onMove: (key, at, from) => {
      onDraggingChange(true);
      resize.move(key, at.x - from.x, false);
    },
    onDrop: (key, at, from) => {
      onDraggingChange(false);
      // 只是点了一下，没有动过，不算改
      if (at.x === from.x) resize.cancel();
      else resize.move(key, at.x - from.x, true);
    },
    onCancel: () => {
      onDraggingChange(false);
      resize.cancel();
    },
  });
  return (
    <span
      aria-hidden
      onPointerDown={(event) => drag.press(event, left)}
      // 键盘停在表头上时，点一下边不丢焦点
      onMouseDown={(event) => event.preventDefault()}
      onClickCapture={drag.onClickCapture}
      onDoubleClick={() => resize.fit(left)}
      className="group/edge absolute inset-y-0 right-0 z-1 flex w-2 cursor-col-resize touch-none items-center justify-end"
    >
      {/* 拖的时候光标不变，底下的行也不变色。放到最外面，拖出表格也盖得住 */}
      {dragging &&
        createPortal(<div className="fixed inset-0 z-50 cursor-col-resize" />, document.body)}
      <span
        className={cx(
          "border-l-2",
          dragging
            ? "absolute top-0 right-0 h-(--table-line) rounded-ui-full border-ui-border-selected"
            : "h-4 rounded-ui-full border-ui-border-strong opacity-0 group-hover/edge:opacity-100",
        )}
      />
    </span>
  );
}
