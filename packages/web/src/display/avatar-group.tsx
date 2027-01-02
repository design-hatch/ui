import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";
import { elementsOf } from "../parts/elements.ts";
import type { AvatarProps } from "./avatar.tsx";

export type AvatarGroupProps = {
  /** 几个 sm 的 Avatar，按重要的先后排 */
  children: ReactNode;
  /** 最多露出几个，其余写成 +N */
  max?: number;
  /** 一共多少人。只取了前几个人时才传 */
  total?: number;
  /** 例如 ml-auto */
  className?: string;
};

/** 头像组 AvatarGroup：几个人一起参加时用，读屏念露出来的几个人和总数。描边跟着下面的底色 */
export function AvatarGroup({ children, max = 3, total = 0, className }: AvatarGroupProps) {
  const people = elementsOf<AvatarProps>(children);
  const shown = people.slice(0, max);
  const all = Math.max(total, people.length);
  const rest = all - shown.length;
  const names = shown.map(({ props }) => props.name).join("、");
  return (
    <span
      role="img"
      aria-label={rest > 0 ? `${names}等 ${all} 人` : names}
      className={mergeClasses(
        "inline-flex items-center -space-x-2 *:ring-2 *:ring-(--ui-ground)",
        className,
      )}
    >
      {shown}
      {rest > 0 && (
        <span className="relative flex h-8 min-w-8 items-center justify-center rounded-ui-full bg-(--ui-neutral-bg,var(--color-ui-bg-disabled)) px-1 font-ui-number text-ui-sm font-ui-semibold text-ui-text-secondary forced-colors:border">
          +{rest}
        </span>
      )}
    </span>
  );
}
