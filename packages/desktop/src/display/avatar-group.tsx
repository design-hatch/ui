"use client";

import { Children, isValidElement, type ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";
import { AvatarSize } from "../parts/avatar-size.ts";
import type { AvatarProps } from "./avatar.tsx";

export type AvatarGroupProps = {
  /** 几个 Avatar，按重要的先后排，不用写大小。直接放，不包一层，不然读屏念不出姓名 */
  children: ReactNode;
  /** 最多露出几个，其余写成 +N */
  max?: number;
  /** 一共多少人。只放了前几个时才传 */
  total?: number;
  /** 例如 ml-auto */
  className?: string;
};

/** 头像组 AvatarGroup：几个人一起负责、一起查看时用。读屏连起来念，例如“张伟、李娜等 8 人” */
export function AvatarGroup({ children, max = 3, total: given, className }: AvatarGroupProps) {
  const avatars = Children.toArray(children);
  const total = given ?? avatars.length;
  const shown = avatars.slice(0, max);
  const rest = Math.max(0, total - shown.length);
  if (shown.length + rest === 0) return null;
  const names = shown
    .map((avatar) => (isValidElement<Partial<AvatarProps>>(avatar) ? avatar.props.name : ""))
    .join("、");
  return (
    <span
      role="img"
      aria-label={rest === 0 ? names : names ? `${names}等 ${total} 人` : `${total} 人`}
      // 描边和底下的颜色一样，看起来才像隔开的
      className={mergeClasses(
        "inline-flex shrink-0 -space-x-1 *:ring-2 *:ring-(color:--ui-ground)",
        className,
      )}
    >
      <AvatarSize value="sm">{shown}</AvatarSize>
      {rest > 0 && (
        <span
          aria-hidden
          className="flex h-6 min-w-6 items-center justify-center rounded-ui-full bg-(--ui-neutral-bg,var(--color-ui-bg-sunken)) px-1 text-ui-2xs leading-none font-ui-semibold text-ui-brand-text select-none forced-colors:border"
        >
          {rest > 99 ? "99+" : `+${rest}`}
        </span>
      )}
    </span>
  );
}
