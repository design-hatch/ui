import { usePressable } from "@ui/base-native/pressable";
import { Pressable, View } from "react-native";
import { useDisabled } from "../common/environment";
import { cx, type IconComponent, useColor } from "../common/lib";
import { Text } from "../common/text";
import { withClasses } from "../parts/classes";

/**
 * 文字操作的颜色。状态色的几种放进同色的横幅里用
 *
 * - `brand`：品牌色，默认
 * - `secondary`：次要的灰色，放在标题旁边不抢眼
 * - `info`：提示的颜色，配 info 的横幅
 * - `success`：成功的颜色，配 success 的横幅
 * - `warning`：警告的颜色，配 warning 的横幅
 * - `error`：错误的颜色，配 error 的横幅
 */
export type TextButtonTone = "brand" | "secondary" | "info" | "success" | "warning" | "error";

const TONES: Record<
  TextButtonTone,
  {
    /** 文字颜色 */
    text: string;
    /** 图标颜色的变量名，和文字一致 */
    icon: string;
  }
> = {
  brand: { text: "text-soft-brand-text", icon: "brand-text" },
  secondary: { text: "text-soft-text-secondary", icon: "text-secondary" },
  info: { text: "text-soft-info-text", icon: "info-text" },
  success: { text: "text-soft-success-text", icon: "success-text" },
  warning: { text: "text-soft-warning-text", icon: "warning-text" },
  error: { text: "text-soft-error-text", icon: "error-text" },
};

// regular 不写类名：Text 自己会按项目的字体补，Android 上写明和不写字的位置会差一点
const WEIGHTS = {
  regular: "",
  medium: "font-soft-medium",
  semibold: "font-soft-semibold",
} as const;

export type TextButtonProps = {
  /** 写具体动作 */
  label: string;
  /** 点按时调用。禁用时不会调用 */
  onPress?: () => void;
  /** 不能点。所在的容器禁用时也算，不用再传 */
  disabled?: boolean;
  /** 文字和图标的颜色，默认 brand */
  tone?: TextButtonTone;
  /**
   * 字号，和旁边的文字一致，默认 md
   *
   * - `lg`：16 号字
   * - `md`：14 号字
   */
  size?: "lg" | "md";
  /** 字的粗细，和旁边的文字配：默认 medium */
  weight?: keyof typeof WEIGHTS;
  /** 文字后面的图标，例如向右的箭头，大小 16 */
  trailingIcon?: IconComponent;
  /**
   * 只用来排布，例如 self-start。要它自己占一块地方时写高和留白，
   * 例如弹层标题右边的 min-h-soft-control-lg justify-center px-3
   */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/**
 * 文字操作 TextButton：只有字，没有底色和留白，按下时变淡。放进别的组件里：输入框的右边、横幅的下面、标题的旁边。
 * 单独放在页面上的操作用 Button 的 ghost，文字里的跳转用 Link
 */
export function TextButton({
  label,
  onPress,
  disabled: wantsDisabled,
  tone = "brand",
  size = "md",
  weight = "medium",
  trailingIcon: TrailingIcon,
  className,
  testID,
}: TextButtonProps) {
  const disabled = useDisabled(wantsDisabled);
  const look = TONES[tone];
  const iconColor = useColor(disabled ? "text-disabled" : look.icon);
  // 只有一行字高，点按区域按量到的高度补到 48
  const button = usePressable({ onPress, disabled });
  return (
    <Pressable
      {...button.props}
      testID={testID}
      // 字直接放在这一层：外面用 className 给它定高、加留白时，字在里面的位置才和一行普通的字一样
      className={withClasses("flex-row items-center gap-0.5", className)}
    >
      {({ pressed }) => {
        const fade = cx("transition-opacity duration-100", pressed ? "opacity-60" : "opacity-100");
        return (
          <>
            <Text
              className={cx(
                size === "lg" ? "text-soft-lg" : "text-soft-md",
                WEIGHTS[weight],
                disabled ? "text-soft-text-disabled" : look.text,
                fade,
              )}
            >
              {label}
            </Text>
            {TrailingIcon && (
              <View className={fade}>
                <TrailingIcon size={16} color={iconColor} />
              </View>
            )}
          </>
        );
      }}
    </Pressable>
  );
}
