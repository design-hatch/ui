import { View } from "react-native";
import { cx, type IconComponent, useColor } from "../common/lib";
import { Text } from "../common/text";

/**
 * 标签的外形
 *
 * - `subtle`：浅底，没有描边，默认
 * - `outline`：只有描边，没有底色，比浅底的轻
 */
export type TagVariant = "subtle" | "outline";

/**
 * 标签的颜色，按状态选
 *
 * - `neutral`：灰色，不表示状态，默认
 * - `brand`：品牌色，想突出、又不表示状态时用
 * - `success`：成功，例如“已完成”
 * - `warning`：要留意，例如“快到期”
 * - `error`：出错或不能用，例如“已失效”
 * - `info`：一般的提示，例如“处理中”
 */
export type TagTone = "neutral" | "brand" | "success" | "warning" | "error" | "info";

const TONES: Record<
  TagTone,
  {
    /** 浅底时的底色 */
    subtle: string;
    /** 描边时的描边颜色 */
    outline: string;
    /** 文字颜色 */
    text: string;
    /** 图标颜色的变量名，和文字一致 */
    icon: string;
  }
> = {
  neutral: {
    subtle: "bg-soft-bg-disabled",
    outline: "border-soft-border-strong",
    text: "text-soft-text-secondary",
    icon: "text-secondary",
  },
  brand: {
    subtle: "bg-soft-brand-muted",
    outline: "border-soft-brand-text",
    text: "text-soft-brand-text",
    icon: "brand-text",
  },
  success: {
    subtle: "bg-soft-success-muted",
    outline: "border-soft-success-text",
    text: "text-soft-success-text",
    icon: "success-text",
  },
  warning: {
    subtle: "bg-soft-warning-muted",
    outline: "border-soft-warning-text",
    text: "text-soft-warning-text",
    icon: "warning-text",
  },
  error: {
    subtle: "bg-soft-error-muted",
    outline: "border-soft-error-text",
    text: "text-soft-error-text",
    icon: "error-text",
  },
  info: {
    subtle: "bg-soft-info-muted",
    outline: "border-soft-info-text",
    text: "text-soft-info-text",
    icon: "info-text",
  },
};

export type TagProps = {
  /** 标签上的文字，例如“进行中” */
  label: string;
  /** 标签的外形，默认 subtle */
  variant?: TagVariant;
  /** 标签的颜色，默认 neutral */
  tone?: TagTone;
  /** 文字前面的图标，颜色和文字一致 */
  icon?: IconComponent;
  /** 只用来排布，例如 self-center */
  className?: string;
};

/** 标签 Tag：只用来标注状态或分类，不可点击。可点击的筛选用筛选标签 */
export function Tag({
  label,
  variant = "subtle",
  tone = "neutral",
  icon: Icon,
  className,
}: TagProps) {
  const look = TONES[tone];
  const iconColor = useColor(look.icon);
  return (
    // 外面套一层：容器把这一层拉宽、拉高时，里面的标签还是自己的大小；放不下时文字末尾变省略号
    <View className={cx("flex-row items-start", className)}>
      <View
        className={cx(
          "min-h-6 shrink flex-row items-center gap-1 rounded-soft-full",
          // 描边画在里面，左右各让出 1，两种样式一样宽
          variant === "outline" ? cx("border px-[7px]", look.outline) : cx("px-2", look.subtle),
        )}
      >
        {Icon && <Icon size={12} color={iconColor} />}
        <Text numberOfLines={1} className={cx("shrink text-soft-xs font-soft-medium", look.text)}>
          {label}
        </Text>
      </View>
    </View>
  );
}
