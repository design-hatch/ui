"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  use,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Avatar } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { contentSelected, cx, type IconComponent, layer } from "@/components/ui/lib";
import { CheckMark } from "@/components/ui/parts/check-mark";
import { FileLabel } from "@/components/ui/parts/file-label";
import { itemActions, itemDrop, itemFocus, itemPicked } from "@/components/ui/parts/item-look";
import { RenameField, type RenameFieldProps } from "@/components/ui/parts/rename-field";
import { SelectionBand } from "@/components/ui/parts/selection-band";
import {
  columnWidths,
  dragColumns,
  fitColumn,
  holdColumns,
  stretchOf,
} from "@/components/ui/parts/table-columns";
import { type Resize, TableHeader } from "@/components/ui/parts/table-header";
import {
  type CollectionProps,
  splitCollection,
  useCollection,
} from "@/components/ui/parts/use-collection";
import { ScrollArea } from "@/components/ui/scroll-bar";
import { SkeletonBlock } from "@/components/ui/skeleton";
import { Tooltip } from "@/components/ui/tooltip";

export type TableColumn<Row> = {
  key: string;
  title: string;
  /** 宽度，单位像素。名称这一列不写，由它撑满 */
  width?: number;
  /** 窗口变窄、拖列宽时最窄多少，默认 64，名称是 160。时间这类截断了就看不懂的，写上它要多宽 */
  minWidth?: number;
  /** 数字用 right，表头跟着对齐 */
  align?: "left" | "right";
  /** 时间、大小这类：用数字字体，颜色浅一点 */
  numeric?: boolean;
  sortable?: boolean;
  /** 第一次点表头按什么排，默认 asc。时间、大小一般先看新的、大的，写 desc */
  sortFirst?: "asc" | "desc";
  /** 次要的列，表格变窄时从后往前先藏。都放不下时，不标的也会从后往前藏，名称一直留着 */
  minor?: boolean;
  /** 这一格放什么：NameCell、PersonCell、Tag，或者一段字。没有值时返回 null，会写“—” */
  render: (row: Row) => ReactNode;
};

export type TableSort = { key: string; direction: "asc" | "desc" };
/** 拖过的列各多宽，键是列的 key。没拖过的不在里面 */
export type TableWidths = Readonly<Record<string, number>>;

export type TableProps<Row> = CollectionProps & {
  columns: readonly TableColumn<Row>[];
  /** 全部数据，已经排好序、筛选好。几千行也直接传，只画看得见的 */
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  /** 这一行的名称，文件带后缀：打字跳转、改名、拖动时跟着光标的都是它。和名称那一列写的一样 */
  rowLabel: (row: Row) => string;
  /**
   * 不能选、不能打开的行，例如离线时还没下载的。返回原因，停上去时用文字提示写出来；
   * 只返回 true 就没有提示。全选、连选都会跳过它，也没有行内操作和右键菜单
   */
  rowDisabled?: (row: Row) => boolean | string;
  /** 是不是文件夹：能把东西拖进去，改名时整个名称都能改 */
  rowFolder?: (row: Row) => boolean;
  sort?: TableSort;
  /** 点表头，升序、降序来回换。排序由页面做，做完把新的 rows 传进来 */
  onSortChange?: (sort: TableSort) => void;
  /** 前面有没有复选框列，默认能选几项就有。复选框和点行是同一份选中 */
  checkboxes?: boolean;
  /** 每行最后的操作，一般是 size="sm" 的 IconButton“更多”。鼠标移上去、键盘停到这一行时才出现 */
  actions?: (row: Row) => ReactNode;
  /** 内容很多时用 sm：一行 36，平时 44 */
  density?: "md" | "sm";
  /** 拖过的列宽，要记住时传。不传就自己管，关掉就没了 */
  widths?: TableWidths;
  /** 松手以后叫一次，双击按内容调好时也叫 */
  onWidthsChange?: (widths: TableWidths) => void;
  /** 首次加载，画骨架，最多 8 行。刷新时不要传，留着旧内容 */
  loading?: boolean;
  /** 没有数据时放什么，默认是小的 EmptyState */
  empty?: ReactNode;
  /** 铺满一张白卡片时传：四周留白，滚动条贴着卡片的边 */
  inset?: boolean;
  /** 只用来排布，例如 min-h-0 flex-1。高度定了，行才在里面滚动，表头不动 */
  className?: string;
} & Omit<ComponentProps<"div">, keyof CollectionProps | "children" | "role">;

/** 名称那一格要知道的：是不是文件夹，是不是正在改名 */
const NameContext = createContext<{ folder?: boolean; rename?: RenameFieldProps }>({});

const HEIGHTS = { md: 44, sm: 36 } as const;
const HEADER = 40;
const GAP = 2;
/** 铺满卡片时，上面和两边留多少 */
const TOP = 4;
const SIDE = 8;
const SELECT = 40;
const ACTIONS = 48;
/** 骨架画满表格，最多这么多行；没定高度时画 3 行 */
const LOADING_ROWS = 8;
const LOADING_MIN = 3;
/** 骨架里名称的条多宽，三行一轮 */
const LOADING_NAMES = ["w-40", "w-50", "w-30"] as const;
/** 小的 EmptyState 有多高 */
const EMPTY = 160;

/**
 * 表格 Table：表头固定，行在下面滚动。选中、方向键、改名、拖动和列表、树是同一套，见 parts/use-collection.ts 的 CollectionProps。
 * 右键菜单套在外面，打开时选中已经改好：<ContextMenu …><Table … /></ContextMenu>
 */
export function Table<Row>({
  columns,
  rows,
  rowKey,
  rowLabel,
  rowDisabled,
  rowFolder,
  sort,
  onSortChange,
  checkboxes = true,
  actions,
  density = "md",
  widths: controlled,
  onWidthsChange,
  loading = false,
  empty,
  inset = false,
  className,
  ref,
  ...props
}: TableProps<Row>) {
  const [options, rest] = splitCollection(props);
  const { onSelectedChange, multiple = true } = options;
  const height = HEIGHTS[density];
  const boxes = checkboxes && multiple && onSelectedChange !== undefined;
  const side = inset ? SIDE : 0;
  /** 吸在顶上的有多高 */
  const cover = HEADER + (inset ? TOP : 0);
  const box = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => box.current as HTMLDivElement, []);
  const viewport = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  const items = useMemo(
    () =>
      (loading ? [] : rows).map((row) => ({
        key: rowKey(row),
        label: rowLabel(row),
        disabled: Boolean(rowDisabled?.(row)),
        folder: rowFolder?.(row) ?? false,
      })),
    [loading, rows, rowKey, rowLabel, rowDisabled, rowFolder],
  );
  const shape = useMemo(
    () => ({ height, gap: GAP, top: cover + GAP, side, bottom: side }),
    [height, cover, side],
  );
  const collection = useCollection({ ...options, items, shape, cover, root: box, body });
  const filled = items.length > 0;

  const [ownWidths, setOwnWidths] = useState<TableWidths>({});
  const widths = controlled ?? ownWidths;
  /** 放不下、藏起来的列 */
  const [folded, setFolded] = useState("");
  const gone = new Set(folded.split("\n"));
  const shown = columns.filter(({ key }) => !gone.has(key));
  const stretch = stretchOf(columns);
  const sides = side * 2 + (boxes ? SELECT : 0) + (actions ? ACTIONS : 0);

  /** 现在各列多宽。拖的时候只改 CSS 变量，行不用重画 */
  const measure = (dragged: TableWidths) =>
    columnWidths(columns, (grid.current?.clientWidth ?? 0) - sides, dragged);
  const place = (dragged: TableWidths) => {
    // 藏着的时候量不出来，等看得见再算
    if (!grid.current?.clientWidth) return;
    const now = measure(dragged);
    const list = now.map(({ key, width }) => (key === stretch ? "minmax(0,1fr)" : `${width}px`));
    box.current?.style.setProperty(
      "--table-columns",
      [boxes && `${SELECT}px`, ...list, actions && `${ACTIONS}px`].filter(Boolean).join(" "),
    );
    const keys = new Set(now.map(({ key }) => key));
    setFolded(
      columns
        .filter(({ key }) => !keys.has(key))
        .map(({ key }) => key)
        .join("\n"),
    );
  };
  /** 正在拖的宽度。拖着的时候数据更新了，重画也照着它放，不跳回去 */
  const moving = useRef<TableWidths | null>(null);
  const latest = useRef(() => {});
  useLayoutEffect(() => {
    latest.current = () => place(moving.current ?? widths);
    latest.current();
  });
  useLayoutEffect(() => {
    if (!grid.current) return;
    const observer = new ResizeObserver(() => latest.current());
    observer.observe(grid.current);
    return () => observer.disconnect();
  }, []);

  const changeWidths = (next: TableWidths) => {
    setOwnWidths(next);
    onWidthsChange?.(next);
  };
  const resize: Resize = {
    move: (left, moved, done) => {
      const now = measure(widths);
      const next = {
        ...holdColumns(columns, now, widths),
        ...dragColumns(columns, now, left, moved),
      };
      moving.current = done ? null : next;
      if (done) return changeWidths(next);
      const { scrollTop = 0, clientHeight = 0 } = viewport.current ?? {};
      const end = Math.min(clientHeight, collection.height - scrollTop - (inset ? SIDE : 0));
      box.current?.style.setProperty("--table-line", `${end - (inset ? TOP : 0)}px`);
      place(next);
    },
    cancel: () => {
      moving.current = null;
      place(widths);
    },
    fit: (left) => {
      // 名称本来就撑满剩下的，双击它右边的边，调的是右边那一列
      const key =
        left === stretch ? shown[shown.findIndex((item) => item.key === left) + 1]?.key : left;
      if (key === undefined) return;
      const now = measure(widths);
      changeWidths({
        ...holdColumns(columns, now, widths),
        [key]: fitColumn(columns, now, key, contentWidth(box.current, key)),
      });
    },
  };

  /** 点了表头以后让读屏念一句。一打开就排好的不念 */
  const [spoken, setSpoken] = useState("");
  const changeSort = (next: TableSort) => {
    const title = columns.find(({ key }) => key === next.key)?.title ?? "";
    setSpoken(`按${title}${next.direction === "asc" ? "升序" : "降序"}排列`);
    onSortChange?.(next);
  };

  const line = "grid grid-cols-(--table-columns) rounded-ui-md text-ui-sm";
  return (
    <div
      ref={box}
      // 先改好选中，外面的右键菜单再打开
      {...mergeProps<"div">(rest, collection.root)}
      // isolate：表头的层级只在表格里面算，不盖住外面的放置区
      className={cx("group/table relative isolate flex min-w-0 flex-col outline-none", className)}
    >
      <span role="status" className="sr-only">
        {loading ? "正在加载" : spoken}
      </span>
      <ScrollArea
        className="min-h-0 flex-1"
        coverTop={cover}
        focusable={false}
        viewportRef={viewport}
      >
        <div
          ref={grid}
          {...collection.list}
          aria-busy={loading || undefined}
          // 表头也算一行
          aria-rowcount={loading ? undefined : items.length + 1}
          className={cx("relative outline-none", inset && "px-2")}
          style={{
            height: filled
              ? collection.height
              : cover + (loading ? LOADING_MIN * (height + GAP) : EMPTY),
          }}
        >
          <div
            role="rowgroup"
            data-collection-off
            // 用鼠标点了排序、全选，焦点还给表格，方向键、删除键接着能用。键盘走到表头的不动。
            // 拖列边的已经自己拦下了
            onMouseDown={(event) => {
              if (event.defaultPrevented || event.button !== 0) return;
              event.preventDefault();
              box.current?.focus({ preventScroll: true });
            }}
            className={cx(
              "sticky top-0 z-10 rounded-t-[inherit] bg-ui-bg-surface",
              inset && "-mx-2 px-2 pt-1",
            )}
          >
            <TableHeader
              columns={shown}
              sort={sort}
              onSortChange={onSortChange && changeSort}
              resize={resize}
              actions={actions !== undefined}
              select={
                boxes ? (
                  <Checkbox
                    aria-label="全选"
                    tabIndex={-1}
                    checked={collection.all === "all"}
                    indeterminate={collection.all === "some"}
                    onCheckedChange={collection.toggleAll}
                  />
                ) : null
              }
            />
            {/* 表头下面的线，行滚到它下面以后才出现 */}
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 border-b border-ui-border-default opacity-0 in-data-overflow-y-start:opacity-100"
            />
          </div>
          <div
            ref={body}
            role="rowgroup"
            className="absolute inset-x-0 top-0"
            style={{ height: filled ? collection.height : 0 }}
          >
            {collection.rows.map((row) => {
              const data = rows[row.index];
              const item = items[row.index];
              if (data === undefined || !item) return null;
              const { disabled, folder } = item;
              const picked = row.picked && !disabled;
              const reason = disabled ? rowDisabled?.(data) : undefined;
              const content = (
                <div
                  key={row.key}
                  {...row.props}
                  data-picked={picked ? "" : undefined}
                  aria-rowindex={row.index + 2}
                  // 不能用的行没有菜单，不然弹出来的是别的选中项的
                  onContextMenu={
                    disabled
                      ? (event) => {
                          event.preventDefault();
                          event.stopPropagation();
                        }
                      : undefined
                  }
                  className={cx(
                    layer,
                    line,
                    "group/item cursor-default select-none",
                    itemFocus,
                    itemPicked,
                    row.dropping
                      ? itemDrop
                      : row.rename
                        ? "bg-ui-brand-muted"
                        : picked
                          ? contentSelected
                          : !disabled && "hover:after:bg-ui-bg-hover",
                    row.faded && "opacity-50",
                    disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
                  )}
                >
                  {boxes && (
                    <span role="gridcell" data-toggle className="flex items-center px-3">
                      <CheckMark checked={picked} disabled={disabled} />
                    </span>
                  )}
                  {shown.map((column) => {
                    const value = column.render(data);
                    const blank = value === null || value === undefined || value === "";
                    const named = column.key === stretch;
                    const text = typeof value === "string" || typeof value === "number";
                    const cell = (
                      <span
                        key={column.key}
                        role={named ? "rowheader" : "gridcell"}
                        data-column={column.key}
                        className={cx(
                          "flex min-w-0 items-center gap-2 overflow-hidden px-3",
                          column.align === "right" && "justify-end",
                          // 文字已经换成禁用色，标签、头像这些有颜色的再变淡
                          disabled && "*:not-data-plain:opacity-50",
                          column.numeric &&
                            cx("font-ui-number", !disabled && "text-ui-text-secondary"),
                        )}
                      >
                        {named && text ? (
                          <NameCell>{String(value)}</NameCell>
                        ) : blank ? (
                          <span
                            data-plain
                            className={disabled ? undefined : "text-ui-text-tertiary"}
                          >
                            —
                          </span>
                        ) : text ? (
                          <span data-plain className="truncate">
                            {value}
                          </span>
                        ) : (
                          value
                        )}
                        {/* 键盘停不到这一行，原因写给读屏 */}
                        {named && typeof reason === "string" && (
                          <span data-plain className="sr-only">
                            {reason}
                          </span>
                        )}
                      </span>
                    );
                    return named ? (
                      <NameContext key={column.key} value={{ folder, rename: row.rename }}>
                        {cell}
                      </NameContext>
                    ) : (
                      cell
                    );
                  })}
                  {actions && (
                    <span
                      role="gridcell"
                      data-collection-off
                      className={cx("flex items-center justify-end px-3", itemActions(row.active))}
                    >
                      {!disabled && actions(data)}
                    </span>
                  )}
                </div>
              );
              return typeof reason === "string" ? (
                <Tooltip key={row.key} label={reason}>
                  {content}
                </Tooltip>
              ) : (
                content
              );
            })}
            {collection.band && <SelectionBand rect={collection.band} />}
          </div>
        </div>
      </ScrollArea>
      {/* 骨架、空状态盖在表头下面的整块地方，表格多高就占多高 */}
      {!filled && (
        <div
          // 点在这里也算点空白处
          data-collection-blank
          className={cx(
            "absolute bottom-0 overflow-hidden",
            inset ? "inset-x-2 after:bottom-2" : "inset-x-0 after:bottom-0",
            // 空的表格也能停上来粘贴。描边画在这里，画在外面会被表头盖住一截
            "after:pointer-events-none after:absolute after:inset-x-0 after:top-0 after:rounded-ui-md after:-outline-offset-2 after:outline-ui-border-focus not-in-data-pointer:group-focus-visible/table:after:outline-2 not-in-data-pointer:group-has-[[role=grid]:focus-visible]/table:after:outline-2",
          )}
          style={{ top: cover }}
        >
          {loading ? (
            Array.from({ length: LOADING_ROWS }, (_, index) => (
              <div
                key={index}
                aria-hidden
                className={cx("absolute inset-x-0", line)}
                style={{ top: GAP + index * (height + GAP), height }}
              >
                {boxes && (
                  <span className="flex items-center px-3">
                    <SkeletonBlock className="size-4 rounded-ui-sm" />
                  </span>
                )}
                {shown.map(({ key, align, width = 0 }) => (
                  <span
                    key={key}
                    className={cx(
                      "flex min-w-0 items-center gap-2 px-3",
                      align === "right" && "justify-end",
                    )}
                  >
                    {key === stretch ? (
                      <>
                        <SkeletonBlock className="size-4 rounded-ui-sm" />
                        <SkeletonBlock
                          className={cx(
                            "h-3 min-w-0 shrink! rounded-ui-sm",
                            LOADING_NAMES[index % LOADING_NAMES.length],
                          )}
                        />
                      </>
                    ) : (
                      <SkeletonBlock
                        className={cx(
                          "h-3 rounded-ui-sm",
                          width < 112
                            ? "w-12"
                            : width < 128
                              ? "w-14"
                              : width < 144
                                ? "w-18"
                                : "w-22",
                        )}
                      />
                    )}
                  </span>
                ))}
              </div>
            ))
          ) : (
            <div className="flex size-full items-center justify-center overflow-auto">
              {empty ?? (
                <EmptyState
                  size="sm"
                  title="还没有内容"
                  description="新建或拖入文件后会显示在这里"
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** 这一列的内容要多宽才放得下，只看画出来的几行和表头 */
function contentWidth(table: HTMLElement | null, key: string): number {
  const name = CSS.escape(key);
  const cells = [
    ...(table?.querySelectorAll<HTMLElement>(`[data-column="${name}"], [data-head="${name}"]`) ??
      []),
  ];
  for (const cell of cells) cell.style.width = "max-content";
  const width = Math.max(0, ...cells.map((cell) => Math.ceil(cell.getBoundingClientRect().width)));
  for (const cell of cells) cell.style.width = "";
  return width;
}

/** 名称这一格：图标和名称，太长时截断前半段，后缀一直看得到。改名框也在这里。选中时图标跟着变色 */
export function NameCell({ icon: Icon, children }: { icon?: IconComponent; children: string }) {
  const { folder, rename } = use(NameContext);
  return (
    <>
      {Icon && (
        <Icon
          data-plain
          size={16}
          className="shrink-0 text-ui-text-secondary not-in-data-window-inactive:in-data-picked:text-ui-brand-text in-[[role=row][aria-disabled]]:text-ui-text-disabled"
        />
      )}
      {rename ? (
        <RenameField {...rename} />
      ) : (
        <span data-plain data-name="" className="flex min-w-0 font-medium">
          <FileLabel name={children} folder={folder} />
        </span>
      )}
    </>
  );
}

/** 人这一格：头像和姓名 */
export const PersonCell = ({ name, src }: { name: string; src?: string }) => (
  <>
    <Avatar size="sm" name={name} src={src} />
    <span data-plain className="truncate">
      {name}
    </span>
  </>
);
