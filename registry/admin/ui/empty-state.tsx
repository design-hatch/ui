import { Inbox, Lock, RefreshCw, SearchX } from "lucide-react";
import type { ReactNode } from "react";
import { cx, type IconComponent } from "@/components/ui/lib";

const TYPES = {
  empty: { icon: Inbox, title: "还没有内容", description: "新建后会显示在这里。" },
  noresult: {
    icon: SearchX,
    title: "没有符合条件的内容",
    description: "减少筛选条件，或换个关键词。",
  },
  error: {
    icon: RefreshCw,
    title: "内容没有加载出来",
    description: "检查网络后重试，仍然不行请联系管理员。",
  },
  forbidden: { icon: Lock, title: "你没有查看权限", description: "向管理员申请后就能看到。" },
};

export type EmptyStateProps = {
  type?: keyof typeof TYPES;
  /** 卡片和小面板里用 sm，里面的按钮也用 sm */
  size?: "md" | "sm";
  /** 不传时用各类型默认的 */
  icon?: IconComponent;
  /** 项目自己的插画，代替图标，占 104×104，例如 <img src="…" alt="" />。只用在整页的大块空白处，不和 sm 一起用 */
  illustration?: ReactNode;
  title?: string;
  description?: string;
  /**
   * 一个能走下去的操作。empty 用主要按钮“新建”；noresult 用描边按钮“清空筛选”，不给“新建”；
   * error 用描边按钮“重试”
   */
  action?: ReactNode;
  className?: string;
};

/** 空状态 EmptyState：放在表格、卡片和面板里。先说明现在是什么情况，再给一个操作 */
export function EmptyState({
  type = "empty",
  size = "md",
  icon,
  illustration,
  title = TYPES[type].title,
  description = TYPES[type].description,
  action,
  className,
}: EmptyStateProps) {
  const Icon = icon ?? TYPES[type].icon;
  const md = size === "md";
  return (
    <div
      className={cx(
        "flex w-90 max-w-full flex-col items-center text-center",
        md ? "gap-4 px-4 py-10" : "gap-2 px-3 py-4",
        className,
      )}
    >
      <span
        className={cx(
          "flex shrink-0 items-center justify-center rounded-ui-full",
          illustration
            ? "size-30 bg-ui-brand-muted *:size-26"
            : cx(
                md ? "size-16" : "size-10",
                type === "error"
                  ? "bg-ui-error-muted text-ui-error-text"
                  : "bg-ui-brand-muted text-ui-brand-text",
              ),
        )}
      >
        {illustration ?? <Icon size={md ? 28 : 20} />}
      </span>
      <div className="flex flex-col gap-1">
        <p className={cx("font-semibold text-ui-text-primary", md ? "text-ui-lg" : "text-ui-md")}>
          {title}
        </p>
        <p className="text-ui-sm text-ui-text-secondary">{description}</p>
      </div>
      {action}
    </div>
  );
}
