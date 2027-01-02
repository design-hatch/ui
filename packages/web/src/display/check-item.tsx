import { Check, Minus } from "lucide-react";
import type { ReactNode } from "react";
import { cx, mergeClasses } from "../common/lib.ts";

export type CheckItemProps = {
  /** 不包含这一项：图标换成横线，读屏会先念“不包含” */
  excluded?: boolean;
  children: ReactNode;
  /** 改字号、图标和字的间隔 */
  className?: string;
};

/** 要点 CheckItem：写在 <ul> 里，一条一行，说清楚包含什么 */
export function CheckItem({ excluded = false, children, className }: CheckItemProps) {
  const Icon = excluded ? Minus : Check;
  return (
    <li
      className={mergeClasses(
        "flex items-start gap-3 text-ui-lg",
        excluded ? "text-ui-text-tertiary" : "text-ui-text-primary",
        className,
      )}
    >
      <Icon
        size={20}
        // 和第一行文字对齐：行高 24，图标 20
        className={cx("mt-0.5 shrink-0", excluded ? "text-ui-text-tertiary" : "text-ui-brand-text")}
      />
      <span className="min-w-0">
        {excluded && <span className="sr-only">不包含：</span>}
        {children}
      </span>
    </li>
  );
}
