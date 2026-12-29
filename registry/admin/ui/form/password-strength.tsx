import { cx } from "@/components/ui/lib";

export type PasswordLevel = "weak" | "medium" | "strong";

const LEVELS: Record<PasswordLevel, { label: string; filled: number; color: string }> = {
  weak: { label: "弱", filled: 1, color: "bg-ui-error-solid" },
  medium: { label: "中", filled: 2, color: "bg-ui-warning-solid" },
  strong: { label: "强", filled: 3, color: "bg-ui-success-solid" },
};

export type PasswordStrengthProps = {
  /** 按项目自己的密码规则算好再传。还没填时传 null */
  level: PasswordLevel | null;
  /** 还差什么，例如“再加入数字和符号”。还没填时写要求，例如“至少 8 位，包含字母和数字” */
  hint?: string;
  /** 只用来排布，例如 w-60 */
  className?: string;
};

/** 密码强度 PasswordStrength：设置新密码时放在密码框下面，隔 8 */
export function PasswordStrength({ level, hint, className }: PasswordStrengthProps) {
  const { label, filled, color } = level ? LEVELS[level] : { label: "", filled: 0, color: "" };
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <div aria-hidden className="flex gap-1">
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={cx(
              "h-1 flex-1 rounded-ui-full transition-colors duration-ui-fast",
              step <= filled
                ? cx(color, "forced-colors:bg-[CanvasText]")
                : "bg-ui-border-subtle forced-colors:border",
            )}
          />
        ))}
      </div>
      {/* 强度变了，读屏会念出来 */}
      <p role="status" className="relative min-h-[1lh] text-ui-xs text-ui-text-secondary">
        {label && <span className="sr-only">密码强度</span>}
        {[label, hint].filter(Boolean).join("：")}
      </p>
    </div>
  );
}
