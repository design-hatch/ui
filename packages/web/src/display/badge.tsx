import { mergeClasses } from "../common/lib.ts";

const TONES = {
  error: "bg-ui-error-solid text-ui-error-on-solid",
  success: "bg-ui-success-solid text-ui-success-on-solid",
  brand: "bg-ui-brand-solid text-ui-brand-on-solid",
};

export type BadgeProps = {
  /** 数字。超过 99 写成 99+，0 和负数不显示 */
  count?: number;
  /** 一两个字，例如“新”。count 和 text 都不传就是圆点 */
  text?: string;
  /** error 提醒有新的，success 表示正常、在线，brand 不表示状态 */
  tone?: keyof typeof TONES;
  className?: string;
};

/**
 * 徽标 Badge：圆点、数字或一两个字。可以单独放在一行里，也可以放进头像、图标按钮的 badge，位置由它们定。
 * 放在那里时读屏念的是它们的名称，要说的写进名称里，例如“通知，3 条没看”
 */
export function Badge({ count, text, tone = "error", className }: BadgeProps) {
  if (count !== undefined && !(count > 0)) return null;
  const content = count === undefined ? text : count > 99 ? "99+" : count;
  return (
    <span
      data-dot={content ? undefined : true}
      // w-fit：外面竖着排时不被拉成一整条
      className={mergeClasses(
        "inline-flex w-fit shrink-0 items-center justify-center rounded-ui-full",
        TONES[tone],
        // 高对比度下底色会去掉：圆点换成系统的颜色，有字的描一圈。不用 border，它会占掉字的位置
        content
          ? "h-4.5 min-w-4.5 px-1.5 font-ui-number text-ui-2xs font-ui-semibold whitespace-nowrap forced-colors:outline"
          : "size-2 forced-colors:bg-[Highlight]",
        className,
      )}
    >
      {content}
    </span>
  );
}
