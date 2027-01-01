import { View } from "react-native";
import { cx } from "../common/lib";
import { Text } from "../common/text";

/**
 * 角标的颜色
 *
 * - `error`：红色，提醒有新的，默认
 * - `success`：绿色，表示正常
 * - `brand`：品牌色，不表示状态
 */
export type BadgeTone = "error" | "success" | "brand";

const TONES: Record<
  BadgeTone,
  {
    /** 底色 */
    box: string;
    /** 文字颜色 */
    text: string;
  }
> = {
  error: { box: "bg-soft-error-solid", text: "text-soft-error-on-solid" },
  success: { box: "bg-soft-success-solid", text: "text-soft-success-on-solid" },
  brand: { box: "bg-soft-brand-solid", text: "text-soft-brand-on-solid" },
};

export type BadgeProps = {
  /** 数字。超过 99 显示 99+，0 和负数不显示 */
  count?: number;
  /** 文字，例如“新”。count 和 text 都不传就是圆点 */
  text?: string;
  /** 角标的颜色，默认 error */
  tone?: BadgeTone;
  /** 只用来排布，例如 absolute -right-1 -top-1 */
  className?: string;
};

/**
 * 徽标 Badge：圆点、数字或一两个字。可以单独放在一行里，也可以放进别的组件的 badge 插槽，
 * 叠在图标、头像的角上，位置由那个组件定
 */
export function Badge({ count, text, tone = "error", className }: BadgeProps) {
  if (count !== undefined && count <= 0) return null;
  const content = count === undefined ? text || undefined : count > 99 ? "99+" : String(count);
  const look = TONES[tone];
  return (
    // 外面套一层：容器把这一层拉宽、拉高时，里面的徽标还是自己的大小
    <View className={cx("flex-row items-start", className)}>
      {content === undefined ? (
        <View className={cx("h-2 w-2 rounded-soft-full", look.box)} />
      ) : (
        <View
          className={cx(
            "min-h-[18px] min-w-[18px] items-center justify-center rounded-soft-full px-1.5",
            look.box,
          )}
        >
          <Text className={cx("text-soft-2xs font-soft-semibold", look.text)}>{content}</Text>
        </View>
      )}
    </View>
  );
}
