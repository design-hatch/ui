import { Check, Minus } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "@/components/ui/lib";

export type CheckItemProps = {
  /** 不包含这一项：图标换成横线，读屏会先念“不包含” */
  excluded?: boolean;
  children: ReactNode;
};

/** 要点 CheckItem：写在 <ul> 里，一条一行，说清楚包含什么 */
export function CheckItem({ excluded = false, children }: CheckItemProps) {
  const Icon = excluded ? Minus : Check;
  return (
    <li
      className={cx(
        "flex items-start gap-3 text-ui-lg",
        excluded ? "text-ui-text-tertiary" : "text-ui-text-primary",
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
