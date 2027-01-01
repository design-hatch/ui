"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import {
  type ComponentProps,
  createContext,
  type MouseEvent,
  type ReactNode,
  use,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { ActionTarget, stretched, type Target } from "../common/action-target.tsx";
import { cx, type IconComponent, layer, mergeClasses } from "../common/lib.ts";
import { contentSelected, contentSelectedIcon } from "../parts/selected.ts";
import { FileLabel } from "../common/file-label.tsx";
import {
  itemActions,
  itemAside,
  itemDrop,
  itemFocus,
  itemPicked,
  itemRename,
} from "../parts/item-look.ts";
import { RenameField } from "../common/rename-field.tsx";
import { SelectionBand } from "../parts/selection-band.tsx";
import {
  type CollectionItem,
  type CollectionProps,
  type CollectionRow,
  splitCollection,
  useCollection,
} from "../parts/use-collection.ts";
import { ScrollArea } from "../window/scroll-bar.tsx";

/** 一行在哪一种列表里：能选的那一种由底座管，拿到的是这一行；点了就去某处的是 "links" */
const PlaceContext = createContext<{ row: CollectionRow; tall: boolean } | "links" | null>(null);

type Line = {
  tall: boolean;
  selected: boolean;
  /** 整行变浅时的字色，不变时是空的 */
  faint: string;
  rename?: CollectionRow["rename"];
  /** 整行点了去哪里。能选的列表里没有 */
  target?: Target;
};

/** 一行的状态，里面的标题和说明据此换颜色 */
const LineContext = createContext<Line>({ tall: false, selected: false, faint: "" });

export type ListRowClassNames = {
  /** 中间那一块 */
  content?: string;
};

export type ListRowProps = Target & {
  /** 左边，图标写 size={16}，颜色跟着这一行走；头像单行用 sm，双行用 md */
  leading?: ReactNode;
  /** 中间，几样从上往下排。名称用 ListTitle，下面的小字用 ListDescription */
  children: ReactNode;
  /** 右边的一小段，例如“昨天” */
  trailing?: ReactNode;
  /** 行内的操作，用 size="sm" 的 IconButton。鼠标移上去、键盘停到这一行时出现，换掉 trailing */
  actions?: ReactNode;
  /** 最右边的徽标，操作出现时也在 */
  badge?: ReactNode;
  /** 双行，高 56。在能选的 List 里不用传，跟着它的 lines */
  tall?: boolean;
  /** muted 只变浅，还能选中和双击，例如文件找不到了 */
  tone?: "default" | "muted";
  /** 在能选的 List 里不用传，由 items 决定 */
  selected?: boolean;
  disabled?: boolean;
  className?: string;
  classNames?: ListRowClassNames;
};

/**
 * 列表行 ListRow：左、中、右自己放内容的一行，直接排在白卡片里，靠悬停和选中的底色区分。只有图标和文字时用简写 ListItem。
 * href、onClick 只用在不能选的 List 里，由 ListTitle 画成链接或者按钮，铺满整行
 */
export function ListRow({
  leading,
  children,
  trailing,
  actions,
  badge,
  tone = "default",
  className,
  classNames = {},
  href,
  onClick,
  ...item
}: ListRowProps) {
  const place = use(PlaceContext);
  const { row, tall: tallList } = place === "links" || !place ? { tall: false } : place;
  const tall = item.tall ?? tallList;
  const selected = row?.picked ?? item.selected ?? false;
  const disabled = row ? row.props["aria-disabled"] === true : (item.disabled ?? false);
  const linked = !row && !disabled && (href !== undefined || onClick !== undefined);
  const line: Line = {
    tall,
    selected,
    faint: disabled ? "text-ui-text-disabled" : tone === "muted" ? "text-ui-text-tertiary" : "",
    rename: row?.rename,
    target: linked ? { href, onClick } : undefined,
  };
  const cell = row ? "gridcell" : undefined;

  return (
    <div
      role={place === "links" ? "listitem" : undefined}
      data-picked={selected || undefined}
      aria-disabled={disabled || undefined}
      {...row?.props}
      className={mergeClasses(
        layer,
        "group/item flex min-w-0 cursor-default items-center rounded-ui-md px-3 text-left text-ui-sm select-none",
        tall ? "min-h-14 gap-3" : "min-h-8 gap-2",
        row && itemFocus,
        row?.dropping
          ? itemDrop
          : row?.rename
            ? itemRename
            : selected
              ? contentSelected
              : !disabled && (row || linked) && "hover:after:bg-ui-bg-hover",
        itemPicked,
        row?.faded && "opacity-50",
        className,
      )}
    >
      <div role={cell} className={cx("flex min-w-0 flex-1 items-center", tall ? "gap-3" : "gap-2")}>
        {leading && (
          <span
            className={cx(
              "flex shrink-0 items-center",
              disabled || tone === "muted"
                ? "text-ui-text-disabled"
                : selected
                  ? contentSelectedIcon
                  : "text-ui-text-secondary",
            )}
          >
            {leading}
          </span>
        )}
        <div className={mergeClasses("flex min-w-0 flex-1 flex-col", classNames.content)}>
          <LineContext value={line}>{children}</LineContext>
        </div>
      </div>
      {(trailing !== undefined || actions !== undefined) && (
        <div
          role={cell}
          className="grid shrink-0 items-center justify-items-end *:col-start-1 *:row-start-1 pointer-coarse:flex pointer-coarse:gap-2"
        >
          {trailing !== undefined && (
            <span
              className={cx(
                "pointer-events-none text-ui-xs whitespace-nowrap",
                disabled
                  ? "text-ui-text-disabled"
                  : cx(
                      "text-ui-text-tertiary",
                      selected && "in-data-window-inactive:text-ui-text-secondary",
                    ),
                actions !== undefined && !disabled && cx(itemAside, linked && tabbedAside),
              )}
            >
              {trailing}
            </span>
          )}
          {actions !== undefined && !disabled && (
            <span
              data-collection-off=""
              className={cx(
                // 整行是一个链接时，只有操作露在链接上面，文字和徽标上点的还是链接
                "relative z-1 flex items-center gap-1",
                itemActions(row ? row.active : true),
                linked && tabbedActions,
              )}
            >
              {actions}
            </span>
          )}
        </div>
      )}
      {badge}
    </div>
  );
}

export type ListTitleProps = {
  /** 传文字时按文件名截断：一行放不下截掉中间，后缀一直看得到。传节点原样放 */
  children: ReactNode;
  className?: string;
};

/** 一行的名称，写在 ListRow 里。整行能点时，链接就是它；正在改名时换成输入框 */
export function ListTitle({ children, className }: ListTitleProps) {
  const { tall, selected, faint, rename, target } = use(LineContext);
  if (rename) return <RenameField {...rename} />;
  const name = typeof children === "string" ? <FileLabel name={children} /> : children;
  return (
    <span
      data-name=""
      className={mergeClasses(
        // 只和文字一样宽：点在右边的空白上不算点名称
        "flex max-w-full self-start",
        (tall || selected) && "font-ui-medium",
        faint || "text-ui-text-primary",
        className,
      )}
    >
      {target ? (
        <ActionTarget
          {...target}
          current={selected}
          className={cx(
            stretched,
            "flex min-w-0 cursor-default after:rounded-ui-md focus-visible:after:-outline-offset-2",
          )}
        >
          {name}
        </ActionTarget>
      ) : (
        name
      )}
    </span>
  );
}

/** 名称下面的小字，写在 ListRow 里。只有一行，放不下就截断 */
export function ListDescription({
  children,
  className,
}: Omit<ListTitleProps, "children"> & { children: ReactNode }) {
  const { faint } = use(LineContext);
  return (
    <span
      className={mergeClasses("truncate text-ui-xs", faint || "text-ui-text-secondary", className)}
    >
      {children}
    </span>
  );
}

export type ListItemProps = Omit<
  ListRowProps,
  "leading" | "children" | "badge" | "tall" | "classNames"
> & {
  icon?: IconComponent;
  /** 传文字时按文件名截断，见 ListTitle */
  title: ReactNode;
  /** 写了就是双行，高 56 */
  description?: ReactNode;
  classNames?: ListRowClassNames & { title?: string; description?: string };
};

/** 列表项 ListItem：只有图标和文字的 ListRow。要放头像、图片、徽标时直接用 ListRow */
export function ListItem({
  icon: Icon,
  title,
  description,
  classNames = {},
  ...row
}: ListItemProps) {
  return (
    <ListRow
      {...row}
      leading={Icon && <Icon size={16} />}
      tall={description !== undefined}
      classNames={classNames}
    >
      <ListTitle className={classNames.title}>{title}</ListTitle>
      {description !== undefined && (
        <ListDescription className={classNames.description}>{description}</ListDescription>
      )}
    </ListRow>
  );
}

/** 点了就去某处的，Tab 停在里面的链接上，不是停在这一行上 */
const tabbedActions = "group-has-focus-visible/item:opacity-100";
const tabbedAside = "group-has-focus-visible/item:invisible";

type BoxProps = Omit<ComponentProps<"div">, "children" | "role" | keyof CollectionProps>;

export type ListProps<Item extends CollectionItem> = CollectionProps &
  BoxProps & {
    /** 几千项也直接传，只画看得见的。用 useMemo 包着，或者写在组件外面 */
    items: readonly Item[];
    /** 这一项画成什么样，返回 ListItem 或 ListRow */
    children: (item: Item) => ReactNode;
    /** 每一项几行：1 高 32，2 高 56。要和 ListItem 有没有 description 一致 */
    lines?: 1 | 2;
    /** 改了一行的字号、留白，不是 32 或 56 高时写。只画看得见的几行，要先知道一行多高 */
    rowHeight?: number;
    /** 铺满一张白卡片时传：左右和最下面留 8，滚动条贴着卡片的边 */
    padded?: boolean;
    /** 用鼠标点了哪一项，已经选中的再点一次也来。选中变了没有看 onSelectedChange */
    onItemClick?: (key: string) => void;
    /** 一项都没有时放什么，例如小的 PageState */
    empty?: ReactNode;
    /** 只用来排布。外面给了高度，例如 min-h-0 flex-1，才在里面滚动 */
    className?: string;
  };

/** 点了就去某处的一组：每一项是链接或者按钮，各自能用 Tab 停到，不能选几项 */
export type LinkListProps = BoxProps & {
  /** 读屏念的名称 */
  label: string;
  items?: undefined;
  /** 几个写了 href 或 onClick 的 ListItem、ListRow */
  children: ReactNode;
};

/**
 * 列表 List：传 items 时能选、能用方向键、能改名和拖动，和表格、树、文件是同一套规则，见 parts/use-collection.ts 的 CollectionProps。
 * 右键菜单套在外面：<ContextMenu menu={…}><List … /></ContextMenu>。
 * 不传 items、直接放几个 ListItem 时，是一组点了就去某处的链接
 */
export function List<Item extends CollectionItem>(props: ListProps<Item> | LinkListProps) {
  if (props.items) return <PickList {...(props as ListProps<Item>)} />;
  const { label, items, className, children, ...rest } = props as LinkListProps;
  return (
    <div
      {...rest}
      role="list"
      aria-label={label}
      className={mergeClasses("flex min-w-0 flex-col gap-0.5", className)}
    >
      <PlaceContext value="links">{children}</PlaceContext>
    </div>
  );
}

const HEIGHTS = { 1: 32, 2: 56 } as const;

function PickList<Item extends CollectionItem>({
  items,
  children,
  lines = 1,
  rowHeight = HEIGHTS[lines],
  padded = false,
  onItemClick,
  empty,
  className,
  ref,
  ...props
}: ListProps<Item>) {
  const [options, rest] = splitCollection(props);
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);
  const shape = useMemo(
    () => ({ height: rowHeight, gap: 2, ...(padded && { side: 8, bottom: 8 }) }),
    [rowHeight, padded],
  );
  const collection = useCollection({ ...options, items, shape, root, body });
  const click = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as Element;
    const key = target.closest("[data-key]:not([aria-disabled])")?.getAttribute("data-key");
    if (key && !target.closest("[data-collection-off]")) onItemClick?.(key);
  };
  return (
    <div
      ref={root}
      // 写在前面的后执行：先选中，再告诉外面点了哪一项
      {...mergeProps<"div">({ onClick: click }, rest, collection.root, collection.list)}
      className={mergeClasses("relative flex min-w-0 flex-col rounded-ui-md", itemFocus, className)}
    >
      <ScrollArea className={cx("min-h-0", items.length > 0 && "flex-1")} focusable={false}>
        <div ref={body} className="relative" style={{ height: collection.height }}>
          {collection.rows.map((row) => (
            <PlaceContext key={row.key} value={{ row, tall: lines === 2 }}>
              {children(items[row.index] as Item)}
            </PlaceContext>
          ))}
          {collection.band && <SelectionBand rect={collection.band} />}
        </div>
      </ScrollArea>
      {items.length === 0 && (
        <div data-collection-blank="" className="flex flex-1 items-center justify-center">
          {empty}
        </div>
      )}
    </div>
  );
}
