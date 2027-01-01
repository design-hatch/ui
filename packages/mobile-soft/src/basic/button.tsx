import { Crossfade } from "@ui/base-native/crossfade";
import { type PressStatus, usePressable } from "@ui/base-native/pressable";
import { Pressable, View } from "react-native";
import { CheckIcon, RefreshIcon } from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { useTightActions } from "../parts/action-row";
import { backgroundOf, splitSpacing, withClasses } from "../parts/classes";
import { motion } from "../common/motion";
import { PressLayer } from "../common/press-layer";
import { Spinner } from "../feedback/spinner";
import { Text } from "../common/text";
import { useDisabled } from "../common/environment";

export type ButtonVariant =
  "primary" | "secondary" | "elevated" | "ghost" | "danger" | "danger-solid";
export type ButtonSize = "lg" | "xl" | "sm";
/**
 * done、failed 只用于主要按钮：结果直接写在按钮上，failed 时再点就是重试。
 * done 留在页面上时，onPress 换成查看或取消，例如点“已提交”看结果；没有可做的就不传 onPress，点了没有反应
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

const SIZES = {
  lg: { box: "min-h-soft-control-lg", content: "px-5", text: "text-soft-lg", icon: 20 },
  xl: { box: "min-h-soft-control-xl", content: "px-6", text: "text-soft-lg", icon: 20 },
  sm: { box: "min-h-soft-control-sm", content: "px-3", text: "text-soft-sm", icon: 16 },
} as const;

export type ButtonClassNames = {
  /** 看得见的那一块：最小高、左右上下的留白、图标和文字的间隔 */
  box?: string;
  /** 圆角 */
  shape?: string;
  /** 底色、影子、固定的描边。写了底色会盖住禁用、按下这些状态的颜色 */
  background?: string;
  /** 按钮上的字。写了颜色会盖住禁用这些状态的颜色 */
  label?: string;
};

export type ButtonProps = {
  /** 按钮文字。加载、完成、没成功时由调用方换成对应的话，例如“正在提交”“已提交” */
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  status?: ButtonStatus;
  disabled?: boolean;
  icon?: IconComponent;
  trailingIcon?: IconComponent;
  /**
   * 左右留白收到 12。宽度由外面定死、又很窄时用：加载时转圈和四个字才放得下。
   * 放在对话框并排的 actions 里会自己收，不用传
   */
  tight?: boolean;
  /** 最外层，用来排布，例如 flex-1、self-start */
  className?: string;
  classNames?: ButtonClassNames;
  testID?: string;
};

/** 按钮 Button */
export function Button({
  label,
  onPress,
  variant = "primary",
  size = "lg",
  status = "idle",
  disabled: wantsDisabled,
  icon,
  trailingIcon: TrailingIcon,
  tight: wantsTight,
  className,
  classNames,
  testID,
}: ButtonProps) {
  const disabled = useDisabled(wantsDisabled);
  const packed = useTightActions();
  const tight = wantsTight ?? packed;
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
  const button = usePressable({ onPress, status, disabled });
  // box 里的留白和间隔要写在放内容的那一层，其余写在外面撑高度的那一层
  const [spacing, box] = splitSpacing(classNames?.box);
  const background = classNames?.background;
  // 没有底色的按钮，项目给了底色也要看得见
  const filled = look.box !== "" || backgroundOf(background) !== "";

  // 写在 Pressable 外面：按下时内容不变，不用跟着重新渲染
  const content = (
    <View
      className={withClasses(
        cx("flex-row items-center justify-center gap-2", tight ? "px-3" : dimension.content),
        spacing,
      )}
    >
      {status === "loading" && !disabled ? (
        <Spinner size={dimension.icon} color={spinnerColor} onSolid={look.onSolid} />
      ) : (
        LeadingIcon && <LeadingIcon size={dimension.icon} color={iconColor} />
      )}
      <Text
        className={withClasses(
          cx("shrink py-1 text-center font-soft-semibold", dimension.text, look.text),
          classNames?.label,
        )}
      >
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
        <View className={withClasses(cx("justify-center", dimension.box), box)}>
          {/* 底色单独一层，颜色和不透明度一起过渡，原因见 fade-layer.tsx */}
          <View
            pointerEvents="none"
            className={withClasses(
              cx(
                "absolute inset-0 rounded-soft-full transition-[background-color,opacity]",
                // 按下和变回原样用 100，换成加载、完成、没成功用 200
                status === "idle" ? "duration-100" : "duration-200",
                // 没有底色的也要写一个颜色，只是看不见
                filled ? "opacity-100" : "bg-soft-brand-muted opacity-0",
                pressed && look.pressed ? look.pressed : look.box,
                key !== "elevated" && "shadow-none",
              ),
              cx(classNames?.shape, background),
            )}
          />
          {!look.pressed && (
            <PressLayer pressed={pressed} className={cx("rounded-soft-full", classNames?.shape)} />
          )}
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
