import { Pressable, View } from "react-native";
import { CheckIcon, RefreshIcon } from "@/components/ui/icons";
import { cx, type IconComponent, spokenState, useColor } from "@/components/ui/lib";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";

export type ButtonVariant =
  "primary" | "secondary" | "elevated" | "ghost" | "danger" | "danger-solid";
export type ButtonSize = "lg" | "xl" | "sm";
/** done、failed 只用于主要按钮：结果直接写在按钮上，failed 时再点就是重试 */
export type ButtonStatus = "idle" | "loading" | "done" | "failed";

type Look = {
  box: string;
  text: string;
  /** 图标颜色，和文字一致 */
  icon: string;
  spinner: string;
  onSolid?: boolean;
  /** 按下时换底色；没有就叠一层 bg-pressed */
  pressed?: string;
};

const LOOKS: Record<ButtonVariant | "disabled" | "disabled-ghost" | "done" | "failed", Look> = {
  primary: {
    box: "bg-ui-brand-solid",
    pressed: "bg-ui-brand-solid-pressed",
    text: "text-ui-brand-on-solid",
    icon: "brand-on-solid",
    spinner: "brand-on-solid",
    onSolid: true,
  },
  secondary: {
    box: "bg-ui-brand-muted",
    text: "text-ui-brand-text",
    icon: "brand-text",
    spinner: "border-selected",
  },
  elevated: {
    box: "bg-ui-bg-raised shadow-ui-sm",
    text: "text-ui-text-primary",
    icon: "text-primary",
    spinner: "text-secondary",
  },
  ghost: { box: "", text: "text-ui-brand-text", icon: "brand-text", spinner: "border-selected" },
  danger: {
    box: "bg-ui-error-muted",
    text: "text-ui-error-text",
    icon: "error-text",
    spinner: "error-text",
  },
  "danger-solid": {
    box: "bg-ui-error-solid",
    pressed: "bg-ui-error-solid-pressed",
    text: "text-ui-error-on-solid",
    icon: "error-on-solid",
    spinner: "error-on-solid",
    onSolid: true,
  },
  disabled: {
    box: "bg-ui-bg-disabled",
    text: "text-ui-text-disabled",
    icon: "text-disabled",
    spinner: "text-disabled",
  },
  "disabled-ghost": {
    box: "",
    text: "text-ui-text-disabled",
    icon: "text-disabled",
    spinner: "text-disabled",
  },
  done: {
    box: "bg-ui-success-muted",
    text: "text-ui-success-text",
    icon: "success-text",
    spinner: "success-text",
  },
  failed: {
    box: "bg-ui-error-muted",
    text: "text-ui-error-text",
    icon: "error-text",
    spinner: "error-text",
  },
};

const SIZES = {
  lg: { box: "min-h-12 px-5", text: "text-ui-lg", icon: 20 },
  xl: { box: "min-h-14 px-6", text: "text-ui-lg", icon: 20 },
  sm: { box: "min-h-8 px-3", text: "text-ui-sm", icon: 16 },
} as const;

export type ButtonProps = {
  /** 按钮文字。加载、完成、没成功时由调用方换成对应的话，例如“正在报名”“已报名” */
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  status?: ButtonStatus;
  disabled?: boolean;
  icon?: IconComponent;
  trailingIcon?: IconComponent;
  /** 只用来排布，例如 flex-1、self-start */
  className?: string;
  testID?: string;
};

/** 按钮 Button */
export function Button({
  label,
  onPress,
  variant = "primary",
  size = "lg",
  status = "idle",
  disabled = false,
  icon,
  trailingIcon: TrailingIcon,
  className,
  testID,
}: ButtonProps) {
  const key = disabled
    ? variant === "ghost"
      ? "disabled-ghost"
      : "disabled"
    : status === "done" || status === "failed"
      ? status
      : variant;
  const look = LOOKS[key];
  const dimension = SIZES[size];
  const iconColor = useColor(look.icon);
  const spinnerColor = useColor(look.spinner);
  const LeadingIcon = status === "done" ? CheckIcon : status === "failed" ? RefreshIcon : icon;
  const inactive = disabled || status === "loading" || status === "done";

  return (
    <Pressable
      accessibilityRole="button"
      {...spokenState({ disabled: inactive, busy: status === "loading" })}
      disabled={inactive}
      // 32 高的按钮，点按区域扩大到 48
      hitSlop={size === "sm" ? 8 : undefined}
      onPress={onPress}
      testID={testID}
      className={className}
    >
      {({ pressed }) => (
        <View
          // 没有底色的 View 在 Android 上会被省掉，后来变成有底色的样式时圆角会丢
          collapsable={false}
          className={cx(
            "flex-row items-center justify-center gap-2 rounded-ui-full",
            dimension.box,
            pressed && look.pressed ? look.pressed : look.box,
            key !== "elevated" && "shadow-none",
          )}
        >
          {pressed && !look.pressed && (
            <View className="absolute inset-0 rounded-ui-full bg-ui-bg-pressed" />
          )}
          {status === "loading" && !disabled ? (
            <Spinner size={dimension.icon} color={spinnerColor} onSolid={look.onSolid} />
          ) : (
            LeadingIcon && <LeadingIcon size={dimension.icon} color={iconColor} />
          )}
          <Text className={cx("shrink py-1 text-center font-semibold", dimension.text, look.text)}>
            {label}
          </Text>
          {TrailingIcon && status === "idle" && (
            <TrailingIcon size={dimension.icon} color={iconColor} />
          )}
        </View>
      )}
    </Pressable>
  );
}
