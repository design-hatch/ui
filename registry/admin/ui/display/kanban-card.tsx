"use client";

import { Calendar, Paperclip } from "lucide-react";
import type { ComponentProps, KeyboardEvent, ReactNode, SyntheticEvent } from "react";
import { ActionTarget, stretched, type Target } from "@/components/ui/action-target";
import { Avatar } from "@/components/ui/avatar";
import { cx } from "@/components/ui/lib";

export type KanbanCardProps = Target & {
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
  /** 正跟着鼠标走的那一张：抬起来，加影子 */
  dragging?: boolean;
  /** 拖动时留在原位的那一张：只剩虚线框，高度不变 */
  placeholder?: boolean;
  /** 只用来排布 */
  className?: string;
} & Omit<ComponentProps<"article">, "title" | "onClick" | "className" | "children">;

/** 平时收着，鼠标或键盘停到卡片里才出现；触屏没有悬停，一直露着 */
const onHover =
  "opacity-0 group-hover/card:opacity-100 group-has-focus-visible/card:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100";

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

/** 浏览器自己会把链接拖走，关掉它，拖的才是整张卡 */
const keepLink = (element: HTMLElement | null) => {
  if (element) element.draggable = false;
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
  dragging = false,
  placeholder = false,
  href,
  renderLink,
  onClick,
  className,
  ...rest
}: KanbanCardProps) {
  const live = href !== undefined || !!onClick;
  return (
    <article
      {...rest}
      className={cx(
        "group/card relative isolate flex flex-col gap-2 rounded-ui-md p-3",
        placeholder
          ? "bg-ui-brand-subtle outline-1 -outline-offset-1 outline-ui-border-selected outline-dashed *:opacity-0"
          : "bg-ui-bg-surface inset-ring transition-[box-shadow] duration-ui-fast forced-colors:border",
        !placeholder &&
          (dragging
            ? "z-10 rotate-2 cursor-grabbing shadow-ui-lg inset-ring-ui-border-default"
            : cx("inset-ring-ui-border-default", live && "hover:inset-ring-ui-border-strong")),
        className,
      )}
    >
      {tags && <div className="flex flex-wrap gap-1">{tags}</div>}
      <h3 className="line-clamp-2 text-ui-md font-medium break-words text-ui-text-primary">
        <ActionTarget
          ref={keepLink}
          href={href}
          renderLink={renderLink}
          onClick={onClick}
          className={cx(live && cx(stretched, "after:rounded-ui-md"))}
        >
          {title}
        </ActionTarget>
      </h3>
      {(due || attachments || owner) && (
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
              <Avatar name={owner.name} src={owner.src} size="sm" labelled />
            </span>
          )}
        </div>
      )}
      {actions && !placeholder && (
        <span
          {...notDragging}
          className={cx(
            "absolute top-2 right-2 z-1 flex transition-opacity duration-ui-fast",
            onHover,
          )}
        >
          {actions}
        </span>
      )}
    </article>
  );
}
