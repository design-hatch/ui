import type { ReactNode } from "react";
import { ActionTarget, type Target } from "@/components/ui/action-target";
import { buttonClass } from "@/components/ui/button";
import { cx } from "@/components/ui/lib";
import { StatusIcon, type StatusTone } from "@/components/ui/status-icon";

const TYPES = {
  success: { tone: "success", box: "bg-ui-success-subtle inset-ring-ui-success-border" },
  partial: { tone: "warning", box: "bg-ui-warning-subtle inset-ring-ui-warning-border" },
  failed: { tone: "error", box: "bg-ui-error-subtle inset-ring-ui-error-border" },
} satisfies Record<string, { tone: StatusTone; box: string }>;

export type ImportResultProps = {
  /** 全部成功、部分失败、全部失败 */
  type: keyof typeof TYPES;
  /** 直接说结果，例如“有 12 行没有导入” */
  title: string;
  /** 写入了多少、接下来怎么办，例如“已写入 1,268 行。下载失败的行，改好后重新上传。” */
  description?: ReactNode;
  /** 能解决问题的操作，例如“下载失败的行”“重新上传”。下载传 href，就是一个链接 */
  actions?: readonly (Target & { label: string })[];
  className?: string;
};

/** 导入结果 ImportResult：批量导入完成后显示。部分失败时，成功的先入库，失败的行可以下载，改好后再传 */
export function ImportResult({ type, title, description, actions, className }: ImportResultProps) {
  const { tone, box } = TYPES[type];
  return (
    <div
      role={type === "success" ? "status" : "alert"}
      className={cx("flex gap-3 rounded-ui-md p-4 inset-ring forced-colors:border", box, className)}
    >
      <StatusIcon tone={tone} />
      {/* 窄的时候按钮换到下一行，和文字对齐 */}
      <div className="flex min-w-0 flex-1 flex-wrap gap-3">
        <div className="flex min-w-40 flex-1 flex-col gap-1">
          <p className="text-ui-md font-semibold break-words text-ui-text-primary">{title}</p>
          {description && (
            <p className="text-ui-sm break-words text-ui-text-secondary">{description}</p>
          )}
        </div>
        {actions && actions.length > 0 && (
          <div className="flex h-fit flex-wrap gap-2">
            {actions.map(({ label, ...target }) => (
              <ActionTarget
                key={label}
                {...target}
                className={buttonClass({ variant: "outline", size: "sm" })}
              >
                {label}
              </ActionTarget>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
