import { CircleAlert, CircleCheck, Inbox, Lock, SearchX, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import { cx, type IconComponent } from "../common/lib.ts";

const TYPES = {
  empty: {
    icon: Inbox,
    title: "还没有内容",
    description: "新建一个文档，或把文件拖到这里。",
  },
  "no-result": {
    icon: SearchX,
    title: "没有找到匹配的内容",
    description: "换个关键词，或清空筛选条件。",
  },
  offline: {
    icon: WifiOff,
    title: "没有连接到网络",
    description: "已下载的内容仍然可以查看。",
  },
  error: {
    icon: CircleAlert,
    title: "没有加载出来",
    description: "可能是网络不稳定，请稍后重试。",
  },
  forbidden: { icon: Lock, title: "没有查看权限", description: "请联系所有者开通。" },
  done: { icon: CircleCheck, title: "全部处理完了", description: "有新内容时会显示在这里。" },
};

export type EmptyStateProps = {
  type?: keyof typeof TYPES;
  /** 表格、小面板里用 sm：图标不带底，也不放按钮 */
  size?: "md" | "sm";
  /** 不传时用各类型默认的 */
  icon?: IconComponent;
  title?: ReactNode;
  /** 传 null 就不写说明 */
  description?: ReactNode;
  /** 下一步做什么，一个按钮。新建、重试、申请权限用主要按钮，清空筛选、重新连接用次要按钮 */
  action?: ReactNode;
  /** 另外还能做的，用文字按钮，例如几次都没加载出来以后的“查看详情” */
  secondaryAction?: ReactNode;
  /**
   * 使用中才变成空的，传 true 让读屏念出来，例如搜索没有结果、加载失败。
   * 一打开就是空的不用传
   */
  announce?: boolean;
  className?: string;
};

/** 空状态 EmptyState：放在内容卡片正中。说清为什么是空的，以及下一步做什么 */
export function EmptyState({
  type = "empty",
  size = "md",
  icon,
  title = TYPES[type].title,
  description = TYPES[type].description,
  action,
  secondaryAction,
  announce = false,
  className,
}: EmptyStateProps) {
  const Icon = icon ?? TYPES[type].icon;
  const md = size === "md";
  return (
    <div
      className={cx(
        "flex w-full flex-col items-center justify-center text-center",
        md ? "gap-4 [:where(&)]:min-h-60" : "gap-2 [:where(&)]:min-h-40",
        className,
      )}
    >
      {md ? (
        <span className="flex size-14 shrink-0 items-center justify-center rounded-ui-xl bg-ui-brand-muted text-ui-brand-text">
          <Icon size={24} />
        </span>
      ) : (
        <Icon size={24} className="shrink-0 text-ui-text-tertiary" />
      )}
      {/* 只念文字，按钮不跟着念 */}
      <div
        role={announce ? "status" : undefined}
        className={cx("flex max-w-100 min-w-0 flex-col wrap-anywhere", md ? "gap-1" : "gap-2")}
      >
        <div
          className={cx(
            "text-ui-text-primary",
            md ? "text-ui-lg font-ui-semibold" : "text-ui-sm font-ui-medium",
          )}
        >
          {title}
        </div>
        {description !== null && (
          <div
            className={cx("text-pretty text-ui-text-secondary", md ? "text-ui-sm" : "text-ui-xs")}
          >
            {description}
          </div>
        )}
      </div>
      {(action || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
