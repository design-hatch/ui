import { cx } from "@ui/admin/lib";
import { ProgressBar } from "@ui/admin/progress-bar";

export type PasswordLevel = "weak" | "medium" | "strong";

const LEVELS = {
  weak: { label: "弱", value: 33, tone: "error" },
  medium: { label: "中", value: 67, tone: "warning" },
  strong: { label: "强", value: 100, tone: "success" },
} as const;

type Props = {
  /** 按项目自己的密码规则算好再传。还没填时传 null */
  level: PasswordLevel | null;
  /** 还差什么，例如“再加入数字和符号”。还没填时写要求，例如“至少 8 位，包含字母和数字” */
  hint?: string;
  /** 只用来排布，例如 w-60 */
  className?: string;
};

/** 密码强度 PasswordStrength：设置新密码时放在密码框下面，隔 8 */
export function PasswordStrength({ level, hint, className }: Props) {
  const look = level && LEVELS[level];
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      {/* 下面那行会念出强度，这里不再念百分比 */}
      <div aria-hidden>
        <ProgressBar
          hideLabel
          label="密码强度"
          segments={3}
          value={look?.value ?? 0}
          tone={look?.tone}
          className="h-1"
          classNames={{ track: "bg-ui-border-subtle" }}
        />
      </div>
      {/* 强度变了，读屏会念出来 */}
      <p role="status" className="relative min-h-[1lh] text-ui-xs text-ui-text-secondary">
        {look && <span className="sr-only">密码强度</span>}
        {[look?.label, hint].filter(Boolean).join("：")}
      </p>
    </div>
  );
}
