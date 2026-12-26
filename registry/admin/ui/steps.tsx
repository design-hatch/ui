import { Check } from "lucide-react";
import { cx } from "@/components/ui/lib";
import { StatusIcon } from "@/components/ui/status-icon";

export type StepItem = {
  /** 写做什么，例如“设置权限”，不写“第一步” */
  label: string;
  description?: string;
};

export type StepsProps = {
  /** 3 到 5 步 */
  steps: readonly StepItem[];
  /** 正在做第几步，从 0 开始。等于步数时，全部已经完成 */
  current: number;
  /** 正在做的这一步出错了 */
  error?: boolean;
  /** 流程进度这类每步都有说明的用 vertical */
  orientation?: "horizontal" | "vertical";
  /** 读屏念的名称 */
  label?: string;
  className?: string;
};

type State = "done" | "current" | "upcoming" | "error";

const SPOKEN: Record<State, string> = {
  done: "已完成",
  current: "进行中",
  upcoming: "未开始",
  error: "出错",
};

const TEXTS: Record<State, string> = {
  done: "text-ui-text-primary",
  current: "font-semibold text-ui-text-primary",
  upcoming: "text-ui-text-secondary",
  error: "text-ui-error-text",
};

/** 步骤条 Steps：分步填写和流程进度用，只说明走到哪一步，不能点 */
export function Steps({
  steps,
  current,
  error = false,
  orientation = "horizontal",
  label = "步骤",
  className,
}: StepsProps) {
  const vertical = orientation === "vertical";
  return (
    <ol aria-label={label} className={cx("flex", vertical ? "flex-col" : "gap-3", className)}>
      {steps.map(({ label: text, description }, index) => {
        const state: State =
          index < current ? "done" : index > current ? "upcoming" : error ? "error" : "current";
        const last = index === steps.length - 1;
        const line = state === "done" ? "bg-ui-brand-border" : "bg-ui-border-default";
        const texts = (
          <div className={cx("min-w-0", vertical && !last && "pb-5")}>
            <p className={cx("relative truncate text-ui-md leading-6", TEXTS[state])}>
              {text}
              <span className="sr-only">，{SPOKEN[state]}</span>
            </p>
            {description && (
              <p className="text-ui-xs font-normal text-ui-text-secondary">{description}</p>
            )}
          </div>
        );
        return (
          <li
            key={index}
            aria-current={index === current ? "step" : undefined}
            className={cx(
              "flex min-w-0",
              vertical ? cx("gap-3", !last && "min-h-19") : cx("gap-2", !last && "flex-1"),
            )}
          >
            {vertical ? (
              <div className="flex shrink-0 flex-col items-center gap-1">
                <Mark state={state} index={index} />
                {!last && <span aria-hidden className={cx("w-px flex-1", line)} />}
              </div>
            ) : (
              <Mark state={state} index={index} />
            )}
            {texts}
            {!vertical && !last && (
              <span aria-hidden className="flex h-6 min-w-4 flex-1 items-center">
                <span className={cx("h-px flex-1", line)} />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Mark({ state, index }: { state: State; index: number }) {
  if (state === "error") return <StatusIcon tone="error" size={24} />;
  return (
    <span
      aria-hidden
      className={cx(
        "flex size-6 shrink-0 items-center justify-center rounded-ui-full font-ui-number text-ui-xs font-semibold",
        state === "done"
          ? "bg-ui-brand-muted text-ui-brand-text"
          : state === "current"
            ? "bg-ui-brand-solid text-ui-brand-on-solid"
            : "bg-ui-bg-surface text-ui-text-secondary inset-ring inset-ring-ui-border-default",
      )}
    >
      {state === "done" ? <Check size={14} /> : index + 1}
    </span>
  );
}
