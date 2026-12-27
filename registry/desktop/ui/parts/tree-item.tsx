"use client";

import { ChevronDown, ChevronRight, CircleAlert, Folder, FolderOpen } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx, focusEdge, placeSelected, placeSelectedIcon } from "@/components/ui/lib";
import { iconOfFile } from "@/components/ui/parts/file-icon";
import { FileLabel } from "@/components/ui/parts/file-label";
import { itemDrop } from "@/components/ui/parts/item-look";
import { isFolder, type TreeRow } from "@/components/ui/parts/tree-data";
import { Spinner } from "@/components/ui/spinner";

/** 每深一级缩进多少 */
const INDENT = 16;

export type TreeItemProps = Omit<ComponentProps<"div">, "children"> & {
  row: TreeRow;
  selected?: boolean;
  /** 已经剪切还没粘贴，或者正在拖：变淡 */
  cut?: boolean;
  /** 正拖着东西停在这个文件夹上，松手就放进来 */
  dropping?: boolean;
  /** 下级正在读 */
  loading?: boolean;
  /** 下级没有读到，再展开一次就重试 */
  failed?: boolean;
  /** 正在改名时，换掉名称的输入框 */
  field?: ReactNode;
  /** 行尾的东西，例如图层的显示、锁定 */
  end?: ReactNode;
};

/** 树节点 TreeItem：树里的一行。只管样子，展开、选中、改名、拖动由外面的 Tree 管 */
export function TreeItem({
  row: { node, level, expandable, expanded },
  selected = false,
  cut = false,
  dropping = false,
  loading = false,
  failed = false,
  field,
  end,
  className,
  style,
  ...rest
}: TreeItemProps) {
  const folder = isFolder(node);
  const disabled = node.disabled === true;
  const Icon = node.icon ?? (folder ? (expanded ? FolderOpen : Folder) : iconOfFile(node.label));
  const Arrow = expanded ? ChevronDown : ChevronRight;
  const solid = selected && !dropping && !field;
  const iconColor = disabled
    ? "text-ui-text-disabled"
    : solid
      ? placeSelectedIcon
      : "text-ui-text-secondary";
  return (
    <div
      {...rest}
      style={{ paddingLeft: 4 + level * INDENT, ...style }}
      className={cx(
        "group/tree relative flex min-h-7 min-w-0 items-center gap-1 rounded-ui-md pr-2 text-ui-sm select-none",
        focusEdge,
        "in-data-pointer:focus-visible:outline-none",
        dropping
          ? itemDrop
          : field
            ? "bg-ui-brand-muted"
            : solid
              ? // 实心底上，焦点画成离边 2 的一圈白线。灰底时换回来
                cx(
                  placeSelected,
                  "font-medium focus-visible:-outline-offset-4 focus-visible:outline-ui-brand-on-solid in-data-window-inactive:focus-visible:outline-ui-border-focus",
                )
              : cx(
                  disabled ? "text-ui-text-disabled" : "text-ui-text-primary hover:bg-ui-bg-hover",
                  "focus-visible:-outline-offset-2",
                ),
        // 高对比度下看不出底色，给选中的描边
        "forced-colors:data-picked:not-focus-visible:outline forced-colors:data-picked:-outline-offset-1",
        cut && "opacity-50",
        className,
      )}
    >
      {/* 点它只展开、收起，不选中。键盘用 ← →，所以不另外停 */}
      <span
        data-arrow={expandable ? "" : undefined}
        data-collection-off={expandable ? "" : undefined}
        // 点得到的范围往外扩，比 16 大一圈
        className={cx(
          "relative flex size-4 shrink-0 items-center justify-center",
          expandable && "before:absolute before:-inset-x-1 before:-inset-y-1.5",
        )}
      >
        {loading ? (
          <Spinner size={16} tone="neutral" />
        ) : (
          expandable && <Arrow size={16} className={iconColor} />
        )}
      </span>
      <Icon size={16} className={cx("shrink-0", field ? "text-ui-text-secondary" : iconColor)} />
      {field ? (
        <span className="flex min-w-0 flex-1 pl-0.5">{field}</span>
      ) : (
        <span data-name="" className="flex min-w-0 pl-0.5">
          <FileLabel name={node.label} folder={folder} />
        </span>
      )}
      {!field && (failed || end) && (
        <span data-collection-off="" className="ml-auto flex shrink-0 items-center gap-1">
          {failed && (
            <span title="没有加载出来，再展开一次重试" className="flex">
              <CircleAlert
                size={16}
                className={cx(solid ? placeSelectedIcon : "text-ui-error-text")}
              />
            </span>
          )}
          {end}
        </span>
      )}
    </div>
  );
}
