"use client";

import type { ReactNode } from "react";
import { ActionTarget, type Target } from "@/components/ui/action-target";
import { Avatar } from "@/components/ui/avatar";
import { cx, focusInner, type IconComponent, layer, layerHover } from "@/components/ui/lib";

export type ListGroupProps = {
  /** 读屏念的名称，例如“待审批” */
  label: string;
  className?: string;
  children: ReactNode;
};

/** 列表项的外框，里面放 ListItem */
export function ListGroup({ label, className, children }: ListGroupProps) {
  return (
    <ul aria-label={label} className={cx("flex flex-col gap-0.5", className)}>
      {children}
    </ul>
  );
}

export type ListItemProps = Target & {
  title: string;
  /** 一行，放最关键的信息 */
  description?: string;
  avatar?: { name: string; src?: string; icon?: IconComponent };
  /** 已经排好格式的时间，例如 14:30 */
  time?: string;
  /** 主从分栏里，右边正在看的那一条 */
  selected?: boolean;
  /** 未读：标题加粗，后面有圆点 */
  unread?: boolean;
};

/** 列表项 ListItem：主从分栏左侧、面板里的短列表用，放进 ListGroup。自己没有底色 */
export function ListItem({
  title,
  description,
  avatar,
  time,
  selected = false,
  unread = false,
  ...target
}: ListItemProps) {
  const live = target.href !== undefined || !!target.onClick;
  const dot = unread && (
    <>
      <span
        aria-hidden
        className="size-2 shrink-0 rounded-ui-full bg-ui-border-selected forced-colors:bg-[Highlight]"
      />
      <span className="sr-only">未读</span>
    </>
  );
  return (
    <li>
      <ActionTarget
        {...target}
        current={selected}
        className={cx(
          "flex w-full gap-3 rounded-ui-md p-3",
          focusInner,
          live && cx(layer, layerHover),
          selected &&
            "bg-ui-brand-muted forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1",
        )}
      >
        {avatar && <Avatar {...avatar} tone={selected ? "surface" : "brand"} />}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <span
              className={cx(
                "min-w-0 flex-1 truncate text-ui-md text-ui-text-primary",
                unread ? "font-semibold" : "font-medium",
              )}
            >
              {title}
            </span>
            {time && (
              <span className="shrink-0 font-ui-number text-ui-xs text-ui-text-tertiary">
                {time}
              </span>
            )}
            {!description && dot}
          </span>
          {description && (
            <span className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate text-ui-sm text-ui-text-secondary">
                {description}
              </span>
              {dot}
            </span>
          )}
        </span>
      </ActionTarget>
    </li>
  );
}
