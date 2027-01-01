import { isValidElement, type ReactElement, type ReactNode } from "react";
import { cx, type IconComponent, mergeClasses } from "../common/lib.ts";

const TONES = {
  brand: { box: "bg-ui-brand-muted text-ui-brand-text", plain: "text-ui-brand-text" },
  neutral: { box: "bg-ui-bg-sunken text-ui-text-secondary", plain: "text-ui-text-tertiary" },
  success: { box: "bg-ui-success-muted text-ui-success-text", plain: "text-ui-success-text" },
  error: { box: "bg-ui-error-muted text-ui-error-text", plain: "text-ui-error-text" },
};

export type EmptyStateClassNames = {
  box?: string;
  /** 图标和它下面的底 */
  icon?: string;
  title?: string;
  message?: string;
  actions?: string;
};

export type EmptyStateProps = {
  /** 传图标组件按 24 画，颜色跟着 tone；传节点原样放，例如插画。不传就不画 */
  icon?: IconComponent | ReactElement;
  /** 图标的颜色。不写时 md 是品牌色，sm 是灰色 */
  tone?: keyof typeof TONES;
  /** 表格、小面板里用 sm：图标不带底，字小一号 */
  size?: "md" | "sm";
  title: ReactNode;
  message?: ReactNode;
  /** 下一步做什么，放 Button：主要的在前，另外还能做的用 ghost */
  actions?: ReactNode;
  /**
   * 使用中才变成空的，传 true 让读屏念出来，例如搜索没有结果、加载失败。
   * 一打开就是空的不用传
   */
  announce?: boolean;
  className?: string;
  classNames?: EmptyStateClassNames;
};

/** 空状态 EmptyState：放在内容卡片正中。说清为什么是空的，以及下一步做什么 */
export function EmptyState({
  icon,
  size = "md",
  tone = size === "md" ? "brand" : "neutral",
  title,
  message,
  actions,
  announce = false,
  className,
  classNames = {},
}: EmptyStateProps) {
  const md = size === "md";
  return (
    <div
      className={mergeClasses(
        "flex w-full flex-col items-center justify-center text-center",
        md ? "min-h-60 gap-4" : "min-h-40 gap-2",
        className,
        classNames.box,
      )}
    >
      {icon && (
        <span
          className={mergeClasses(
            "flex shrink-0 items-center justify-center",
            md ? cx("size-14 rounded-ui-xl", TONES[tone].box) : TONES[tone].plain,
            classNames.icon,
          )}
        >
          <Mark icon={icon} />
        </span>
      )}
      {/* 只念文字，按钮不跟着念 */}
      <div
        role={announce ? "status" : undefined}
        className={cx("flex max-w-100 min-w-0 flex-col wrap-anywhere", md ? "gap-1" : "gap-2")}
      >
        <div
          className={mergeClasses(
            "text-ui-text-primary",
            md ? "text-ui-lg font-ui-semibold" : "text-ui-sm font-ui-medium",
            classNames.title,
          )}
        >
          {title}
        </div>
        {message && (
          <div
            className={mergeClasses(
              "text-pretty text-ui-text-secondary",
              md ? "text-ui-sm" : "text-ui-xs",
              classNames.message,
            )}
          >
            {message}
          </div>
        )}
      </div>
      {actions && (
        <div
          className={mergeClasses(
            "flex flex-wrap items-center justify-center gap-2 empty:hidden",
            classNames.actions,
          )}
        >
          {actions}
        </div>
      )}
    </div>
  );
}

function Mark({ icon }: { icon: IconComponent | ReactElement }) {
  if (isValidElement(icon)) return icon;
  const Icon = icon;
  return <Icon size={24} />;
}
