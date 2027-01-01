import { Crossfade } from "@ui/base-native/crossfade";
import { type PressStatus, usePressable } from "@ui/base-native/pressable";
import { Pressable, View } from "react-native";
import { FadeLayer } from "../common/fade-layer";
import { CheckIcon, RefreshIcon } from "../common/icons";
import { cx, type IconComponent, mergeClasses, useColor } from "../common/lib";
import { motion } from "../common/motion";
import { Text } from "../common/text";
import { Spinner } from "../feedback/spinner";

/**
 * 按钮的类型，按操作有多重要、危不危险来选
 *
 * - `primary`：主要，品牌色实心。一屏里最重要的那个操作用，一般只放一个
 * - `secondary`：次要，浮起的底色加描边。和主要按钮并排，或者单独放不那么重要的操作
 * - `ghost`：文字，没有底色和描边，只有品牌色的字，最不显眼
 * - `danger`：危险，红色的描边和字。删除、退出这类操作的入口用
 * - `danger-solid`：确认危险，红色实心。只用在最后一步确认，例如对话框里的“删除”
 */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "danger-solid";

/**
 * 按钮的高度，留白、字号和图标跟着变
 *
 * - `md`：高 40，默认，按文字定宽
 * - `lg`：高 48，只用于一屏底部单独一个、撑满宽度的主操作
 * - `sm`：高 32，用在一行里面
 */
export type ButtonSize = "md" | "lg" | "sm";

/**
 * done、failed 只用于主要按钮：结果直接写在按钮上，failed 时再点就是重试。
 * done 留在页面上时，onPress 换成查看或取消，例如点“已报名”看凭证；没有可做的就不传 onPress，点了没有反应
 *
 * - `idle`：平时，能点
 * - `loading`：正在做，不能点
 * - `done`：做完了。传了 onPress 才能点，没传就点了没有反应
 * - `failed`：没做成，能点，再点就是重试
 */
export type ButtonStatus = PressStatus;

type Look = {
  /** 底色和描边。实心的也写描边，颜色和底色一样：描边从无到有时 iOS 会先闪一下黑色 */
  surface: string;
  /** 按下时换成这个底色；没有就叠一层 */
  pressed?: string;
  /** 按下时叠的那一层，默认 bg-pressed */
  pressLayer?: string;
  /** 文字颜色 */
  text: string;
  /** 图标颜色，和文字一致 */
  icon: string;
  /** 加载时转圈的颜色 */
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

const SIZES = {
  md: { box: "min-h-dense-control-md px-4", text: "text-dense-md", icon: 16 },
  lg: { box: "min-h-dense-control-lg px-5", text: "text-dense-lg", icon: 20 },
  sm: { box: "min-h-dense-control-sm px-3", text: "text-dense-sm", icon: 16 },
} as const;

export type ButtonClassNames = {
  /** 高度、左右留白，图标和文字的间隔 */
  box?: string;
  /** 圆角 */
  shape?: string;
  /** 底色和描边 */
  background?: string;
  /** 按钮上的字 */
  label?: string;
};

export type ButtonProps = {
  /** 按钮文字。加载、完成、没成功时由调用方换成对应的话，例如“正在报名”“已报名” */
  label: string;
  /** 点按时调用。禁用和加载时不会调用 */
  onPress?: () => void;
  /** 按钮的类型，决定底色、描边和文字颜色。默认 primary */
  variant?: ButtonVariant;
  /** 按钮的高度，留白、字号和图标跟着变。默认 md */
  size?: ButtonSize;
  /** 事情做到哪一步，默认 idle。done、failed 只用于主要按钮 */
  status?: ButtonStatus;
  /** 禁用：变灰，不能点。默认不禁用 */
  disabled?: boolean;
  /** 文字前面的图标，颜色和文字一致。加载时换成转圈 */
  icon?: IconComponent;
  /** 文字后面的图标，例如向右的箭头。只在平时（idle）显示 */
  trailingIcon?: IconComponent;
  /** 最外层，用来排布，例如 flex-1、self-start */
  className?: string;
  /** 改局部的样子。写了 background 的颜色，禁用、按下、完成时也是它；图标不跟着 label 变色 */
  classNames?: ButtonClassNames;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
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
  const LeadingIcon = status === "done" ? CheckIcon : status === "failed" ? RefreshIcon : icon;
  const button = usePressable({ onPress, status, disabled });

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
