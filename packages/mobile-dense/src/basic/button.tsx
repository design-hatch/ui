import { Crossfade } from "@ui/base-native/crossfade";
import { type PressStatus, usePressable } from "@ui/base-native/pressable";
import { Pressable, View } from "react-native";
import { FadeLayer } from "../common/fade-layer";
import { CheckIcon, RefreshIcon } from "../common/icons";
import { cx, type IconComponent, mergeClasses, useColor, useHeight } from "../common/lib";
import { motion } from "../common/motion";
import { Text } from "../common/text";
import { Spinner } from "../feedback/spinner";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "danger-solid";
export type ButtonSize = "md" | "lg" | "sm";
/**
 * done、failed 只用于主要按钮：结果直接写在按钮上，failed 时再点就是重试。
 * done 留在页面上时，onPress 换成查看或取消，例如点“已报名”看凭证；没有可做的就不传 onPress，点了没有反应
 */
export type ButtonStatus = PressStatus;

type Look = {
  /** 底色和描边。实心的也写描边，颜色和底色一样：描边从无到有时 iOS 会先闪一下黑色 */
  surface: string;
  /** 按下时换成这个底色；没有就叠一层 */
  pressed?: string;
  /** 按下时叠的那一层，默认 bg-pressed */
  pressLayer?: string;
  text: string;
  /** 图标颜色，和文字一致 */
  icon: string;
  spinner: string;
};

const DISABLED = {
  text: "text-dense-text-disabled",
  icon: "text-disabled",
  spinner: "text-disabled",
};

const LOOKS: Record<
  ButtonVariant | "disabled-solid" | "disabled-outline" | "disabled-ghost" | "done" | "failed",
  Look
> = {
  primary: {
    surface: "border border-dense-brand-solid bg-dense-brand-solid",
    pressed: "border border-dense-brand-solid-pressed bg-dense-brand-solid-pressed",
    text: "text-dense-brand-on-solid",
    icon: "brand-on-solid",
    spinner: "brand-on-solid",
  },
  secondary: {
    surface: "border border-dense-border-control bg-dense-bg-raised",
    text: "text-dense-text-primary",
    icon: "text-primary",
    spinner: "text-secondary",
  },
  ghost: {
    surface: "",
    text: "text-dense-brand-text",
    icon: "brand-text",
    spinner: "border-selected",
  },
  danger: {
    surface: "border border-dense-error-text bg-dense-bg-raised",
    pressLayer: "bg-dense-error-muted",
    text: "text-dense-error-text",
    icon: "error-text",
    spinner: "error-text",
  },
  "danger-solid": {
    surface: "border border-dense-error-solid bg-dense-error-solid",
    pressed: "border border-dense-error-solid-pressed bg-dense-error-solid-pressed",
    text: "text-dense-error-on-solid",
    icon: "error-on-solid",
    spinner: "error-on-solid",
  },
  "disabled-solid": {
    surface: "border border-dense-bg-disabled bg-dense-bg-disabled",
    ...DISABLED,
  },
  "disabled-outline": {
    surface: "border border-dense-border-default bg-dense-bg-raised",
    ...DISABLED,
  },
  "disabled-ghost": { surface: "", ...DISABLED },
  done: {
    surface: "border border-dense-success-text bg-dense-success-subtle",
    text: "text-dense-success-text",
    icon: "success-text",
    spinner: "success-text",
  },
  failed: {
    surface: "border border-dense-error-text bg-dense-error-subtle",
    text: "text-dense-error-text",
    icon: "error-text",
    spinner: "error-text",
  },
};

const DISABLED_LOOKS = {
  primary: "disabled-solid",
  secondary: "disabled-outline",
  ghost: "disabled-ghost",
  danger: "disabled-outline",
  "danger-solid": "disabled-solid",
} as const satisfies Record<ButtonVariant, keyof typeof LOOKS>;

/** height 是高度变量的默认值，用来算点按区域 */
const SIZES = {
  md: { height: 40, box: "min-h-dense-control-md px-4", text: "text-dense-md", icon: 16 },
  lg: { height: 48, box: "min-h-dense-control-lg px-5", text: "text-dense-lg", icon: 20 },
  sm: { height: 32, box: "min-h-dense-control-sm px-3", text: "text-dense-sm", icon: 16 },
} as const;

export type ButtonProps = {
  /** 按钮文字。加载、完成、没成功时由调用方换成对应的话，例如“正在报名”“已报名” */
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  /** 默认 md，高 40，按文字定宽。lg 高 48，只用于一屏底部单独一个、撑满宽度的主操作；sm 高 32，用于行内 */
  size?: ButtonSize;
  status?: ButtonStatus;
  disabled?: boolean;
  icon?: IconComponent;
  trailingIcon?: IconComponent;
  /** 最外层，用来排布，例如 flex-1、self-start */
  className?: string;
  /** 改局部的样子。写了 background 的颜色，禁用、按下、完成时也是它；图标不跟着 label 变色 */
  classNames?: {
    /** 高度、左右留白，图标和文字的间隔 */
    box?: string;
    /** 圆角 */
    shape?: string;
    /** 底色和描边 */
    background?: string;
    /** 按钮上的字 */
    label?: string;
  };
  testID?: string;
};

/** 按钮 Button。相邻的两个至少隔 8，点按区域才不会重叠 */
export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  status = "idle",
  disabled = false,
  icon,
  trailingIcon: TrailingIcon,
  className,
  classNames = {},
  testID,
}: ButtonProps) {
  const look =
    LOOKS[
      disabled
        ? DISABLED_LOOKS[variant]
        : status === "done" || status === "failed"
          ? status
          : variant
    ];
  const dimension = SIZES[size];
  const iconColor = useColor(look.icon);
  const spinnerColor = useColor(look.spinner);
  const height = useHeight(`control-${size}`, dimension.height);
  const LeadingIcon = status === "done" ? CheckIcon : status === "failed" ? RefreshIcon : icon;
  const button = usePressable({ label, onPress, status, disabled, height });

  // 写在 Pressable 外面：按下时内容不变，不用跟着重新渲染
  const content = (
    <View
      className={mergeClasses(
        "flex-row items-center justify-center gap-2 py-1",
        dimension.box,
        classNames.box,
      )}
    >
      {status === "loading" && !disabled ? (
        <Spinner size={dimension.icon} color={spinnerColor} />
      ) : (
        LeadingIcon && <LeadingIcon size={dimension.icon} color={iconColor} />
      )}
      <Text
        className={mergeClasses(
          "shrink text-center font-dense-medium",
          dimension.text,
          look.text,
          classNames.label,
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
        <View>
          {/* 按下的那一层放在底色里面，由它裁圆角，也不会盖住描边 */}
          <View
            pointerEvents="none"
            collapsable={false}
            className={mergeClasses(
              "absolute inset-0 overflow-hidden rounded-dense-control transition-colors",
              // 按下和变回原样用 100，换成加载、完成、没成功用 200
              status === "idle" ? "duration-100" : "duration-200",
              pressed && look.pressed ? look.pressed : look.surface,
              classNames.shape,
              classNames.background,
            )}
          >
            {!look.pressed && (
              <FadeLayer
                visible={pressed}
                className={cx(look.pressLayer ?? "bg-dense-bg-pressed")}
              />
            )}
          </View>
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
