"use client";

import { X } from "lucide-react";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";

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
  /** 只用来定位：浮在表格底部居中，离分页行上边 16 */
  className?: string;
};

const format = (value: number) => value.toLocaleString("en-US");

/** 批量操作栏 BulkActionBar：勾选后出现，先写选了多少，再放操作 */
export function BulkActionBar({
  count,
  total,
  all = false,
  onSelectAll,
  onSelectPage,
  onClear,
  children,
  className,
}: BulkActionBarProps) {
  const open = count > 0;
  // 收起的过程中还写着原来的数量
  const [last, setLast] = useState({ count, all });
  if (open && (last.count !== count || last.all !== all)) setLast({ count, all });
  const now = open ? { count, all } : last;

  const bar = useRef<HTMLDivElement>(null);
  /** 进到这里之前焦点在哪，一般是最后勾选的那一行 */
  const from = useRef<EventTarget | null>(null);
  useLayoutEffect(() => {
    if (open || !bar.current?.contains(document.activeElement)) return;
    if (from.current instanceof HTMLElement) from.current.focus();
  }, [open]);

  return (
    <div
      ref={bar}
      onFocus={({ relatedTarget }) => {
        if (!bar.current?.contains(relatedTarget)) from.current = relatedTarget;
      }}
      role="toolbar"
      aria-label="批量操作"
      inert={!open}
      className={cx(
        "flex h-12 w-max items-center gap-3 rounded-ui-md bg-ui-bg-raised pr-2 pl-4 shadow-ui-lg transition-[opacity,translate,visibility]",
        open
          ? "duration-ui-normal ease-ui-enter"
          : "invisible opacity-0 duration-ui-fast ease-ui-exit motion-safe:translate-y-2",
        className,
      )}
    >
      <span role="status" className="text-ui-md font-medium whitespace-nowrap text-ui-text-primary">
        {now.all ? `已选全部 ${format(now.count)} 项` : `已选 ${format(now.count)} 项`}
      </span>
      {now.all
        ? onSelectPage && (
            <Button variant="ghost" size="sm" onClick={onSelectPage}>
              只选本页
            </Button>
          )
        : onSelectAll &&
          total !== undefined &&
          total > now.count && (
            <Button variant="ghost" size="sm" onClick={onSelectAll}>
              选择全部 {format(total)} 项
            </Button>
          )}
      <Divider orientation="vertical" />
      {children}
      <Divider orientation="vertical" />
      <IconButton icon={X} label="取消选择" size="sm" onClick={onClear} />
    </div>
  );
}
