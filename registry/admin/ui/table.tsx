"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown, CircleQuestionMark } from "lucide-react";
import { type ReactNode, type Ref, useLayoutEffect, useRef } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { cx, focusInner, focusOuter } from "@/components/ui/lib";
import { Tooltip } from "@/components/ui/tooltip";

export type TableColumn<Row> = {
  key: string;
  title: string;
  /** 宽度，单位像素。至少留一列不写，由它撑满 */
  width?: number;
  /** 数字用 right，表头跟着右对齐 */
  align?: "left" | "right";
  sortable?: boolean;
  /** 解释这一列是什么，悬停问号时出现 */
  help?: string;
  /** 这一格放什么，用 table-cells 里的 NameCell、PersonCell 等。没有值时返回 null，会写“—” */
  render: (row: Row) => ReactNode;
};

export type TableSort = { key: string; direction: "asc" | "desc" };

export type TableProps<Row> = {
  /** 读屏念的名称，例如“内容列表” */
  label: string;
  columns: readonly TableColumn<Row>[];
  /** 这一页的数据，已经排好序、筛选好 */
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  sort?: TableSort;
  /** 点表头依次是升序、降序、不排序 */
  onSortChange?: (sort: TableSort | undefined) => void;
  /** 传了就能勾选。按住 Shift 会连选中间的行 */
  selection?: {
    /** 选中的行，值是 rowKey。翻页后还留着，要不要清由页面决定 */
    selected: ReadonlySet<string>;
    onChange: (selected: ReadonlySet<string>) => void;
    /** 读屏念的是哪一行，例如行里的名称 */
    rowLabel: (row: Row) => string;
  };
  /** 数据多时用 sm（40），带头像和说明时用 lg（56） */
  density?: "md" | "sm" | "lg";
  /** disabled 变淡、不能勾选；error 是浅红底 */
  rowState?: (row: Row) => "default" | "disabled" | "error";
  /** 变了就滚回最上面，一般传页码、筛选和排序拼成的字符串 */
  scrollKey?: string | number;
  /** 正在读取，画几行骨架 */
  loading?: boolean;
  /** 没有数据、没有结果或加载失败时放的 EmptyState。传了就不画数据行 */
  empty?: ReactNode;
  /** 放在留白页面里时带线框。列表页里通到板的两边，不要线框 */
  framed?: boolean;
  /** 线框里，数据下面的一行，一般是分页 */
  footer?: ReactNode;
  className?: string;
  /** 删掉行以后用来放焦点，见 ConfirmDialog 的 focusAfterConfirm */
  ref?: Ref<HTMLTableElement>;
};

const HEIGHTS = { md: "h-12", sm: "h-10", lg: "h-14" } as const;
/** 撑满的那一列至少这么宽，再窄就横向滚动 */
const FLEXIBLE = 200;
const LOADING_ROWS = 8;

/**
 * 表格 Table：只管怎么显示。排序、分页和筛选由页面或接口做，做完把这一页的数据传进来。
 * 表头固定，数据行在里面滚动，所以外面要有确定的高度，例如 flex-1 min-h-0
 */
export function Table<Row>({
  label,
  columns,
  rows,
  rowKey,
  sort,
  onSortChange,
  selection,
  density = "md",
  rowState,
  scrollKey,
  loading = false,
  empty,
  framed = false,
  footer,
  className,
  ref,
}: TableProps<Row>) {
  const scroller = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
  }, [scrollKey]);

  const anchor = useRef<string>(undefined);
  const shift = useRef(false);
  const height = HEIGHTS[density];
  const selectWidth = framed ? 48 : 56;
  const minWidth =
    columns.reduce((sum, { width }) => sum + (width ?? FLEXIBLE), 0) +
    (selection ? selectWidth : 0);
  const edges = framed ? "" : "first:pl-6 last:pr-6";
  const keys = rows.map(rowKey);
  /** 禁用的行不参与勾选，全选和连选都跳过 */
  const selectable = rows.filter((row) => rowState?.(row) !== "disabled").map(rowKey);
  const picked = selection ? selectable.filter((key) => selection.selected.has(key)).length : 0;
  const showRows = !empty && !loading;

  const pick = (key: string, checked: boolean) => {
    if (!selection) return;
    const from = shift.current && anchor.current ? selectable.indexOf(anchor.current) : -1;
    const at = selectable.indexOf(key);
    const range = from < 0 ? [key] : selectable.slice(Math.min(from, at), Math.max(from, at) + 1);
    const next = new Set(selection.selected);
    for (const item of range) {
      if (checked) next.add(item);
      else next.delete(item);
    }
    anchor.current = key;
    selection.onChange(next);
  };
  const pickPage = (checked: boolean) => {
    if (!selection) return;
    const next = new Set(selection.selected);
    for (const key of selectable) {
      if (checked) next.add(key);
      else next.delete(key);
    }
    selection.onChange(next);
  };

  return (
    <div
      className={cx(
        "flex min-h-0 min-w-0 flex-col bg-ui-bg-surface",
        framed && "overflow-hidden rounded-ui-md border border-ui-border-default",
        className,
      )}
    >
      <div ref={scroller} className="flex min-h-0 flex-1 flex-col overflow-auto">
        <table
          ref={ref}
          tabIndex={-1}
          aria-label={label}
          aria-busy={loading || undefined}
          style={{ minWidth }}
          className="w-full table-fixed border-separate border-spacing-0 text-left text-ui-md text-ui-text-primary outline-none"
        >
          <colgroup>
            {selection && <col style={{ width: selectWidth }} />}
            {columns.map(({ key, width }) => (
              <col key={key} style={{ width }} />
            ))}
          </colgroup>
          {/* 整个表头一起固定。逐格固定的话，缩放比例不是整数时，格子之间会漏出细缝 */}
          <thead className="sticky top-0 z-10">
            <tr>
              {selection && (
                <th className={cx(headCell, framed ? "pl-4" : "pl-6")}>
                  <Checkbox
                    aria-label="选择这一页"
                    checked={picked > 0 && picked === selectable.length}
                    indeterminate={picked > 0 && picked < selectable.length}
                    disabled={!showRows || selectable.length === 0}
                    onCheckedChange={pickPage}
                  />
                </th>
              )}
              {columns.map((column, index) => (
                <HeaderCell
                  key={column.key}
                  column={column}
                  sort={sort?.key === column.key ? sort.direction : undefined}
                  onSortChange={onSortChange}
                  inset={cx(
                    index === 0 && !selection && !framed && "pl-6",
                    index === columns.length - 1 && !framed && "pr-6",
                  )}
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: LOADING_ROWS }, (_, index) => (
                <tr key={index}>
                  {selection && <td className={cx(bodyCell, height, edges)} />}
                  {columns.map(({ key, align }) => (
                    <td key={key} className={cx(bodyCell, height, edges)}>
                      <span
                        className={cx(
                          "block h-3 w-3/5 animate-pulse rounded-ui-sm bg-ui-border-subtle [animation-duration:1.5s] motion-reduce:animate-none",
                          align === "right" && "ml-auto",
                        )}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            {showRows &&
              rows.map((row, index) => {
                const key = keys[index] ?? "";
                const state = rowState?.(row) ?? "default";
                const checked = selection?.selected.has(key) ?? false;
                return (
                  <tr
                    key={key}
                    aria-selected={selection ? checked : undefined}
                    className={cx(
                      "group/row transition-colors duration-ui-fast",
                      state === "disabled" && "opacity-50",
                      checked
                        ? "bg-ui-bg-selected"
                        : state === "error"
                          ? "bg-ui-error-subtle"
                          : "hover:bg-ui-bg-hover",
                    )}
                  >
                    {selection && (
                      <td
                        className={cx(bodyCell, height, framed ? "pl-4" : "pl-6")}
                        // Shift 连选时不选中文字
                        onMouseDown={(event) => event.shiftKey && event.preventDefault()}
                        onKeyDownCapture={(event) => {
                          shift.current = event.shiftKey;
                        }}
                        onClickCapture={(event) => {
                          // 键盘按空格也会触发点击，这时看按键时的 Shift
                          if (event.detail > 0) shift.current = event.shiftKey;
                        }}
                      >
                        <Checkbox
                          aria-label={`选择 ${selection.rowLabel(row)}`}
                          checked={checked}
                          disabled={state === "disabled"}
                          onCheckedChange={(next) => pick(key, next)}
                        />
                      </td>
                    )}
                    {columns.map((column) => (
                      <td key={column.key} className={cx(bodyCell, height, edges)}>
                        <CellContent align={column.align}>{column.render(row)}</CellContent>
                      </td>
                    ))}
                  </tr>
                );
              })}
          </tbody>
        </table>
        {!loading && empty && (
          <div className="flex min-h-72 flex-1 items-center justify-center">{empty}</div>
        )}
      </div>
      {footer && <div className="shrink-0 px-4 py-3">{footer}</div>}
    </div>
  );
}

const headCell =
  "h-10 border-b border-ui-border-default bg-ui-bg-page p-0 text-ui-sm font-medium text-ui-text-secondary";
const bodyCell = "border-b border-ui-border-subtle px-3 py-0";

/** 上下居中，超出这一列就省略。没有值时写“—”，不留空 */
function CellContent({
  align = "left",
  children,
}: {
  align?: "left" | "right";
  children: ReactNode;
}) {
  const empty = children === null || children === undefined || children === "";
  return (
    <div
      className={cx(
        "grid grid-cols-[minmax(0,1fr)] items-center *:max-w-full",
        align === "right" ? "justify-items-end" : "justify-items-start",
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

function HeaderCell<Row>({
  column: { key, title, align, sortable, help },
  sort,
  onSortChange,
  inset,
}: {
  column: TableColumn<Row>;
  sort?: TableSort["direction"];
  onSortChange?: (sort: TableSort | undefined) => void;
  inset: string;
}) {
  const box = cx(
    "flex h-full w-full items-center gap-1 px-3",
    inset,
    align === "right" && "justify-end",
  );
  const text = <span className="truncate">{title}</span>;
  if (!sortable || !onSortChange)
    return (
      <th scope="col" className={headCell}>
        <span className={box}>
          {text}
          {help && <Help title={title}>{help}</Help>}
        </span>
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
      scope="col"
      aria-sort={sort === "asc" ? "ascending" : sort === "desc" ? "descending" : "none"}
      className={headCell}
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
      </button>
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
