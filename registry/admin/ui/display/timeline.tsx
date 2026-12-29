import { cx } from "@/components/ui/lib";
import { StatusIcon } from "@/components/ui/status-icon";

export type TimelineItem = {
  key: string;
  /** 发生了什么。没通过、失败的要在这里写出来，不只靠图标 */
  title: string;
  /** 谁做的 */
  person?: string;
  /** 已经排好格式的时间，例如“今天 14:30” */
  time: string;
  /** current 是最新的一步，一条时间线里最多一个 */
  state?: "past" | "current" | "success" | "error";
};

export type TimelineProps = {
  /** 从新到旧 */
  items: readonly TimelineItem[];
  className?: string;
};

/** 时间线 Timeline：流转进度和版本历史。谁改了什么用操作记录 */
export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={cx("flex flex-col", className)}>
      {items.map(({ key, title, person, time, state = "past" }) => (
        <li
          key={key}
          aria-current={state === "current" ? "step" : undefined}
          className="group/item flex gap-3 not-last:min-h-18"
        >
          <span aria-hidden className="flex w-4 shrink-0 flex-col items-center gap-1 pt-1">
            {state === "success" || state === "error" ? (
              <StatusIcon tone={state} size={16} />
            ) : (
              <span className="flex size-4 shrink-0 items-center justify-center">
                <span
                  className={cx(
                    "size-2.5 rounded-ui-full",
                    state === "current"
                      ? "bg-ui-border-selected forced-colors:bg-[Highlight]"
                      : "border-2 border-ui-control-off bg-ui-bg-surface",
                  )}
                />
              </span>
            )}
            <span className="w-px flex-1 bg-ui-border-default group-last/item:hidden forced-colors:bg-[CanvasText]" />
          </span>
          <div className="min-w-0 flex-1 group-not-last/item:pb-3">
            <p
              className={cx(
                "text-ui-md text-ui-text-primary",
                state === "current" && "font-semibold",
              )}
            >
              {title}
            </p>
            <p className="text-ui-xs text-ui-text-secondary">
              {person === undefined ? time : `${person} · ${time}`}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
