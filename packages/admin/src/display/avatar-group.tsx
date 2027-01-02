"use client";

import { Children, isValidElement, type ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";

export type AvatarGroupProps = {
  /** 几个默认大小的 Avatar，按重要的先后排，不要再包一层 */
  children: ReactNode;
  /** 最多露出几个，其余写成 +N */
  max?: number;
  /** 一共多少人。只放了前几个时才传 */
  total?: number;
  className?: string;
};

/** 头像组 AvatarGroup：几个人一起负责、一起查看时用。描边和所在的底色一样 */
export function AvatarGroup({ children, max = 3, total, className }: AvatarGroupProps) {
  const avatars = Children.toArray(children);
  const shown = avatars.slice(0, max);
  const all = Math.max(total ?? 0, avatars.length);
  const rest = all - shown.length;
  const names = shown
    .flatMap((avatar) => (isValidElement<{ name?: string }>(avatar) ? avatar.props.name : []))
    .join("、");
  return (
    <span
      role="img"
      aria-label={rest > 0 ? `${names}等 ${all} 人` : names}
      className={mergeClasses(
        "inline-flex items-center -space-x-1.5 *:ring-2 *:ring-(--ui-ground)",
        className,
      )}
    >
      {shown}
      {rest > 0 && (
        <span className="flex h-8 min-w-8 items-center justify-center rounded-ui-full bg-(--ui-neutral-bg,var(--color-ui-bg-sunken)) font-ui-number text-ui-xs font-ui-medium text-ui-text-secondary forced-colors:border">
          +{rest}
        </span>
      )}
    </span>
  );
}
