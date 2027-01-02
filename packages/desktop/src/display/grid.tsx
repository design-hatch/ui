"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  use,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { cx, mergeClasses, currentSelected } from "../common/lib.ts";
import { contentSelected } from "../parts/selected.ts";
import { FileLabel } from "../common/file-label.tsx";
import { GridRowContext } from "../parts/grid-row.ts";
import { itemDrop, itemFocus, itemPicked, itemRename } from "../parts/item-look.ts";
import { RenameField } from "../common/rename-field.tsx";
import { SelectionBand } from "../parts/selection-band.tsx";
import {
  type CollectionBoxProps,
  type CollectionItem,
  splitCollection,
  useCollection,
} from "../parts/use-collection.ts";
import { ScrollArea } from "../window/scroll-bar.tsx";

/** 一组：例如一个月的照片。标题滚动时吸在顶上 */
export type GridGroup<Item> = {
  /** 例如“12月” */
  title: string;
  /** 标题后面的小字，例如“48 张” */
  detail?: string;
  items: readonly Item[];
};

export type GridProps<Item extends CollectionItem> = CollectionBoxProps & {
  /** 一格画成什么样，返回 Card 或 GridItem */
  children: (item: Item) => ReactNode;
  /** 一格多高。只画看得见的几行，要先知道 */
  itemHeight: number;
  /** 一格最窄多少，放得下几格就几格，剩下的宽度平均分 */
  minItemWidth: number;
  gap?: number;
  /** 铺满一张白卡片时传：四周留 16，滚动条贴着卡片的边。不传就是直接放在窗口底色上 */
  padded?: boolean;
  /** 读屏怎么念。格子里有按钮的用 grid，没有的用 listbox */
  role?: "grid" | "listbox";
  /** 一项都没有时画什么，一般是 PageState */
  empty?: ReactNode;
  /** 限制了高度时里面自己滚动，例如 min-h-0 flex-1 */
  className?: string;
} & (
    | { items: readonly Item[]; groups?: undefined }
    | { /** 分组显示，不再传 items */ groups: readonly GridGroup<Item>[]; items?: undefined }
  );

/** 一格选没选中、能不能点，里面的名称据此换颜色 */
const PickedContext = createContext({ picked: false, locked: false });

/** 分组标题一行 21，和下面隔 8 */
const HEADER = 29;

/**
 * 宫格 Grid：要看图、看大图标的一批东西。单击选中、双击打开，从空白处拖是框选，几千项也不卡；
 * 按键、改名、剪切、拖进文件夹和表格、树一样。右键菜单套在外面，一整块只包一层。
 * 只是几个入口、不用选中的，直接排几张 Card
 */
export function Grid<Item extends CollectionItem>({
  items: flat,
  groups,
  itemHeight,
  minItemWidth,
  gap = 12,
  padded = false,
  role = "grid",
  empty,
  className,
  children,
  ref,
  ...props
}: GridProps<Item>) {
  const [options, rest] = splitCollection(props);
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  // 空的一组不画，标题下面什么都没有会像没加载出来
  const shown = useMemo(() => groups?.filter(({ items }) => items.length > 0), [groups]);
  const items = useMemo(
    () => (shown ? shown.flatMap((group) => group.items) : (flat ?? [])),
    [shown, flat],
  );
  const shape = useMemo(
    () => ({
      height: itemHeight,
      min: minItemWidth,
      gap,
      ...(padded ? { top: 16, bottom: 16, side: 16 } : { bottom: 12 }),
      ...(shown && {
        sections: shown.map((group) => ({ header: HEADER, count: group.items.length })),
        sectionGap: 16,
      }),
    }),
    [itemHeight, minItemWidth, gap, padded, shown],
  );
  /** 每一组的标题，按这一组的第一项排在第几个来找 */
  const titles = useMemo(() => {
    const found = new Map<number, string>();
    let first = 0;
    for (const group of shown ?? []) {
      found.set(first, group.title);
      first += group.items.length;
    }
    return found;
  }, [shown]);
  const blank = items.length === 0 && !!empty;
  const collection = useCollection({
    ...options,
    items,
    shape,
    headerHeight: shown ? HEADER : 0,
    role,
    root,
    body,
  });

  return (
    <div
      ref={root}
      {...mergeProps<"div">(rest, collection.root, collection.list)}
      // 空的时候里面是说明和按钮，不能放在 listbox、grid 里
      {...(blank && {
        role: "group",
        "aria-multiselectable": undefined,
        "aria-rowcount": undefined,
      })}
      className={mergeClasses("relative isolate flex min-w-0 flex-col", itemFocus, className)}
    >
      <ScrollArea
        focusable={false}
        // 直接放在窗口底色上的，滚动的地方往外多占一点，焦点和影子才不会被切掉
        className={cx("min-h-0 flex-1", !padded && "-mt-1 -mr-3 -ml-1")}
        insetTop={shown ? HEADER : undefined}
      >
        <div className={cx(!padded && "pt-1 pr-3 pl-1")}>
          <div
            ref={body}
            className="relative"
            style={{ height: items.length > 0 ? collection.height : undefined }}
          >
            {collection.rows.map((row) => {
              const item = items[row.index];
              if (item === undefined) return null;
              // 标题画在各项后面，读屏走不到，跟着这一组的第一项念
              const title = titles.get(row.index);
              return (
                <GridRowContext
                  key={row.key}
                  value={
                    title ? { ...row, props: { ...row.props, "aria-description": title } } : row
                  }
                >
                  {children(item)}
                </GridRowContext>
              );
            })}
            {/* 标题吸在自己这一组里，下一组上来时把它顶走 */}
            {shown &&
              collection.sections.map(({ top, bottom }, index) => (
                <div
                  // 两年都有“12月”，标题会相同
                  key={index}
                  role="presentation"
                  style={{ top, height: bottom - top }}
                  className={cx(
                    // 不盖住滚动条和窗口右边的描边
                    "pointer-events-none absolute z-1",
                    padded ? "inset-x-0" : "-right-2.75 -left-1",
                  )}
                >
                  {/* 底色少盖 4，不压住下面那一项的焦点描边。点它算点空白处，不能点到被它挡住的 */}
                  <div
                    className={cx(
                      "pointer-events-auto sticky top-0 h-6.25",
                      padded ? "bg-ui-bg-surface px-6" : "bg-ui-bg-page px-3",
                    )}
                  >
                    <div className="flex h-5.25 items-center gap-2">
                      <span className="min-w-0 truncate text-ui-md font-ui-semibold text-ui-text-primary">
                        {shown[index]?.title}
                      </span>
                      {shown[index]?.detail && (
                        <span className="shrink-0 text-ui-xs text-ui-text-secondary">
                          {shown[index].detail}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            {collection.band && <SelectionBand rect={collection.band} />}
          </div>
        </div>
      </ScrollArea>
      {blank && (
        <div
          data-collection-blank=""
          className="absolute inset-0 flex items-center justify-center overflow-auto"
        >
          {empty}
        </div>
      )}
    </div>
  );
}

export type GridItemClassNames = {
  /** 里面放内容的那一块 */
  content?: string;
};

export type GridItemProps = Omit<ComponentProps<"div">, "title"> & {
  /** 从上往下排，居中。名称用 GridTitle */
  children: ReactNode;
  /** 在 Grid 里不用传，由它的 selected 和 items 决定 */
  selected?: boolean;
  /** 正拖着东西停在这一格上，松手就放进来。在 Grid 里也不用传 */
  dropping?: boolean;
  disabled?: boolean;
  classNames?: GridItemClassNames;
};

/** 宫格里的一格 GridItem：没有底色，悬停和选中时才有。要白底带影子的用 Card */
export function GridItem({
  children,
  selected = false,
  dropping = false,
  disabled = false,
  className,
  classNames = {},
  ...rest
}: GridItemProps) {
  const row = use(GridRowContext);
  const picked = row?.picked ?? selected;
  const locked = row ? row.props["aria-disabled"] === true : disabled;
  return (
    <div
      data-picked={picked || undefined}
      {...rest}
      {...row?.props}
      className={mergeClasses(
        "relative min-w-0 rounded-ui-lg p-2 select-none",
        itemFocus,
        (row?.dropping ?? dropping)
          ? itemDrop
          : row?.rename
            ? itemRename
            : picked
              ? contentSelected
              : !locked && "hover:bg-ui-bg-hover",
        itemPicked,
        row?.faded && "opacity-50",
        className,
      )}
    >
      {/* 读屏的宫格里外面一层是一行，内容都在这一格里 */}
      <div
        role={row?.props.role === "row" ? "gridcell" : undefined}
        className={mergeClasses("flex min-w-0 flex-col items-center gap-1", classNames.content)}
      >
        <PickedContext value={{ picked, locked }}>{children}</PickedContext>
      </div>
    </div>
  );
}

export type GridTitleProps = {
  /** 传文字时按文件名截断：一行放不下截掉中间，后缀一直看得到。传节点原样放 */
  children: ReactNode;
  className?: string;
};

/** 一格的名称，写在 GridItem 里。选中时是实心的品牌色；正在改名时换成输入框 */
export function GridTitle({ children, className }: GridTitleProps) {
  const row = use(GridRowContext);
  const { picked, locked } = use(PickedContext);
  if (row?.rename) return <RenameField {...row.rename} center />;
  return (
    <span
      data-name=""
      className={mergeClasses(
        "flex min-h-6 max-w-full items-center rounded-ui-sm px-2 text-ui-sm",
        locked ? "text-ui-text-disabled" : picked ? currentSelected : "text-ui-text-primary",
        className,
      )}
    >
      {typeof children === "string" ? <FileLabel name={children} /> : children}
    </span>
  );
}
