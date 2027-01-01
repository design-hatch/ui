import type { ReactNode } from "react";
import { Pressable, type PressableProps, View } from "react-native";
import { useDisabled, useSurface } from "../common/environment";
import { cx, type IconComponent, useColor } from "../common/lib";
import { hasBadge } from "../parts/badge-slot";

/**
 * 图标按钮的类型，按放在什么上面、有多重要来选
 *
 * - `ghost`：透明，没有底色，平时默认用它，例如顶部栏里
 * - `subtle`：浅底，品牌浅色底，想比透明的醒目一些时用
 * - `elevated`：白底，白色带影子，盖在封面图、地图上时用
 * - `primary`：主要，品牌色实心，最重要的操作用，例如发送
 * - `media`：画面上，半透明的深色底，盖在相机、全屏看图上时用
 */
export type IconButtonVariant = "ghost" | "subtle" | "elevated" | "primary" | "media";

/**
 * 图标按钮的大小
 *
 * - `lg`：按钮 48 见方，图标 24，默认
 * - `sm`：按钮 32 见方，图标 20，用在一行里面。点按区域仍补到 48
 */
export type IconButtonSize = "lg" | "sm";

/** pressed 是按下时叠在底色上面的一层；ring 是角标外面那一圈的颜色，和按钮的底色一样 */
const LOOKS: Record<
  IconButtonVariant,
  {
    /** 底色和影子 */
    box: string;
    /** 图标颜色的变量名 */
    icon: string;
    /** 按下时叠在底色上面的那一层 */
    pressed: string;
    /** 角标外面那一圈的颜色，没有底色的不写 */
    ring?: string;
  }
> = {
  ghost: { box: "", icon: "text-primary", pressed: "bg-soft-bg-pressed" },
  subtle: {
    box: "bg-soft-brand-muted",
    icon: "brand-text",
    pressed: "bg-soft-bg-pressed",
    ring: "bg-soft-brand-muted",
  },
  elevated: {
    box: "bg-soft-bg-raised shadow-soft-sm",
    icon: "text-primary",
    pressed: "bg-soft-bg-pressed",
    ring: "bg-soft-bg-raised",
  },
  primary: {
    box: "bg-soft-brand-solid",
    icon: "brand-on-solid",
    pressed: "bg-soft-brand-solid-pressed",
    ring: "bg-soft-brand-solid",
  },
  // 画面上：盖在照片和相机画面上，按下时再压暗一层
  media: {
    box: "bg-soft-bg-media-overlay",
    icon: "text-on-media",
    pressed: "bg-soft-bg-media-overlay",
  },
};

/** 透明的按钮没有自己的底色，角标外面那一圈跟着所在的底色走 */
const RINGS: Partial<Record<string, string>> = {
  page: "bg-soft-bg-page",
  surface: "bg-soft-bg-surface",
  sunken: "bg-soft-bg-sunken",
};

export type IconButtonProps = {
  /** 按钮上的图标。只在一看就懂时单独用，不然换成带文字的按钮 */
  icon: IconComponent;
  /**
   * 图标按钮的类型。不传时看放在什么上面自己选：平时 ghost，封面图、地图上 elevated，相机、全屏看图上 media
   */
  variant?: IconButtonVariant;
  /** 按钮的大小，图标跟着变。默认 lg */
  size?: IconButtonSize;
  /**
   * 角标，叠在图标的右上角，一般放 Badge。外面自动描一圈 2 的底色，把它和图标分开；
   * 盖在画面上的 media 不描
   */
  badge?: ReactNode;
  /** 点按时调用。禁用时不会调用 */
  onPress?: () => void;
  /** 禁用：变灰，不能点。所在的容器禁用时跟着禁用，不用再传。默认不禁用 */
  disabled?: boolean;
  /**
   * 点按区域往外补多少，默认补到 48：sm 四边各 8。两个 sm 之间不到 16 时要写，
   * 相邻的一侧各补间隔的一半，少补的加到外侧，不然两个的点按区域会重叠
   */
  hitSlop?: PressableProps["hitSlop"];
  /** 只用来排布，例如 self-end */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 没写 variant 时，放在这些上面的换一种样子 */
const ON_PICTURE: Partial<Record<string, IconButtonVariant>> = {
  image: "elevated",
  media: "media",
};

/** 图标按钮 IconButton：只在图标含义明确时使用。lg 是 48，sm 是 32 */
export function IconButton({
  icon: Icon,
  onPress,
  variant: wantsVariant,
  size = "lg",
  disabled: wantsDisabled,
  badge,
  hitSlop = size === "sm" ? 8 : undefined,
  className,
  testID,
}: IconButtonProps) {
  const disabled = useDisabled(wantsDisabled);
  const surface = useSurface();
  const variant = wantsVariant ?? ON_PICTURE[surface] ?? "ghost";
  const look = LOOKS[variant];
  const ring = variant === "ghost" ? RINGS[surface] : look.ring;
  // 画面上的按钮禁用时底色不变，只把图标变淡
  const faded = disabled && variant === "media";
  const greyed = disabled && !faded;
  const color = useColor(greyed ? "text-disabled" : look.icon);

  return (
    <Pressable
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
            {hasBadge(badge) && (
              // 和按钮一样大的一块，中心对着图标右上角往里一点的地方，角标在里面居中
              <View
                pointerEvents="none"
                className={cx(
                  "absolute h-12 w-12 items-center justify-center",
                  size === "lg" ? "-left-[5px] -top-5" : "-left-2 -top-[21px]",
                )}
              >
                <View className={cx("rounded-soft-full p-0.5", ring)}>{badge}</View>
              </View>
            )}
          </View>
        </View>
      )}
    </Pressable>
  );
}
