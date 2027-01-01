import { Crossfade } from "@ui/base-native/crossfade";
import { usePressable } from "@ui/base-native/pressable";
import { Pressable, View } from "react-native";
import { cx, type IconComponent, mergeClasses, useColor } from "../common/lib";
import { useTightActions } from "../parts/action-row";
import { backgroundOf } from "../parts/classes";
import { motion } from "../common/motion";
import { PressLayer } from "../common/press-layer";
import { Spinner } from "../feedback/spinner";
import { Text } from "../common/text";
import { useDisabled } from "../common/environment";

/**
 * 按钮的类型，按操作有多重要、危不危险来选
 *
 * - `primary`：主要，品牌色实心。一屏里最重要的那个操作用，一般只放一个
 * - `secondary`：次要，品牌浅色底。和主要按钮并排，或者单独放不那么重要的操作
 * - `elevated`：白底，白色带影子。放在页面色上、不想用品牌色时用
 * - `ghost`：文字，没有底色，只有品牌色的字，最不显眼，例如“以后再说”
 * - `danger`：危险，浅红底红字。删除、退出这类操作的入口用
 * - `danger-solid`：确认危险，红色实心。只用在最后一步确认，例如对话框里的“删除”
 */
export type ButtonVariant =
  "primary" | "secondary" | "elevated" | "ghost" | "danger" | "danger-solid";

/**
 * 按钮的高度，留白、字号和图标跟着变
 *
 * - `lg`：高 48，左右留白 20，默认
 * - `xl`：高 56，左右留白 24，想更醒目时用，例如引导页底部的主要按钮
 * - `sm`：高 32，左右留白 12，字和图标小一号，用在一行里面
 */
export type ButtonSize = "lg" | "xl" | "sm";

type Look = {
  /** 底色和影子。没有底色的也写一个颜色，只是看不见：从没有底色换过来时 iOS 会闪一下灰色 */
  surface: string;
  /** 文字颜色 */
  text: string;
  /** 图标颜色，和文字一致 */
  icon: string;
  /** 加载时转圈的颜色 */
  spinner: string;
  /** 底色是实色，转圈的轨道要深一些 */
  onSolid?: boolean;
  /** 按下时换底色；没有就叠一层 bg-pressed */
  pressed?: string;
};

const LOOKS: Record<ButtonVariant | "disabled" | "disabled-ghost", Look> = {
  "primary": {
    surface: "bg-soft-brand-solid",
    pressed: "bg-soft-brand-solid-pressed",
    text: "text-soft-brand-on-solid",
    icon: "brand-on-solid",
    spinner: "brand-on-solid",
    onSolid: true,
  },
  "secondary": {
    surface: "bg-soft-brand-muted",
    text: "text-soft-brand-text",
    icon: "brand-text",
    spinner: "border-selected",
  },
  "elevated": {
    surface: "bg-soft-bg-raised shadow-soft-sm",
    text: "text-soft-text-primary",
    icon: "text-primary",
    spinner: "text-secondary",
  },
  "ghost": {
    surface: "bg-soft-brand-muted opacity-0",
    text: "text-soft-brand-text",
    icon: "brand-text",
    spinner: "border-selected",
  },
  "danger": {
    surface: "bg-soft-error-muted",
    text: "text-soft-error-text",
    icon: "error-text",
    spinner: "error-text",
  },
  "danger-solid": {
    surface: "bg-soft-error-solid",
    pressed: "bg-soft-error-solid-pressed",
    text: "text-soft-error-on-solid",
    icon: "error-on-solid",
    spinner: "error-on-solid",
    onSolid: true,
  },
  "disabled": {
    surface: "bg-soft-bg-disabled",
    text: "text-soft-text-disabled",
    icon: "text-disabled",
    spinner: "text-disabled",
  },
  "disabled-ghost": {
    surface: "bg-soft-brand-muted opacity-0",
    text: "text-soft-text-disabled",
    icon: "text-disabled",
    spinner: "text-disabled",
  },
};

/** 禁用时换成哪一种样子 */
const DISABLED_LOOKS = {
  "primary": "disabled",
  "secondary": "disabled",
  "elevated": "disabled",
  "ghost": "disabled-ghost",
  "danger": "disabled",
  "danger-solid": "disabled",
} as const satisfies Record<ButtonVariant, keyof typeof LOOKS>;

const SIZES = {
  lg: { box: "min-h-soft-control-lg px-5", text: "text-soft-lg", icon: 20 },
  xl: { box: "min-h-soft-control-xl px-6", text: "text-soft-lg", icon: 20 },
  sm: { box: "min-h-soft-control-sm px-3", text: "text-soft-sm", icon: 16 },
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
  /** 按钮文字。加载时由调用方换成对应的话，例如“正在提交” */
  label: string;
  /** 点按时调用。禁用和加载时不会调用 */
  onPress?: () => void;
  /** 按钮的类型，决定底色和文字颜色。默认 primary */
  variant?: ButtonVariant;
  /** 按钮的高度，留白、字号和图标跟着变。默认 lg */
  size?: ButtonSize;
  /** 正在做：文字前面换成转圈，不能点。做完、没成功不归按钮管，由使用方换 variant、icon 和 label。默认不是 */
  loading?: boolean;
  /** 禁用：变灰，不能点。所在的容器禁用时跟着禁用，不用再传。默认不禁用 */
  disabled?: boolean;
  /** 文字前面的图标，颜色和文字一致。加载时换成转圈 */
  icon?: IconComponent;
  /** 文字后面的图标，例如向右的箭头。加载时不显示 */
  trailingIcon?: IconComponent;
  /**
   * 左右留白收到 12。宽度由外面定死、又很窄时用：加载时转圈和四个字才放得下。
   * 放在对话框并排的 actions 里会自己收，不用传
   */
  tight?: boolean;
  /** 最外层，用来排布，例如 flex-1、self-start */
  className?: string;
  /** 按部位加类名，改局部的样子 */
  classNames?: ButtonClassNames;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 按钮 Button */
export function Button({
  label,
  onPress,
  variant = "primary",
  size = "lg",
  loading = false,
  disabled: wantsDisabled,
  icon,
  trailingIcon,
  tight: wantsTight,
  className,
  classNames,
  testID,
}: ButtonProps) {
  const disabled = useDisabled(wantsDisabled);
  const packed = useTightActions();
  const look = LOOKS[disabled ? DISABLED_LOOKS[variant] : variant];
  const button = usePressable({ onPress, loading, disabled });

  // 在下面 ({ pressed }) => ... 的外面生成：按下、松开会重新调用那个函数，写在里面内容会跟着重新渲染
  const content = (
    <ButtonContent
      look={look}
      size={size}
      tight={wantsTight ?? packed}
      busy={loading && !disabled}
      label={label}
      icon={icon}
      trailingIcon={loading ? undefined : trailingIcon}
      classNames={classNames}
    />
  );

  return (
    <Pressable {...button.props} testID={testID} className={className}>
      {({ pressed }) => (
        <View>
          <ButtonSurface look={look} pressed={pressed} loading={loading} classNames={classNames} />
          {/* 开始、结束加载和换类型时，旧的内容淡出、新的淡入；只换文字不过渡，倒计时才不会一直闪。
              换成短字时，淡出的旧文字比按钮宽，裁掉超出的部分 */}
          <View className="overflow-hidden">
            <Crossfade id={loading ? "loading" : variant} motion={motion}>
              {content}
            </Crossfade>
          </View>
        </View>
      )}
    </Pressable>
  );
}

type ButtonSurfaceProps = {
  /** 现在是哪一种样子 */
  look: Look;
  /** 是不是正被按着 */
  pressed: boolean;
  /** 正在做，底色换得慢一些 */
  loading: boolean;
  /** 外面传来的类名，这里用 shape 和 background */
  classNames?: ButtonClassNames;
};

/** 底色和按下的样子。底色单独一层，颜色和不透明度一起过渡，原因见 fade-layer.tsx */
function ButtonSurface({ look, pressed, loading, classNames }: ButtonSurfaceProps) {
  const { shape, background } = classNames ?? {};
  return (
    <>
      <View
        pointerEvents="none"
        className={mergeClasses(
          "absolute inset-0 rounded-soft-full opacity-100 shadow-none transition-[background-color,opacity]",
          // 按下和变回原样用 100，换成加载用 200
          loading ? "duration-200" : "duration-100",
          (pressed && look.pressed) || look.surface,
          // 没有底色的按钮，项目给了底色也要看得见
          backgroundOf(background) && "opacity-100",
          shape,
          background,
        )}
      />
      {!look.pressed && <PressLayer pressed={pressed} className={cx("rounded-soft-full", shape)} />}
    </>
  );
}

type ButtonContentProps = {
  /** 现在是哪一种样子 */
  look: Look;
  /** 按钮的高度 */
  size: ButtonSize;
  /** 左右留白收到 12 */
  tight: boolean;
  /** 文字前面换成转圈 */
  busy: boolean;
  /** 按钮文字 */
  label: string;
  /** 文字前面的图标 */
  icon?: IconComponent;
  /** 文字后面的图标 */
  trailingIcon?: IconComponent;
  /** 外面传来的类名，这里用 box 和 label */
  classNames?: ButtonClassNames;
};

/** 图标或转圈，加上文字。高度和留白也在这一层 */
function ButtonContent({
  look,
  size,
  tight,
  busy,
  label,
  icon: LeadingIcon,
  trailingIcon: TrailingIcon,
  classNames,
}: ButtonContentProps) {
  const dimension = SIZES[size];
  const iconColor = useColor(look.icon);
  const spinnerColor = useColor(look.spinner);
  return (
    <View
      className={mergeClasses(
        "flex-row items-center justify-center gap-2",
        dimension.box,
        tight && "px-3",
        classNames?.box,
      )}
    >
      {busy ? (
        <Spinner size={dimension.icon} color={spinnerColor} onSolid={look.onSolid} />
      ) : (
        LeadingIcon && <LeadingIcon size={dimension.icon} color={iconColor} />
      )}
      <Text
        className={mergeClasses(
          "shrink py-1 text-center font-soft-semibold",
          dimension.text,
          look.text,
          classNames?.label,
        )}
      >
        {label}
      </Text>
      {TrailingIcon && <TrailingIcon size={dimension.icon} color={iconColor} />}
    </View>
  );
}
