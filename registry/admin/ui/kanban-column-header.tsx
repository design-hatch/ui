"use client";

import { Ellipsis, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";
import { StatusDot, type StatusDotTone } from "@/components/ui/status-dot";

export type KanbanColumnHeaderProps = {
  /** 这一列的状态，例如“进行中” */
  title: string;
  /** 圆点的颜色，按状态选，“进行中”用 info */
  tone: StatusDotTone;
  /** 这一列一共有几张，包括还没加载出来的 */
  count: number;
  /** 传了就有添加按钮 */
  onAdd?: () => void;
  /** 更多里的 MenuItem。不传就没有这个按钮 */
  menu?: ReactNode;
  /** 标题的 id：外面的一列写 aria-labelledby，读屏才知道进了哪一列 */
  id?: string;
  /** 只用来排布 */
  className?: string;
};

/** 看板列头 KanbanColumnHeader：放在一列卡片的最上面 */
export function KanbanColumnHeader({
  title,
  tone,
  count,
  onAdd,
  menu,
  id,
  className,
}: KanbanColumnHeaderProps) {
  return (
    <div className={cx("relative flex h-10 items-center gap-2 pr-1 pl-2", className)}>
      <h2 id={id} className="flex min-w-0 font-semibold">
        <StatusDot tone={tone}>{title}</StatusDot>
      </h2>
      <Badge type="neutral" value={count} />
      <span className="sr-only">张卡片</span>
      <span className="ml-auto flex gap-2">
        {onAdd && (
          <IconButton icon={Plus} label={`在“${title}”里添加`} size="sm" onClick={() => onAdd()} />
        )}
        {menu && (
          <DropdownMenu
            align="end"
            trigger={<IconButton icon={Ellipsis} label={`“${title}”的更多操作`} size="sm" />}
          >
            {menu}
          </DropdownMenu>
        )}
      </span>
    </div>
  );
}
