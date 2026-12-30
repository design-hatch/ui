import { Crossfade } from "@ui/base-native/crossfade";
import { type PressStatus, usePressable } from "@ui/base-native/pressable";
import { Pressable, View } from "react-native";
import { CheckIcon, RefreshIcon } from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { motion } from "../common/motion";
import { PressLayer } from "../common/press-layer";
import { Spinner } from "../feedback/spinner";
import { Text } from "../common/text";

export type ButtonVariant =
  "primary" | "secondary" | "elevated" | "ghost" | "danger" | "danger-solid";
export type ButtonSize = "lg" | "xl" | "sm";
/**
 * done、failed 只用于主要按钮：结果直接写在按钮上，failed 时再点就是重试。
 * done 留在页面上时，onPress 换成查看或取消，例如点“已报名”看凭证；没有可做的就不传 onPress，点了没有反应
 */
export type ButtonStatus = PressStatus;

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
    box: "bg-soft-brand-solid",
    pressed: "bg-soft-brand-solid-pressed",
    text: "text-soft-brand-on-solid",
    icon: "brand-on-solid",
    spinner: "brand-on-solid",
    onSolid: true,
  },
  secondary: {
    box: "bg-soft-brand-muted",
    text: "text-soft-brand-text",
    icon: "brand-text",
    spinner: "border-selected",
  },
  elevated: {
    box: "bg-soft-bg-raised shadow-soft-sm",
    text: "text-soft-text-primary",
    icon: "text-primary",
    spinner: "text-secondary",
  },
  ghost: { box: "", text: "text-soft-brand-text", icon: "brand-text", spinner: "border-selected" },
  danger: {
    box: "bg-soft-error-muted",
    text: "text-soft-error-text",
    icon: "error-text",
    spinner: "error-text",
  },
  "danger-solid": {
    box: "bg-soft-error-solid",
    pressed: "bg-soft-error-solid-pressed",
    text: "text-soft-error-on-solid",
    icon: "error-on-solid",
    spinner: "error-on-solid",
    onSolid: true,
  },
  disabled: {
    box: "bg-soft-bg-disabled",
    text: "text-soft-text-disabled",
    icon: "text-disabled",
    spinner: "text-disabled",
  },
  "disabled-ghost": {
    box: "",
    text: "text-soft-text-disabled",
    icon: "text-disabled",
    spinner: "text-disabled",
  },
  done: {
    box: "bg-soft-success-muted",
    text: "text-soft-success-text",
    icon: "success-text",
    spinner: "success-text",
  },
  failed: {
    box: "bg-soft-error-muted",
    text: "text-soft-error-text",
    icon: "error-text",
    spinner: "error-text",
  },
};

/** height 和 box 里写的最小高度一致，用来算点按区域 */
const SIZES = {
  lg: { height: 48, box: "min-h-12", content: "px-5", text: "text-soft-lg", icon: 20 },
  xl: { height: 56, box: "min-h-14", content: "px-6", text: "text-soft-lg", icon: 20 },
  sm: { height: 32, box: "min-h-8", content: "px-3", text: "text-soft-sm", icon: 16 },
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
  /** 左右留白收到 12。宽度由外面定死、又很窄时用，例如对话框里两个并排：加载时转圈和四个字才放得下 */
  tight?: boolean;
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
  tight = false,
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
  const button = usePressable({ label, onPress, status, disabled, height: dimension.height });

  // 写在 Pressable 外面：按下时内容不变，不用跟着重新渲染
  const content = (
    <View
      className={cx(
        "flex-row items-center justify-center gap-2",
        tight ? "px-3" : dimension.content,
      )}
    >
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
  );

  return (
    <Pressable {...button.props} testID={testID} className={className}>
      {({ pressed }) => (
        <View className={cx("justify-center", dimension.box)}>
          {/* 底色单独一层，颜色和不透明度一起过渡，原因见 fade-layer.tsx */}
          <View
            pointerEvents="none"
            className={cx(
              "absolute inset-0 rounded-soft-full transition-[background-color,opacity]",
              // 按下和变回原样用 100，换成加载、完成、没成功用 200
              status === "idle" ? "duration-100" : "duration-200",
              // 没有底色的也要写一个颜色，只是看不见
              look.box ? "opacity-100" : "bg-soft-brand-muted opacity-0",
              pressed && look.pressed ? look.pressed : look.box,
              key !== "elevated" && "shadow-none",
            )}
          />
          {!look.pressed && <PressLayer pressed={pressed} className="rounded-soft-full" />}
          {/* 换成短字时，淡出的旧文字比按钮宽，裁掉超出的部分 */}
          <View className="overflow-hidden">
            <Crossfade id={status} motion={motion}>
              {content}
            </Crossfade>
          </View>
        </View>
      )}
    </Pressable>
  );
}
