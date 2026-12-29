"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { type ComponentProps, type ReactNode, useImperativeHandle, useMemo, useRef } from "react";
import { cx } from "@/components/ui/lib";
import { itemFocus } from "@/components/ui/parts/item-look";
import type { Shape } from "@/components/ui/parts/list-geometry";
import { SelectionBand } from "@/components/ui/parts/selection-band";
import {
  type CollectionItem,
  type CollectionProps,
  type CollectionRow,
  splitCollection,
  useCollection,
} from "@/components/ui/parts/use-collection";
import { ScrollArea } from "@/components/ui/scroll-bar";

/** 选中、改名、拖动这一套参数，再加上能铺在最外层的属性：右键菜单套在外面时要用 */
export type CollectionBoxProps = CollectionProps &
  Omit<ComponentProps<"div">, keyof CollectionProps | "children" | "role">;

/** 一组：例如一个月的照片。标题滚动时吸在顶上 */
export type GridGroup<Item> = {
  /** 例如“12月” */
  title: string;
  /** 标题后面的小字，例如“48 张” */
  detail?: string;
  items: readonly Item[];
};

export type GridProps<Item> = CollectionBoxProps & {
  /** 一项都没有时画什么，一般是空状态 */
  empty?: ReactNode;
  /** 只用来排布。限制了高度时里面自己滚动，例如 min-h-0 flex-1 */
  className?: string;
} & (
    | { items: readonly Item[]; groups?: undefined }
    | { /** 分组显示，不再传 items */ groups: readonly GridGroup<Item>[]; items?: undefined }
  );

/** 分组标题一行 21，和下面隔 8 */
const HEADER = 29;

type FilesGridProps<Item> = GridProps<Item> & {
  role: "grid" | "listbox";
  shape: Shape;
  /** 直接放在窗口底色上的，滚动的地方往外多占一点，焦点和影子才不会被切掉 */
  bare?: boolean;
  toItem: (item: Item) => CollectionItem;
  children: (item: Item, row: CollectionRow) => ReactNode;
};

/** 文件宫格和卡片宫格共用：滚动、分组、框选。一格长什么样由外面画 */
export function FilesGrid<Item>({
  items: flat,
  groups,
  empty,
  className,
  role,
  shape: base,
  bare = false,
  toItem,
  children,
  ref,
  ...props
}: FilesGridProps<Item>) {
  const [options, rest] = splitCollection(props);
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  // 空的一组不画，标题下面什么都没有会像没加载出来
  const shown = useMemo(() => groups?.filter(({ items }) => items.length > 0), [groups]);
  const all = useMemo(
    () => (shown ? shown.flatMap(({ items }) => items) : (flat ?? [])),
    [shown, flat],
  );
  const items = useMemo(() => all.map(toItem), [all, toItem]);
  const shape = useMemo(
    () => ({
      ...base,
      ...(shown && {
        sections: shown.map((group) => ({ header: HEADER, count: group.items.length })),
        sectionGap: 16,
      }),
    }),
    [base, shown],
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
    cover: shown ? HEADER : 0,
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
      className={cx("relative isolate flex min-w-0 flex-col", itemFocus, className)}
    >
      <ScrollArea
        focusable={false}
        className={cx("min-h-0 flex-1", bare && "-mt-1 -mr-3 -ml-1")}
        coverTop={shown ? HEADER : undefined}
      >
        <div className={cx(bare && "pt-1 pr-3 pl-1")}>
          <div
            ref={body}
            className="relative"
            style={{ height: items.length > 0 ? collection.height : undefined }}
          >
            {collection.rows.map((row) => {
              const item = all[row.index];
              if (item === undefined) return null;
              const title = titles.get(row.index);
              if (title === undefined) return children(item, row);
              // 标题画在各项后面，读屏走不到，跟着这一组的第一项念
              const props = { ...row.props, "aria-description": title };
              return children(item, { ...row, props });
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
                    bare ? "-right-2.75 -left-1" : "inset-x-0",
                  )}
                >
                  {/* 底色少盖 4，不压住下面那一项的焦点描边。点它算点空白处，不能点到被它挡住的 */}
                  <div
                    className={cx(
                      "pointer-events-auto sticky top-0 h-6.25",
                      bare ? "bg-ui-bg-page px-3" : "bg-ui-bg-surface px-6",
                    )}
                  >
                    <div className="flex h-5.25 items-center gap-2">
                      <span className="min-w-0 truncate text-ui-md font-semibold text-ui-text-primary">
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
