"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { type ReactNode, useImperativeHandle, useMemo, useRef } from "react";
import { cx } from "@/components/ui/lib";
import type { CollectionBoxProps } from "@/components/ui/parts/files-grid";
import { itemFocus } from "@/components/ui/parts/item-look";
import { RenameField } from "@/components/ui/parts/rename-field";
import {
  canMoveInto,
  findTreeNode,
  isFolder,
  type TreeNode,
} from "@/components/ui/parts/tree-data";
import { TreeItem } from "@/components/ui/parts/tree-item";
import { splitCollection, useCollection } from "@/components/ui/parts/use-collection";
import { type TreeOpen, useTreeOpen } from "@/components/ui/parts/use-tree-open";

export type { TreeNode } from "@/components/ui/parts/tree-data";

export type TreeProps = Omit<CollectionBoxProps, "onLoad"> &
  TreeOpen & {
    /**
     * 行尾的东西，例如图层的显示、锁定。平时要一直看得到的才放。
     * active 是键盘停在这一行：放按钮时写 tabIndex={active ? 0 : -1}，按 Tab 不用走遍每一行
     */
    end?: (node: TreeNode, active: boolean) => ReactNode;
    /** 只用来排布 */
    className?: string;
  };

const SHAPE = { height: 28, gap: 2 };
const NOTHING: ReadonlySet<string> = new Set();

/**
 * 树 Tree：文件夹、图层、大纲。→ 展开或进到下级，← 收起或回到上级，双击文件夹也是展开、收起。
 * 默认只能选一项，点空白处不取消；图层这类要选几个的写 multiple。
 * 自己不滚动：放进侧边栏，或者外面套一个 <ScrollArea focusable={false}>
 */
export function Tree({
  nodes,
  expanded,
  defaultExpanded,
  onExpandedChange,
  onLoad,
  end,
  className,
  ref,
  ...props
}: TreeProps) {
  const [options, rest] = splitCollection(props);
  const {
    selected = NOTHING,
    multiple = false,
    keepSelected = !multiple,
    onOpen,
    canMove,
  } = options;
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);
  const { rows, toggle, loading, failed } = useTreeOpen(
    { nodes, expanded, defaultExpanded, onExpandedChange, onLoad },
    selected,
  );
  const byKey = useMemo(() => new Map(rows.map((row) => [row.node.key, row])), [rows]);
  const items = useMemo(
    () =>
      rows.map(({ node }) => ({
        key: node.key,
        label: node.label,
        disabled: node.disabled,
        folder: isFolder(node),
      })),
    [rows],
  );

  /** ← → 先管展开和收起，不用动的才移到上级、下级 */
  const onArrow = (to: "left" | "right", key: string) => {
    const row = byKey.get(key);
    if (!row) return undefined;
    if (to === "right") {
      if (row.expandable && !row.expanded) toggle(key, true);
      else if (row.expanded)
        return row.node.children?.find(({ disabled }) => !disabled)?.key ?? true;
      return true;
    }
    if (row.expanded) toggle(key, false);
    else if (row.parent && !row.parent.disabled) return row.parent.key;
    return true;
  };

  const collection = useCollection({
    ...options,
    multiple,
    keepSelected,
    onOpen: (key) => {
      const row = byKey.get(key);
      if (row?.expandable) toggle(key, !row.expanded);
      // 空文件夹没有可展开的，也不当成文件打开
      else if (row && !isFolder(row.node)) onOpen?.(key);
    },
    canMove: (keys, folder) =>
      canMoveInto(nodes, keys, folder) && (canMove?.(keys, folder) ?? true),
    // 收在文件夹里的还算选中，焦点跟着收到看得见的那一层。被搜索去掉的，页面用 hidden 说
    hidden: (key) =>
      findTreeNode(nodes, key)?.parents.findLast((parent) => byKey.has(parent.key))?.key ??
      options.hidden?.(key),
    items,
    shape: SHAPE,
    role: "tree",
    root,
    body,
    onArrow,
    onLinger: (key) => toggle(key, true),
  });

  const onArrowClick = ({ target }: { target: EventTarget }) => {
    const arrow = (target as Element).closest<HTMLElement>("[data-arrow]");
    const row = byKey.get(arrow?.closest<HTMLElement>("[data-key]")?.dataset["key"] ?? "");
    if (row) toggle(row.node.key, !row.expanded);
  };

  const problems = rows.filter(({ node }) => failed.has(node.key));
  return (
    <div
      ref={root}
      {...mergeProps<"div">(rest, collection.root, { onClick: onArrowClick })}
      className={cx("relative min-w-0 outline-none", className)}
    >
      <div
        {...collection.list}
        ref={body}
        // 一项都没有时也停得上来，才能粘贴
        className={cx("relative min-h-7 rounded-ui-md", itemFocus)}
        style={{ height: collection.height }}
      >
        {collection.rows.map((place) => {
          const row = rows[place.index];
          if (!row) return null;
          const { node, level, position, siblings, expandable } = row;
          return (
            <TreeItem
              key={node.key}
              {...place.props}
              aria-level={level + 1}
              aria-posinset={position}
              aria-setsize={siblings}
              aria-expanded={expandable ? row.expanded : undefined}
              aria-busy={loading.has(node.key) || undefined}
              row={row}
              selected={place.picked}
              cut={place.faded}
              dropping={place.dropping}
              loading={loading.has(node.key)}
              failed={failed.has(node.key)}
              field={place.rename && <RenameField {...place.rename} />}
              end={end?.(node, place.active)}
            />
          );
        })}
      </div>
      <span role="status" className="sr-only">
        {problems.map(({ node }) => `“${node.label}”没有加载出来，再展开一次重试`).join("；")}
      </span>
    </div>
  );
}
