import type { ReactNode } from "react";
import { mergeClasses } from "@ui/admin/lib";
import { SkeletonBlock, SkeletonGroup } from "@ui/admin/skeleton";

export type SkeletonProps = {
  /** 和要出来的内容一样的形状。表格的骨架在 Table 里、图表的在 ChartFrame 里，传 loading */
  type?: "text" | "card" | "list" | "detail";
  /** 读屏念的字。一页有几块骨架时，只留一块念，其余传 false */
  label?: string | false;
  className?: string;
};

const framed =
  "rounded-ui-md bg-ui-bg-surface ground-ui-surface inset-ring inset-ring-ui-border-default forced-colors:border";

const times = (count: number, render: (index: number) => ReactNode) =>
  Array.from({ length: count }, (_, index) => render(index));

/** 几种常用的骨架：一段字、一张卡片、一列、一页详情。第一次打开页面时用，内容到了直接换；加载失败要换成空状态，不要一直显示 */
export function Skeleton({ type = "text", label, className }: SkeletonProps) {
  if (type === "text")
    return (
      <SkeletonGroup label={label} className={mergeClasses("flex flex-col gap-3", className)}>
        <SkeletonBlock className="h-3.5 rounded-ui-sm" />
        <SkeletonBlock className="h-3.5 rounded-ui-sm" />
        <SkeletonBlock className="h-3.5 w-45 rounded-ui-sm" />
      </SkeletonGroup>
    );
  if (type === "card")
    return (
      <SkeletonGroup
        label={label}
        className={mergeClasses("flex flex-col gap-3 p-4", framed, className)}
      >
        <SkeletonBlock className="h-30 rounded-ui-md" />
        <SkeletonBlock className="h-4 w-40 rounded-ui-sm" />
        <SkeletonBlock className="h-3 rounded-ui-sm" />
        <SkeletonBlock className="h-3 w-50 rounded-ui-sm" />
      </SkeletonGroup>
    );
  if (type === "list")
    return (
      <SkeletonGroup
        label={label}
        className={mergeClasses("flex flex-col gap-5 p-4", framed, className)}
      >
        {times(3, (index) => (
          <div key={index} className="flex items-center gap-3">
            <SkeletonBlock className="size-8 rounded-ui-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <SkeletonBlock className="h-3.5 w-35 rounded-ui-sm" />
              <SkeletonBlock className="h-3 rounded-ui-sm" />
            </div>
          </div>
        ))}
      </SkeletonGroup>
    );
  return (
    <SkeletonGroup
      label={label}
      className={mergeClasses("flex flex-col gap-5 p-5", framed, className)}
    >
      <SkeletonBlock className="h-4.5 w-30 rounded-ui-sm" />
      {times(3, (index) => (
        <div key={index} className="flex gap-6">
          {times(2, (column) => (
            <div key={column} className="flex min-w-0 flex-1 flex-col gap-2">
              <SkeletonBlock className="h-3 w-16 rounded-ui-sm" />
              <SkeletonBlock className="h-3.5 w-30 rounded-ui-sm" />
            </div>
          ))}
        </div>
      ))}
    </SkeletonGroup>
  );
}
