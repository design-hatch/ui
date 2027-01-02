"use client";

import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";
import { StatusIcon } from "../feedback/status-icon.tsx";

export type StepItem = {
  /** 写做什么，例如“设置权限”，不写“第一步” */
  title: ReactNode;
  description?: ReactNode;
};

export type StepsProps = {
  /** 3 到 5 步 */
  items: readonly StepItem[];
  /** 正在做第几步，从 0 开始。等于步数时，全部已经完成 */
  current: number;
  /** 正在做的这一步出错了 */
  error?: boolean;
  /** 传了以后，已经完成的步骤能点回去。点完它就不再是按钮，焦点由页面放到那一步的内容上 */
  onSelect?: (index: number) => void;
  /** 流程进度这类每步都有说明的用 vertical */
  variant?: "horizontal" | "vertical";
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
  current: "font-ui-semibold text-ui-text-primary",
  upcoming: "text-ui-text-secondary",
  error: "text-ui-error-text",
};

/** 步骤条 Steps：分步填写和流程进度用，说明走到哪一步。手机上横着放不下，只写正在做的那一步叫什么 */
export function Steps({
  items,
  current,
  error = false,
  onSelect,
  variant = "horizontal",
  label = "步骤",
  className,
}: StepsProps) {
  const vertical = variant === "vertical";
  return (
    <ol
      aria-label={label}
      className={mergeClasses("flex", vertical ? "flex-col" : "gap-3", className)}
    >
      {items.map(({ title, description }, index) => {
        const state: State =
          index < current ? "done" : index > current ? "upcoming" : error ? "error" : "current";
        const last = index === items.length - 1;
        /** 手机上只剩记号，文字留给读屏 */
        const away = !vertical && index !== current;
        const line = state === "done" ? "bg-ui-brand-border" : "bg-ui-border-default";
        const name = (
          <>
            <span className={cx("truncate", away && "max-md:sr-only")}>{title}</span>
            <span className="sr-only">，{SPOKEN[state]}</span>
          </>
        );
        const texts = (
          <div className={cx("min-w-0", vertical && !last && "pb-5", away && "max-md:-mr-2")}>
            {onSelect && state === "done" ? (
              <button
                type="button"
                onClick={() => onSelect(index)}
                className={cx(
                  // 点按的范围往左扩到前面的记号
                  "relative flex max-w-full rounded-ui-xs text-left text-ui-md leading-6 transition-colors duration-ui-fast after:absolute after:inset-y-0 after:right-0 hover:text-ui-brand-text",
                  vertical ? "after:-left-9" : "after:-left-8",
                  // 按钮盖在记号上，焦点描边画在记号外面
                  away && "max-md:-ml-8 max-md:size-6 max-md:max-w-none max-md:after:left-0",
                  TEXTS[state],
                  focusOuter,
                )}
              >
                {name}
              </button>
            ) : (
              <p className={cx("relative truncate text-ui-md leading-6", TEXTS[state])}>{name}</p>
            )}
            {description && (
              <p
                className={cx(
                  "text-ui-xs font-ui-regular text-ui-text-secondary",
                  away && "max-md:sr-only",
                )}
              >
                {description}
              </p>
            )}
          </div>
        );
        return (
          <li
            key={index}
            aria-current={index === current ? "step" : undefined}
            className={cx(
              "flex min-w-0",
              vertical
                ? cx("gap-3", !last && "min-h-19")
                : cx(
                    "gap-2",
                    !last && "flex-1",
                    // 地方很窄时，让正在做的那一步的字先省略，记号之间的线还在
                    away ? "max-md:min-w-fit" : "max-md:flex-auto",
                  ),
            )}
          >
            {vertical ? (
              <div className="flex shrink-0 flex-col items-center gap-1">
                <Mark state={state} index={index} />
                {!last && (
                  <span
                    aria-hidden
                    className={cx("w-px flex-1 forced-colors:bg-[CanvasText]", line)}
                  />
                )}
              </div>
            ) : (
              <Mark state={state} index={index} />
            )}
            {texts}
            {!vertical && !last && (
              <span aria-hidden className="flex h-6 min-w-4 flex-1 items-center">
                <span className={cx("h-px flex-1 forced-colors:bg-[CanvasText]", line)} />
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
        "flex size-6 shrink-0 items-center justify-center rounded-ui-full font-ui-number text-ui-xs font-ui-semibold forced-colors:border",
        state === "done"
          ? "bg-ui-brand-muted text-ui-brand-text"
          : state === "current"
            ? "bg-ui-brand-solid text-ui-brand-on-solid forced-colors:border-2"
            : "bg-(--ui-ground) text-ui-text-secondary inset-ring inset-ring-ui-border-default",
      )}
    >
      {state === "done" ? <Check size={14} /> : index + 1}
    </span>
  );
}
