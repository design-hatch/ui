import { Pressable, type PressableProps, View } from "react-native";
import { useSurface } from "../common/environment";
import { cx, type IconComponent, useColor } from "../common/lib";

export type IconButtonVariant = "ghost" | "subtle" | "elevated" | "primary" | "media";
export type IconButtonSize = "lg" | "sm";

/** pressed 是按下时叠在底色上面的一层 */
const LOOKS: Record<IconButtonVariant, { box: string; icon: string; pressed: string }> = {
  ghost: { box: "", icon: "text-primary", pressed: "bg-soft-bg-pressed" },
  subtle: { box: "bg-soft-brand-muted", icon: "brand-text", pressed: "bg-soft-bg-pressed" },
  elevated: {
    box: "bg-soft-bg-raised shadow-soft-sm",
    icon: "text-primary",
    pressed: "bg-soft-bg-pressed",
  },
  primary: {
    box: "bg-soft-brand-solid",
    icon: "brand-on-solid",
    pressed: "bg-soft-brand-solid-pressed",
  },
  // 画面上：盖在照片和相机画面上，按下时再压暗一层
  media: {
    box: "bg-soft-bg-media-overlay",
    icon: "text-on-media",
    pressed: "bg-soft-bg-media-overlay",
  },
};

export type IconButtonProps = {
  icon: IconComponent;
  /** 无障碍名称，说清这个按钮做什么。带红点时把红点的意思也写进去，例如“通知，有新消息” */
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  /**
   * 点按区域往外补多少，默认补到 48：sm 四边各 8。两个 sm 之间不到 16 时要写，
   * 相邻的一侧各补间隔的一半，少补的加到外侧，不然两个的点按区域会重叠
   */
  hitSlop?: PressableProps["hitSlop"];
  /** 只用来排布，例如 self-end */
  className?: string;
  testID?: string;
} & (
  | {
      /**
       * 不传时看放在什么上面：平时是透明的 ghost；盖在封面图、地图上换成垫白底的 elevated，
       * 盖在相机、全屏看图上换成垫深色的 media，不然看不清
       */
      variant?: "ghost";
      size?: "lg";
      /** 红点：有新消息时用，不写数量。只有 48 的透明按钮可以带，垫了底的不显示 */
      dot?: boolean;
    }
  | { variant?: IconButtonVariant; size?: IconButtonSize; dot?: false }
);

/** 没写 variant 时，放在这些上面的换一种样子 */
const ON_PICTURE: Partial<Record<string, IconButtonVariant>> = {
  image: "elevated",
  media: "media",
};

/** 图标按钮 IconButton：只在图标含义明确时使用。lg 是 48，sm 是 32 */
export function IconButton({
  icon: Icon,
  label,
  onPress,
  variant: wantsVariant,
  size = "lg",
  disabled = false,
  dot: wantsDot = false,
  hitSlop = size === "sm" ? 8 : undefined,
  className,
  testID,
}: IconButtonProps) {
  const surface = useSurface();
  const variant = wantsVariant ?? ON_PICTURE[surface] ?? "ghost";
  const dot = wantsDot && variant === "ghost";
  const look = LOOKS[variant];
  // 画面上的按钮禁用时底色不变，只把图标变淡
  const faded = disabled && variant === "media";
  const greyed = disabled && !faded;
  const color = useColor(greyed ? "text-disabled" : look.icon);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={hitSlop}
      onPress={onPress}
      testID={testID}
      className={cx(size === "lg" ? "h-12 w-12" : "h-8 w-8", className)}
    >
      {({ pressed }) => (
        <View
          // 没有底色的 View 在 Android 上会被省掉，后来变成有底色的样式时圆角会丢
          collapsable={false}
          className={cx(
            "flex-1 items-center justify-center rounded-soft-full",
            greyed ? variant !== "ghost" && "bg-soft-bg-disabled" : look.box,
            (greyed || variant !== "elevated") && "shadow-none",
          )}
        >
          <View
            pointerEvents="none"
            className={cx(
              "absolute inset-0 rounded-soft-full transition-opacity duration-100",
              look.pressed,
              pressed ? "opacity-100" : "opacity-0",
            )}
          />
          <View className={cx(faded && "opacity-40")}>
            <Icon size={size === "lg" ? 24 : 20} color={color} />
            {dot && (
              <View className="absolute -top-[3px] left-3 h-3.5 w-3.5 rounded-soft-full border-2 border-soft-bg-page bg-soft-error-solid" />
            )}
          </View>
        </View>
      )}
    </Pressable>
  );
}
