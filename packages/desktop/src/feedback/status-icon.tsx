import { mergeClasses } from "../common/lib.ts";

export type StatusTone = "success" | "error" | "warning" | "info";

const CIRCLE = "M12 0a12 12 0 1 0 0 24 12 12 0 1 0 0-24z";
const TRIANGLE = "M12 4.2l8.9 15.6h-17.8z";
const MARKS: Record<StatusTone, string> = {
  success: "M7.6 12.4l3.1 3 5.7-6.2",
  error: "M12 7.2v5.4m0 3.9v0.1",
  warning: "M12 9v4.6m0 3.3v0.1",
  info: "M12 7.4v0.1m0 3.9v5.4",
};
const SOLID: Record<StatusTone, string> = {
  success: "text-ui-success-solid",
  error: "text-ui-error-solid",
  warning: "text-ui-warning-solid",
  info: "text-ui-info-solid",
};
const ON_SOLID: Record<StatusTone, string> = {
  success: "text-ui-success-on-solid",
  error: "text-ui-error-on-solid",
  warning: "text-ui-warning-on-solid",
  info: "text-ui-info-on-solid",
};

export type StatusIconProps = {
  tone: StatusTone;
  size?: 16 | 20 | 24 | 28 | 56;
  className?: string;
};

/**
 * 状态图标 StatusIcon：成功、失败、警告、信息都用它，不另画。叉只表示关闭、删除或清空，不表示失败。
 * 旁边要有文字说明，所以读屏跳过图标本身
 */
export function StatusIcon({ tone, size = 20, className }: StatusIconProps) {
  const warning = tone === "warning";
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={mergeClasses("shrink-0", className)}
    >
      <path
        d={warning ? TRIANGLE : CIRCLE}
        fill="currentColor"
        stroke={warning ? "currentColor" : undefined}
        strokeWidth={warning ? 5 : undefined}
        className={SOLID[tone]}
      />
      <path
        d={MARKS[tone]}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        className={ON_SOLID[tone]}
      />
    </svg>
  );
}
