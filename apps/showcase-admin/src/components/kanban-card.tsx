import { Calendar, Paperclip } from "lucide-react";
import type { KeyboardEvent, ReactNode, SyntheticEvent } from "react";
import { Avatar } from "@ui/admin/avatar";
import { Card, type CardProps } from "@ui/admin/card";
import { cx } from "@ui/admin/lib";

/** 剩下的属性交给 Card，拖动要的 dragging、placeholder、ref、style 和事件都直接写在它上面 */
export type KanbanCardProps = Omit<CardProps, "title" | "children" | "classNames"> & {
  /** 写一件事，最多显示两行 */
  title: string;
  /** 用 sm 的 Tag，最多 3 个 */
  tags?: ReactNode;
  /** 截止时间，已经排好格式，例如 12-28 */
  due?: string;
  /** 过了截止时间还没做完：时间变红 */
  overdue?: boolean;
  /** 附件有几个 */
  attachments?: number;
  owner?: { name: string; src?: string };
  /** 右上角的更多：DropdownMenu，按钮用描边的 sm 图标按钮。里面要有“移到某列”，不能拖的人靠它 */
  actions?: ReactNode;
};

/** 按在更多上、在菜单里按键，都不算拖这张卡。菜单虽然不在卡片里，事件还是会传到卡片上 */
const stop = (event: SyntheticEvent) => event.stopPropagation();
const DRAG_KEYS = [" ", "Enter", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
const notDragging = {
  onPointerDown: stop,
  onMouseDown: stop,
  onTouchStart: stop,
  onKeyDown: (event: KeyboardEvent) => {
    // 只拦拖动用得到的，⌘K 这样的快捷键照样传到页面上
    if (DRAG_KEYS.includes(event.key) && !event.metaKey && !event.ctrlKey) event.stopPropagation();
  },
};

/**
 * 看板卡片 KanbanCard：一张卡是一件事，整张能点开，更多单独点。
 * 只管样子，怎么拖由页面接：拖动库给的 ref、style 和事件直接写在它上面。
 * 库另外给的 role="button" 和 tabIndex 不要接，卡片里已经有链接和按钮了
 */
export function KanbanCard({
  title,
  tags,
  due,
  overdue = false,
  attachments,
  owner,
  actions,
  placeholder,
  ...rest
}: KanbanCardProps) {
  const details = due || attachments || owner;
  return (
    <Card
      role="article"
      // 浏览器自己会把链接拖走，拦住它，拖的才是整张卡
      onDragStart={(event) => event.preventDefault()}
      {...rest}
      placeholder={placeholder}
      header={tags && <div className="flex flex-wrap gap-1 px-3 pt-3">{tags}</div>}
      level={3}
      title={title}
      actions={
        actions &&
        !placeholder && (
          <span {...notDragging} className="flex">
            {actions}
          </span>
        )
      }
      actionsOnHover
      classNames={{
        heading: cx("min-h-0 px-3", tags ? "pt-2" : "pt-3", !details && "pb-3"),
        title: "line-clamp-2 text-clip whitespace-normal text-ui-md font-ui-medium break-words",
        content: "gap-0 px-3 pt-2 pb-3",
        actions: "absolute top-2 right-2",
      }}
    >
      {details ? (
        <div className="flex min-h-6 items-center gap-3 text-ui-xs text-ui-text-secondary">
          {due && (
            <span className={cx("flex items-center gap-1", overdue && "text-ui-error-text")}>
              <Calendar size={14} className="shrink-0" />
              <span className="sr-only">{overdue ? "已逾期，截止" : "截止"}</span>
              <span className="font-ui-number whitespace-nowrap">{due}</span>
            </span>
          )}
          {!!attachments && (
            <span className="flex items-center gap-1">
              <Paperclip size={14} className="shrink-0" />
              <span className="font-ui-number">{attachments}</span>
              <span className="sr-only">个附件</span>
            </span>
          )}
          {owner && (
            <span className="ml-auto flex">
              <span className="sr-only">负责人</span>
              <Avatar name={owner.name} image={owner.src} size="sm" labelled />
            </span>
          )}
        </div>
      ) : undefined}
    </Card>
  );
}
