"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { ImageOff } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  use,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { ActionTarget, stretched } from "@/components/ui/action-target";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  contentSelected,
  contentSelectedIcon,
  cx,
  type IconComponent,
  layer,
} from "@/components/ui/lib";
import { FileLabel } from "@/components/ui/parts/file-label";
import {
  itemActions,
  itemAside,
  itemDrop,
  itemFocus,
  itemPicked,
} from "@/components/ui/parts/item-look";
import { RenameField } from "@/components/ui/parts/rename-field";
import { SelectionBand } from "@/components/ui/parts/selection-band";
import { Thumb } from "@/components/ui/parts/thumb";
import {
  type CollectionItem,
  type CollectionProps,
  type CollectionRow,
  splitCollection,
  useCollection,
} from "@/components/ui/parts/use-collection";
import { ScrollArea } from "@/components/ui/scroll-bar";

/** 一行在哪一种列表里：能选的那一种由底座管，拿到的是这一行；点了就去某处的是 "links" */
const RowContext = createContext<CollectionRow | "links" | null>(null);

export type ListItemProps = {
  /** 文件带后缀写：一行放不下时截断前半段，后缀一直看得到 */
  title: ReactNode;
  /** 写了就是双行，高 56 */
  description?: ReactNode;
  /** 前面放什么：图标、头像、图片三选一 */
  icon?: IconComponent;
  avatar?: { name: string; src?: string; icon?: IconComponent };
  /** 缩略图的地址。还没有时传 null，画渐变的占位 */
  image?: string | null;
  /** 右边的一小段，例如“昨天” */
  trailing?: ReactNode;
  /** 行内的操作，用 size="sm" 的 IconButton。鼠标移上去、键盘停到这一行时出现，换掉右边的文字 */
  actions?: ReactNode;
  /** 还没看过，最右边有一个红点 */
  unread?: boolean;
  /** 文件找不到了：只变浅，还能选中和双击。原因写在 description 里 */
  missing?: boolean;
  /** 在能选的 List 里不用传，由 items 决定 */
  selected?: boolean;
  disabled?: boolean;
  /** 点了去哪里、做什么。只用在不能选的 List 里 */
  href?: string;
  onClick?: () => void;
};

/** 列表项 ListItem：直接排在白卡片里，靠悬停和选中的底色区分，不再一行一张卡片 */
export function ListItem({
  title,
  description,
  icon: Icon,
  avatar,
  image,
  trailing,
  actions,
  unread = false,
  missing = false,
  ...item
}: ListItemProps) {
  const place = use(RowContext);
  const row = place === "links" ? null : place;
  const selected = row?.picked ?? item.selected ?? false;
  const disabled = row ? row.props["aria-disabled"] === true : (item.disabled ?? false);
  const { href, onClick } = item;
  const linked = !row && !disabled && (href !== undefined || onClick !== undefined);
  const two = description !== undefined;
  const faint = disabled ? "text-ui-text-disabled" : missing && "text-ui-text-tertiary";
  const name = (
    <>
      {typeof title === "string" ? <FileLabel name={title} /> : title}
      {unread && <span className="sr-only">，没看过</span>}
    </>
  );
  const cell = row ? "gridcell" : undefined;

  return (
    <div
      role={place === "links" ? "listitem" : undefined}
      data-picked={selected || undefined}
      aria-disabled={disabled || undefined}
      {...row?.props}
      className={cx(
        layer,
        "group/item flex min-w-0 cursor-default items-center rounded-ui-md px-3 text-left text-ui-sm select-none",
        two ? "min-h-14 gap-3" : "min-h-8 gap-2",
        row && itemFocus,
        row?.dropping
          ? itemDrop
          : row?.rename
            ? "bg-ui-brand-muted"
            : selected
              ? contentSelected
              : !disabled && (row || linked) && "hover:after:bg-ui-bg-hover",
        itemPicked,
        row?.faded && "opacity-50",
      )}
    >
      <div role={cell} className={cx("flex min-w-0 flex-1 items-center", two ? "gap-3" : "gap-2")}>
        {Icon && (
          <Icon
            size={16}
            className={cx(
              "shrink-0",
              disabled || missing
                ? "text-ui-text-disabled"
                : selected
                  ? contentSelectedIcon
                  : "text-ui-text-secondary",
            )}
          />
        )}
        {avatar && (
          <Avatar {...avatar} size={two ? "md" : "sm"} className={cx(disabled && "opacity-50")} />
        )}
        {image !== undefined && (
          <Thumb
            src={image}
            icon={ImageOff}
            iconSize={16}
            className={cx(
              "shrink-0 rounded-ui-sm!",
              two ? "size-10" : "size-6",
              disabled && "opacity-50",
            )}
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          {row?.rename ? (
            <RenameField {...row.rename} />
          ) : (
            <span
              data-name=""
              className={cx(
                // 只和文字一样宽：点在右边的空白上不算点名称
                "flex max-w-full self-start",
                (two || selected) && "font-medium",
                faint || "text-ui-text-primary",
              )}
            >
              {linked ? (
                <ActionTarget
                  href={href}
                  onClick={onClick}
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
          )}
          {two && (
            <span className={cx("truncate text-ui-xs", faint || "text-ui-text-secondary")}>
              {description}
            </span>
          )}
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
                // 整行是一个链接时，只有操作露在链接上面，文字和红点上点的还是链接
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
      {unread && <Badge type="dot" />}
    </div>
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
    /** 这一项画成什么样，返回 ListItem */
    children: (item: Item) => ReactNode;
    /** 每一项几行：1 高 32，2 高 56。要和 ListItem 有没有 description 一致 */
    lines?: 1 | 2;
    /** 铺满一张白卡片时传：左右和最下面留 8，滚动条贴着卡片的边 */
    inset?: boolean;
    /** 一项都没有时放什么，例如小的 EmptyState */
    empty?: ReactNode;
    /** 只用来排布。外面给了高度，例如 min-h-0 flex-1，才在里面滚动 */
    className?: string;
  };

/** 点了就去某处的一组：每一项是链接或者按钮，各自能用 Tab 停到，不能选几项 */
export type LinkListProps = BoxProps & {
  /** 读屏念的名称 */
  label: string;
  items?: undefined;
  /** 几个写了 href 或 onClick 的 ListItem */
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
      className={cx("flex min-w-0 flex-col gap-0.5", className)}
    >
      <RowContext value="links">{children}</RowContext>
    </div>
  );
}

const HEIGHTS = { 1: 32, 2: 56 } as const;

function PickList<Item extends CollectionItem>({
  items,
  children,
  lines = 1,
  inset = false,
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
    () => ({ height: HEIGHTS[lines], gap: 2, ...(inset && { side: 8, bottom: 8 }) }),
    [lines, inset],
  );
  const collection = useCollection({ ...options, items, shape, root, body });
  return (
    <div
      ref={root}
      {...mergeProps<"div">(rest, collection.root, collection.list)}
      className={cx("relative flex min-w-0 flex-col rounded-ui-md", itemFocus, className)}
    >
      <ScrollArea className={cx("min-h-0", items.length > 0 && "flex-1")} focusable={false}>
        <div ref={body} className="relative" style={{ height: collection.height }}>
          {collection.rows.map((row) => (
            <RowContext key={row.key} value={row}>
              {children(items[row.index] as Item)}
            </RowContext>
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
