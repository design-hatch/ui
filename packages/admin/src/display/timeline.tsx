import type { ReactNode } from "react";
import { cx, mergeClasses } from "../common/lib.ts";

export type TimelineProps = {
  /** 几个 TimelineItem，从新到旧 */
  children: ReactNode;
  /** 左边用一条线串起来。传 false 就是隔开的几条，例如操作记录 */
  connected?: boolean;
  className?: string;
};

/** 时间线 Timeline：按先后排的几步，例如流转进度、版本历史 */
export function Timeline({ children, connected = true, className }: TimelineProps) {
  return (
    <ol
      data-connected={connected || undefined}
      className={mergeClasses("group/timeline flex flex-col", !connected && "gap-4", className)}
    >
      {children}
    </ol>
  );
}

export type TimelineItemProps = {
  /** 圆点的样子。solid 是实心的，标出最新的一步，一条时间线里最多一个，读屏会念出来 */
  variant?: "hollow" | "solid";
  /** 代替圆点，例如 16 的 StatusIcon、sm 的头像。没通过、失败的要在文字里也写出来，不只靠图标 */
  leading?: ReactNode;
  /** 这一步的内容，从上往下排 */
  children: ReactNode;
  className?: string;
  classNames?: { content?: string };
};

/** 时间线的一步 TimelineItem：只管左边的圆点和连线，右边放什么自己定 */
export function TimelineItem({
  variant = "hollow",
  leading,
  children,
  className,
  classNames,
}: TimelineItemProps) {
  return (
    <li
      aria-current={variant === "solid" ? "step" : undefined}
      className={mergeClasses(
        "group/item flex gap-3 group-data-connected/timeline:not-last:min-h-18",
        className,
      )}
    >
      <span className="flex min-w-4 shrink-0 flex-col items-center">
        <span className="flex min-h-6 items-center">
          {leading ?? (
            <span className="flex size-4 items-center justify-center">
              <span
                className={cx(
                  "size-2.5 rounded-ui-full",
                  variant === "solid"
                    ? "bg-ui-border-selected forced-colors:bg-[Highlight]"
                    : "border-2 border-ui-control-off bg-(--ui-ground)",
                )}
              />
            </span>
          )}
        </span>
        <span className="hidden w-px flex-1 bg-ui-border-default group-data-connected/timeline:group-not-last/item:block forced-colors:bg-[CanvasText]" />
      </span>
      <div
        className={mergeClasses(
          "min-w-0 flex-1 group-data-connected/timeline:group-not-last/item:pb-3",
          classNames?.content,
        )}
      >
        {children}
      </div>
    </li>
  );
}
