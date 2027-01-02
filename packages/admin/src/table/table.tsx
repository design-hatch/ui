"use client";

import { EllipsisVertical } from "lucide-react";
import {
  type ComponentProps,
  Fragment,
  type ReactNode,
  type Ref,
  useId,
  useLayoutEffect,
  useRef,
} from "react";
import { Checkbox } from "../form/checkbox.tsx";
import { cx, focusInner, layer, layerHover, mergeClasses } from "../common/lib.ts";
import {
  bodyCell,
  BodyRow,
  CellContent,
  DetailRow,
  flattenTree,
  footCell,
  headCell,
  HeaderCell,
  pinnedFill,
  type Pin,
  tableLayout,
  ToggleArrow,
  TreeCell,
  type TreeNode,
} from "../parts/table-parts.tsx";
import { TableScroller } from "../parts/table-scroller.tsx";

export type TableColumn<Row> = {
  key: string;
  title: string;
  /** 宽度，单位像素。至少留一列不写，由它撑满 */
  width?: number;
  /** 撑满的那一列最窄多少，默认 200。放不下时横向滚动 */
  minWidth?: number;
  /** 数字用 right，只放一个复选框的用 center，表头跟着对齐 */
  align?: "left" | "center" | "right";
  /** 这一列说明每行是什么，读屏念别的格子时会先念它。格子里都是复选框这类控件时用 */
  rowHeader?: boolean;
  sortable?: boolean;
  /** 解释这一列是什么，悬停问号时出现 */
  help?: string;
  /** 正按这一列筛选着，表头上标出来 */
  filtered?: boolean;
  /** 表头右边的菜单：DropdownMenu，按钮用 ColumnMenuButton。悬停在表头上、键盘停到时出现，触屏上一直露着 */
  menu?: ReactNode;
  /** 固定在左侧或右侧，横向滚动时不动。固定的列要写 width */
  pin?: "left" | "right";
  /** 这一格放什么，用 table-cells 里的 NameCell、NumberCell 等。没有值时返回 null，会写“—” */
  render: (row: Row) => ReactNode;
  /** 整行在编辑时，这一格换成什么，一般是 sm 的 TextField、SelectField。不写就还是 render 的 */
  edit?: (row: Row) => ReactNode;
  /** 合计行里这一格放什么。有一列写了，才有合计行；第一列一般写“合计” */
  summary?: ReactNode;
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
  /** 每行前面多一个箭头，点开在下面展开详情 */
  expansion?: {
    /** 展开的行，值是 rowKey */
    expanded: ReadonlySet<string>;
    onChange: (expanded: ReadonlySet<string>) => void;
    rowLabel: (row: Row) => string;
    /** 展开以后放什么，字段多时用 columns="auto" 的 DescriptionList */
    render: (row: Row) => ReactNode;
    /** 有的行没有详情时用，返回 false 就没有箭头 */
    canExpand?: (row: Row) => boolean;
  };
  /** 树形：rows 只传第一级，下级从 children 里取。第一列前面出现箭头，按 → ← 也能展开、收起 */
  tree?: {
    /** 没有下级时返回 undefined；有下级但还没取回来时返回空数组 */
    children: (row: Row) => readonly Row[] | undefined;
    expanded: ReadonlySet<string>;
    /** 点开了才去取下级的，在这里取 */
    onChange: (expanded: ReadonlySet<string>) => void;
    rowLabel: (row: Row) => string;
    /** 正在取下级的行 */
    loading?: ReadonlySet<string>;
  };
  /**
   * 整行编辑：哪一行在编辑，值是 rowKey；没有时不传。这一行里的格子换成列的 edit。
   * 在输入框里按回车触发 onSave，按 Esc 触发 onCancel。要等接口的，等的时候传 saving，
   * 回车和 Esc 先不管。只改一格的用 EditCell
   */
  editing?: { key: string; saving?: boolean; onSave: () => void; onCancel: () => void };
  /** 数据多时用 sm（40），带头像和说明时用 lg（56） */
  density?: "md" | "sm" | "lg";
  /** current 是正打开着看的那一条，和勾选的一个底色；disabled 变淡、不能勾选；error 是浅红底 */
  rowState?: (row: Row) => "default" | "current" | "disabled" | "error";
  /** 变了就滚回最上面，一般传页码、筛选和排序拼成的字符串 */
  scrollKey?: string | number;
  /** 正在读取，画几行骨架 */
  loading?: boolean;
  /** 没有数据、没有结果或加载失败时放的 PageState。传了就不画数据行 */
  empty?: ReactNode;
  /**
   * full 通到两边，两端留 24，列表页里用；outline 带线框和圆角，放在留白的页面里；
   * plain 没有线框，两端也不另外留白，放在卡片里用
   */
  variant?: "full" | "outline" | "plain";
  /** 数据下面的一行，一般是分页。要放批量操作栏的用 TableFooter，写在表格外面 */
  footer?: ReactNode;
  className?: string;
  /** head 是每个表头，cell 是每个数据格子，不含勾选和展开那两列 */
  classNames?: { head?: string; cell?: string; footer?: string };
  /** 删掉行以后用来放焦点，见 ConfirmDialog 的 focusAfterConfirm */
  ref?: Ref<HTMLTableElement>;
};

const HEIGHTS = {
  md: "h-ui-table-row",
  sm: "h-ui-table-row-sm",
  lg: "h-ui-table-row-lg",
} as const;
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
  expansion,
  tree,
  editing,
  density = "md",
  rowState,
  scrollKey,
  loading = false,
  empty,
  variant = "full",
  footer,
  className,
  classNames,
  ref,
}: TableProps<Row>) {
  const scroller = useRef<HTMLDivElement>(null);
  const shownKey = useRef(scrollKey);
  useLayoutEffect(() => {
    // 刚打开时不管，页面可能正要滚到原来的地方
    if (shownKey.current === scrollKey) return;
    shownKey.current = scrollKey;
    if (scroller.current) scroller.current.scrollTop = 0;
  }, [scrollKey]);

  const anchor = useRef<string>(undefined);
  const shift = useRef(false);
  const height = HEIGHTS[density];
  /** 列表页里的表格通到板的两边，第一格和最后一格往里让到 24 */
  const wide = variant === "full";
  const selectWidth = selection ? (wide ? 56 : 48) : 0;
  const layout = tableLayout(columns, selectWidth, Boolean(expansion), wide ? 12 : 0);
  const { ordered } = layout;
  // 有表头菜单的，随时可能固定第一列，一开始就用同一种滚动，免得到时重建
  const strip = layout.pinned || columns.some(({ menu }) => menu);
  const edges = wide ? "first:pl-6 last:pr-6" : "";
  const lines: readonly { row: Row; node?: TreeNode }[] = tree
    ? flattenTree(rows, tree.children, (row) => tree.expanded.has(rowKey(row)))
    : rows.map((row) => ({ row }));
  /** 禁用的行不参与勾选，全选和连选都跳过 */
  const selectable = lines
    .filter(({ row }) => rowState?.(row) !== "disabled")
    .map(({ row }) => rowKey(row));
  const picked = selection ? selectable.filter((key) => selection.selected.has(key)).length : 0;
  const colSpan = ordered.length + (selection ? 1 : 0) + (expansion ? 1 : 0);
  const id = useId();
  const showRows = !empty && !loading;
  const showSummary = showRows && columns.some(({ summary }) => summary !== undefined);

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

  const toggle = (set: ReadonlySet<string>, key: string) => {
    const next = new Set(set);
    if (!next.delete(key)) next.add(key);
    return next;
  };

  return (
    <div
      className={mergeClasses(
        "flex min-h-0 min-w-0 flex-col",
        // 固定的表头和列要盖住滚过去的内容，底色和所在的地方一样
        variant === "outline"
          ? "overflow-hidden rounded-ui-md border border-ui-border-default bg-ui-bg-surface ground-ui-surface"
          : "bg-(--ui-ground)",
        className,
      )}
    >
      <TableScroller
        ref={scroller}
        strip={strip}
        contained={Boolean(expansion)}
        padding={{
          scrollPaddingTop: "var(--height-ui-table-head)",
          scrollPaddingBottom: showSummary ? "var(--height-ui-table-row)" : undefined,
          scrollPaddingLeft: layout.leftWidth || undefined,
          scrollPaddingRight: layout.rightWidth || undefined,
        }}
      >
        <table
          ref={ref}
          // 树形的行要念出第几级、展开没有，只有 treegrid 里的行能带这些
          role={tree ? "treegrid" : undefined}
          tabIndex={-1}
          aria-label={label}
          aria-busy={loading || undefined}
          style={{ minWidth: layout.minWidth }}
          className="w-full table-fixed border-separate border-spacing-0 text-left text-ui-md text-ui-text-primary outline-none"
        >
          <colgroup>
            {selection && <col style={{ width: selectWidth }} />}
            {expansion && <col style={{ width: layout.expandWidth }} />}
            {ordered.map(({ key, width }) => (
              <col key={key} style={{ width: key === layout.stretch ? undefined : width }} />
            ))}
          </colgroup>
          {/* 整个表头一起固定。逐格固定的话，缩放比例不是整数时，格子之间会漏出细缝 */}
          <thead className="sticky top-0 z-10">
            <tr>
              {selection && (
                <th
                  style={layout.select.style}
                  className={cx(headCell, wide ? "pl-6" : "pl-4", layout.select.className)}
                >
                  <Checkbox
                    aria-label="选择这一页"
                    checked={picked > 0 && picked === selectable.length}
                    indeterminate={picked > 0 && picked < selectable.length}
                    disabled={!showRows || selectable.length === 0}
                    onCheckedChange={pickPage}
                  />
                </th>
              )}
              {expansion && (
                <th
                  style={layout.expand.style}
                  className={cx(headCell, layout.expand.className || "relative")}
                >
                  <span className="sr-only">详情</span>
                </th>
              )}
              {ordered.map((column, index) => (
                <HeaderCell
                  key={column.key}
                  column={column}
                  sort={sort?.key === column.key ? sort.direction : undefined}
                  onSortChange={onSortChange}
                  inset={cx(
                    index === 0 && !selection && !expansion && wide && "pl-6",
                    index === ordered.length - 1 && wide && "pr-6",
                  )}
                  pin={layout.of(column.key)}
                  className={classNames?.head}
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: LOADING_ROWS }, (_, index) => (
                <tr key={index}>
                  {selection && (
                    <td
                      style={layout.select.style}
                      className={cx(bodyCell, height, edges, fixed(layout.select))}
                    />
                  )}
                  {expansion && (
                    <td
                      style={layout.expand.style}
                      className={cx(bodyCell, height, edges, fixed(layout.expand))}
                    />
                  )}
                  {ordered.map(({ key, align }) => (
                    <td
                      key={key}
                      style={layout.of(key).style}
                      className={cx(bodyCell, height, edges, fixed(layout.of(key)))}
                    >
                      <span
                        className={cx(
                          "block h-3 w-3/5 animate-pulse rounded-ui-sm bg-ui-border-subtle [animation-duration:1.5s] motion-reduce:animate-none forced-colors:border",
                          align === "right" ? "ml-auto" : align === "center" && "mx-auto",
                        )}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            {showRows &&
              lines.map(({ row, node }) => {
                const key = rowKey(row);
                const state = rowState?.(row) ?? "default";
                const checked = selection?.selected.has(key) ?? false;
                const edited = editing?.key === key;
                const open = expansion?.expanded.has(key) ?? false;
                const lit = checked || edited || state === "current";
                const look = lit ? "selected" : state === "error" ? "error" : "plain";
                const detail = expansion && (expansion.canExpand?.(row) ?? true);
                const line = (
                  <BodyRow
                    editing={edited}
                    saving={editing?.saving}
                    onSave={editing?.onSave}
                    onCancel={editing?.onCancel}
                    aria-selected={selection ? checked : undefined}
                    aria-current={state === "current" || undefined}
                    aria-level={node?.level}
                    aria-posinset={node?.position}
                    aria-setsize={node?.siblings}
                    aria-expanded={node?.open}
                    className={cx(
                      "group/row transition-colors duration-ui-fast",
                      state === "disabled" && "opacity-50",
                      ROW[look],
                    )}
                  >
                    {selection && (
                      <td
                        style={layout.select.style}
                        className={cx(
                          bodyCell,
                          height,
                          wide ? "pl-6" : "pl-4",
                          fixed(layout.select, look),
                        )}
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
                    {expansion && (
                      <td
                        style={layout.expand.style}
                        className={cx(bodyCell, height, edges, fixed(layout.expand, look))}
                      >
                        {detail && (
                          <ToggleArrow
                            open={open}
                            label={`${expansion.rowLabel(row)}的详情`}
                            aria-controls={open ? `${id}${key}` : undefined}
                            onToggle={() => expansion.onChange(toggle(expansion.expanded, key))}
                          />
                        )}
                      </td>
                    )}
                    {ordered.map((column, index) => {
                      const content = (
                        <CellContent align={column.align}>
                          {(edited && column.edit ? column.edit : column.render)(row)}
                        </CellContent>
                      );
                      const pin = layout.of(column.key);
                      const Cell = column.rowHeader ? "th" : "td";
                      return (
                        <Cell
                          key={column.key}
                          scope={column.rowHeader ? "row" : undefined}
                          style={pin.style}
                          className={mergeClasses(
                            bodyCell,
                            column.rowHeader && "text-left font-ui-regular",
                            height,
                            edges,
                            fixed(pin, look),
                            classNames?.cell,
                          )}
                        >
                          {tree && node && index === 0 ? (
                            <TreeCell
                              node={node}
                              label={tree.rowLabel(row)}
                              loading={tree.loading?.has(key) ?? false}
                              onToggle={() => tree.onChange(toggle(tree.expanded, key))}
                            >
                              {content}
                            </TreeCell>
                          ) : (
                            content
                          )}
                        </Cell>
                      );
                    })}
                  </BodyRow>
                );
                return (
                  <Fragment key={key}>
                    {line}
                    {detail && (
                      <DetailRow
                        id={`${id}${key}`}
                        open={open}
                        colSpan={colSpan}
                        lead={layout.lead}
                      >
                        {() => expansion.render(row)}
                      </DetailRow>
                    )}
                  </Fragment>
                );
              })}
          </tbody>
          {showSummary && (
            <tfoot className="sticky bottom-0 z-10">
              <tr>
                {selection && (
                  <td
                    style={layout.select.style}
                    className={cx(footCell, height, layout.select.className)}
                  />
                )}
                {expansion && (
                  <td
                    style={layout.expand.style}
                    className={cx(footCell, height, layout.expand.className)}
                  />
                )}
                {ordered.map(({ key, align, summary }, index) => {
                  const Cell = index === 0 ? "th" : "td";
                  return (
                    <Cell
                      key={key}
                      scope={index === 0 ? "row" : undefined}
                      style={layout.of(key).style}
                      className={cx(footCell, height, edges, layout.of(key).className)}
                    >
                      {/* 没有合计的留空，不写“—” */}
                      {summary !== undefined && <CellContent align={align}>{summary}</CellContent>}
                    </Cell>
                  );
                })}
              </tr>
            </tfoot>
          )}
        </table>
        {!loading && empty && (
          <div
            className={cx(
              "flex min-h-72 flex-1 items-center justify-center",
              strip && "sticky left-0 w-[100cqw]",
            )}
          >
            {empty}
          </div>
        )}
      </TableScroller>
      {footer && (
        <div className={mergeClasses("shrink-0 px-4 py-3", classNames?.footer)}>{footer}</div>
      )}
    </div>
  );
}

export type TableFooterProps = {
  /** 一般是 Pagination */
  children: ReactNode;
  /** BulkActionBar：勾选后浮在这一行上边居中，离它 16 */
  bulkActions?: ReactNode;
  className?: string;
};

/** 列表页最下面的一行 TableFooter：通到两边，上面有线。数据换成卡片时也在，所以不放进 Table */
export const TableFooter = ({ children, bulkActions, className }: TableFooterProps) => (
  <div
    className={mergeClasses(
      "relative shrink-0 border-t border-ui-border-default px-6 py-3",
      className,
    )}
  >
    {/* 操作栏收起时还占着这块地方，不能挡住下面的行 */}
    <div className="pointer-events-none absolute bottom-[calc(100%+17px)] left-1/2 z-20 w-max max-w-[calc(100%-32px)] -translate-x-1/2 *:pointer-events-auto">
      {bulkActions}
    </div>
    {children}
  </div>
);

const ROW = {
  plain: "hover:bg-ui-bg-hover",
  selected:
    "bg-(--ui-ground) [--ui-ground:var(--color-ui-bg-selected)] forced-colors:outline forced-colors:-outline-offset-1",
  error: "bg-(--ui-ground) [--ui-ground:var(--color-ui-error-subtle)]",
};
/** 固定的格子盖着下面滚动的内容，自己铺了一层行的底色，悬停的要再叠一遍 */
const FIXED = {
  plain: "group-hover/row:before:bg-ui-bg-hover",
  selected: "forced-colors:before:border-y",
  error: "",
};
const fixed = (pin: Pin, look: keyof typeof FIXED = "plain") =>
  cx(pin.className, pinnedFill(pin, FIXED[look]));

export type ColumnMenuButtonProps = Omit<
  ComponentProps<"button">,
  "title" | "children" | "className"
> & {
  /** 这一列的名称，读屏用 */
  title: string;
};

/** 列头菜单的按钮，当作 DropdownMenu 的 trigger，一起放进 TableColumn 的 menu */
export const ColumnMenuButton = ({ title, ...rest }: ColumnMenuButtonProps) => (
  <button
    type="button"
    aria-label={`“${title}”这一列的操作`}
    {...rest}
    className={cx(
      "flex size-6 items-center justify-center rounded-ui-md text-ui-text-secondary",
      layer,
      layerHover,
      focusInner,
    )}
  >
    <EllipsisVertical size={14} />
  </button>
);
