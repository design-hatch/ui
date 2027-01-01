"use client";

import { X } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { Button } from "../basic/button.tsx";
import { Divider } from "../basic/divider.tsx";
import { useFocusReturn } from "@ui/base-web/focus-return";
import { IconButton } from "../basic/icon-button.tsx";
import { mergeClasses } from "../common/lib.ts";

export type BulkActionBarProps = {
  /** 选了多少，0 时收起 */
  count: number;
  /** 筛选出来的总数。传了 onSelectAll 才用得到 */
  total?: number;
  /** 已经选了全部，不只是这一页 */
  all?: boolean;
  /** 跨页全选要单独点一次，避免误操作 */
  onSelectAll?: () => void;
  /** 从全部退回到只选这一页 */
  onSelectPage?: () => void;
  onClear: () => void;
  /** 操作，用 sm 按钮；删除放最后，用 danger */
  children: ReactNode;
  /** “已选 N 项”换成别的字。count 已经排好格式，例如 1,284 */
  countText?: (count: string, all: boolean) => string;
  /** “选择全部 N 项” */
  selectAllText?: (total: string) => string;
  selectPageLabel?: string;
  className?: string;
};

const format = (value: number) => value.toLocaleString("en-US");

/** 批量操作栏 BulkActionBar：勾选后出现，先写选了多少，再放操作。放进 TableFooter 的 bulkActions */
export function BulkActionBar({
  count,
  total,
  all = false,
  onSelectAll,
  onSelectPage,
  onClear,
  children,
  countText = (shown, whole) => `已选${whole ? "全部" : ""} ${shown} 项`,
  selectAllText = (shown) => `选择全部 ${shown} 项`,
  selectPageLabel = "只选本页",
  className,
}: BulkActionBarProps) {
  const open = count > 0;
  // 收起的过程中还写着原来的数量
  const [last, setLast] = useState({ count, all });
  if (open && (last.count !== count || last.all !== all)) setLast({ count, all });
  const now = open ? { count, all } : last;

  const bar = useRef<HTMLDivElement>(null);
  // 收起后焦点回到进来之前的地方，一般是最后勾选的那一行
  const focus = useFocusReturn(bar, open);

  return (
    <div
      ref={bar}
      onFocus={focus.onFocus}
      role="toolbar"
      aria-label="批量操作"
      // FloatingDock 靠它知道要不要让开
      data-bulk-actions=""
      inert={!open}
      className={mergeClasses(
        "flex min-h-ui-bar w-max max-w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-ui-md bg-ui-bg-raised ground-ui-raised py-2 pr-2 pl-4 shadow-ui-lg transition-[opacity,translate,visibility] forced-colors:border",
        open
          ? "duration-ui-normal ease-ui-enter"
          : "invisible opacity-0 duration-ui-fast ease-ui-exit motion-safe:translate-y-2",
        className,
      )}
    >
      <span
        role="status"
        className="text-ui-md font-ui-medium whitespace-nowrap text-ui-text-primary"
      >
        {countText(format(now.count), now.all)}
      </span>
      {now.all
        ? onSelectPage && (
            <Button variant="ghost" size="sm" onClick={onSelectPage}>
              {selectPageLabel}
            </Button>
          )
        : onSelectAll &&
          total !== undefined &&
          total > now.count && (
            <Button variant="ghost" size="sm" onClick={onSelectAll}>
              {selectAllText(format(total))}
            </Button>
          )}
      <Divider orientation="vertical" />
      {children}
      <Divider orientation="vertical" />
      <IconButton icon={X} label="取消选择" size="sm" onClick={onClear} />
    </div>
  );
}
