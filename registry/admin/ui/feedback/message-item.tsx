"use client";

import { type ReactNode, useRef } from "react";
import { ActionTarget, stretched, type Target } from "@/components/ui/action-target";
import { Avatar } from "@/components/ui/avatar";
import { useFocusKeep } from "@/components/ui/focus-return";
import { cx, type IconComponent } from "@/components/ui/lib";

export type MessageListProps = {
  /** 读屏念的名称 */
  label?: string;
  className?: string;
  children: ReactNode;
};

/** 消息项的外框，里面放 MessageItem，从新到旧 */
export function MessageList({ label = "消息", className, children }: MessageListProps) {
  return (
    <ul aria-label={label} className={cx("flex flex-col gap-0.5", className)}>
      {children}
    </ul>
  );
}

export type MessageItemProps = Target & {
  /** 说清是谁做了什么，例如“张三在‘季度经营报表’中提到你” */
  title: string;
  description?: string;
  /** 已经排好格式的时间，例如“10 分钟前” */
  time: string;
  /** 谁发的。系统消息传 icon */
  avatar: { name: string; src?: string; icon?: IconComponent };
  unread?: boolean;
  /** 要处理的直接给 sm 按钮，例如“同意”“拒绝”。处理完就不传，焦点会回到这条消息上 */
  actions?: ReactNode;
};

/** 消息项 MessageItem：顶部栏的铃铛里和消息中心都用它，放进 MessageList。整条能点，按钮各点各的 */
export function MessageItem({
  title,
  description,
  time,
  avatar,
  unread = false,
  actions,
  ...target
}: MessageItemProps) {
  const live = target.href !== undefined || !!target.onClick;
  const box = useRef<HTMLLIElement>(null);
  const main = useRef<HTMLElement>(null);
  const focus = useFocusKeep(box, () => main.current ?? box.current);
  return (
    <li
      ref={box}
      {...focus}
      tabIndex={-1}
      className={cx(
        "relative flex gap-3 px-4 py-3 outline-none",
        live && "transition-colors duration-ui-fast hover:bg-ui-bg-hover",
      )}
    >
      <Avatar {...avatar} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className={cx("text-ui-md break-words text-ui-text-primary", unread && "font-medium")}>
          {unread && <span className="sr-only">未读，</span>}
          <ActionTarget
            {...target}
            ref={main}
            className={cx(live && cx(stretched, "focus-visible:after:-outline-offset-2"))}
          >
            {title}
          </ActionTarget>
        </p>
        {description && (
          <p className="text-ui-sm break-words text-ui-text-secondary">{description}</p>
        )}
        <p className="font-ui-number text-ui-xs text-ui-text-secondary">{time}</p>
        {actions && <div className="relative z-1 flex w-fit gap-2 pt-1">{actions}</div>}
      </div>
      {unread && (
        <span
          aria-hidden
          className="size-2 shrink-0 rounded-ui-full bg-ui-border-selected forced-colors:bg-[Highlight]"
        />
      )}
    </li>
  );
}
