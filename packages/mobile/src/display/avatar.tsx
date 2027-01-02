import { Children, isValidElement, type ReactNode, useState } from "react";
import { Image, type ImageSourcePropType, View } from "react-native";
import { useSurface } from "../common/environment";
import { UserIcon } from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { Text } from "../common/text";
import { hasBadge, isDot } from "../parts/badge-slot";

/**
 * 头像的大小，字号和图标跟着变
 *
 * - `sm`：边长 32
 * - `md`：边长 40，默认
 * - `lg`：边长 56
 * - `xl`：边长 80
 */
export type AvatarSize = "sm" | "md" | "lg" | "xl";

/** 边长 32、40、56、80，字号和图标跟着变 */
const SIZES = {
  sm: { side: 32, box: "h-8 w-8", text: "text-ui-sm", icon: 16 },
  md: { side: 40, box: "h-10 w-10", text: "text-ui-lg", icon: 20 },
  lg: { side: 56, box: "h-14 w-14", text: "text-ui-2xl", icon: 28 },
  xl: { side: 80, box: "h-20 w-20", text: "text-ui-4xl", icon: 40 },
} as const;

/** 角标在两个角上各放在哪里，算上外面那一圈 2 */
type BadgePlace = {
  /** 右上角 */
  top: string;
  /** 右下角 */
  bottom: string;
};

/** 圆点：圆心落在头像的圆边上，斜 45° */
const DOT_PLACES: Record<AvatarSize, BadgePlace> = {
  sm: { top: "-right-px -top-px", bottom: "-bottom-px -right-px" },
  md: { top: "right-0 top-0", bottom: "bottom-0 right-0" },
  lg: { top: "right-0.5 top-0.5", bottom: "bottom-0.5 right-0.5" },
  xl: { top: "right-1.5 top-1.5", bottom: "bottom-1.5 right-1.5" },
};

/** 数字和字：在头像的字上方或下方，右边不动，往左长，不盖住字 */
const TEXT_PLACES: Record<AvatarSize, BadgePlace> = {
  sm: { top: "-right-1.5 -top-3", bottom: "-bottom-[13px] -right-1.5" },
  md: { top: "-right-1.5 -top-[9px]", bottom: "-bottom-2.5 -right-1.5" },
  lg: { top: "-right-[3px] -top-[3px]", bottom: "-bottom-1 -right-[3px]" },
  xl: { top: "right-px top-px", bottom: "bottom-px right-px" },
};

/** 角标外面那一圈的颜色，跟着头像所在的底色走 */
const RINGS: Partial<Record<string, string>> = {
  page: "bg-ui-bg-page",
  sunken: "bg-ui-bg-sunken",
};

/**
 * 没有图片时显示的一个字，一般是名字的第一个。
 * “小林”“老陈”“阿月”这类称呼取第二个字，不然满屏都是“小”，分不清是谁
 */
function initialOf(name = "") {
  const [first, second, ...rest] = Array.from(name.trim());
  const nickname = second !== undefined && rest.length === 0 && /[小老阿]/.test(first ?? "");
  return (nickname ? second : first)?.toUpperCase();
}

export type AvatarProps = {
  /** 名字。没有图片时显示其中一个字，取哪个字见上面的 initialOf */
  name?: string;
  /** 头像图片，写法和系统 Image 的 source 一样。传了就不显示名字和图标 */
  image?: ImageSourcePropType;
  /** 名字和图片都没有时显示的图标，默认是人形 */
  icon?: IconComponent;
  /** 头像的大小，字号和图标跟着变。默认 md */
  size?: AvatarSize;
  /**
   * 角标，叠在头像的角上，一般放 Badge。外面自动描一圈 2 的底色，把它和头像分开。
   * Badge 的数字是 0 时连这一圈都不画，可以一直写着；放别的东西时，没有要画的就不传
   */
  badge?: ReactNode;
  /**
   * 角标放在哪个角，默认 top
   *
   * - `top`：右上角，例如数字
   * - `bottom`：右下角，例如表示状态的圆点
   */
  badgePosition?: "top" | "bottom";
  /** 只用来排布 */
  className?: string;
};

/** 头像 Avatar：有图片显示图片，没有就显示名字里的一个字，名字也没有就显示图标 */
export function Avatar({
  name,
  image,
  icon: Icon = UserIcon,
  size = "md",
  badge,
  badgePosition = "top",
  className,
}: AvatarProps) {
  const surface = useSurface();
  const key = JSON.stringify(image);
  // 记住加载好的是哪一张，换了图就重新算。不用 onLoadStart：iOS 上图片能马上拿到时，它比 onLoad 还晚到
  const [loadedKey, setLoadedKey] = useState<string>();
  const loaded = loadedKey === key;
  const iconColor = useColor("text-secondary");
  const dimension = SIZES[size];
  const initial = initialOf(name);

  return (
    <View className={cx(dimension.box, className)}>
      {/* 图片还没出来或加载不了时，显示字或图标 */}
      {!(image && loaded) && (
        <View
          className={cx(
            "absolute inset-0 items-center justify-center rounded-ui-full",
            initial ? "bg-ui-brand-muted" : "border border-ui-border-subtle bg-ui-bg-sunken",
          )}
        >
          {initial ? (
            <Text className={cx("font-ui-semibold text-ui-brand-text", dimension.text)}>
              {initial}
            </Text>
          ) : (
            <Icon size={dimension.icon} color={iconColor} />
          )}
        </View>
      )}
      {image && (
        <View className="absolute inset-0 overflow-hidden rounded-ui-full">
          <Image
            key={key}
            source={image}
            fadeDuration={0}
            onLoad={() => setLoadedKey(key)}
            style={{ width: dimension.side, height: dimension.side }}
          />
        </View>
      )}
      {hasBadge(badge) && (
        // 比头像宽的一块，右边对齐：小头像上的“99+”比头像还宽，直接叠在头像上会被挤成两行
        <View
          pointerEvents="none"
          className={cx(
            "absolute w-16 items-end",
            (isDot(badge) ? DOT_PLACES : TEXT_PLACES)[size][badgePosition],
          )}
        >
          <View className={cx("rounded-ui-full p-0.5", RINGS[surface] ?? "bg-ui-bg-surface")}>
            {badge}
          </View>
        </View>
      )}
    </View>
  );
}

export type AvatarGroupProps = {
  /** 几个默认大小（40）的头像 */
  children: ReactNode;
  /** 最多显示几个头像，其余合成末尾的 +N */
  max?: number;
  /** 总人数。比传进来的头像多时，多出来的也算进 +N */
  total?: number;
  /** 只用来排布 */
  className?: string;
};

/** 头像组 AvatarGroup：几个人的头像叠在一起，后一个压住前一个 8 */
export function AvatarGroup({ children, max = 3, total, className }: AvatarGroupProps) {
  const avatars = Children.toArray(children);
  const shown = avatars.slice(0, max);
  const rest = Math.max(total ?? 0, avatars.length) - shown.length;
  const items =
    rest > 0
      ? [
          ...shown,
          <View
            key="rest"
            className="h-10 w-10 items-center justify-center rounded-ui-full bg-ui-bg-disabled"
          >
            <Text className="text-ui-sm font-ui-semibold text-ui-text-secondary">{`+${rest}`}</Text>
          </View>,
        ]
      : shown;

  return (
    <View className={cx("flex-row items-center", className)}>
      {items.map((item, index) => (
        // 每个头像外面描一圈 2 的底色，把叠在一起的头像分开；描边不占位置
        <View
          key={isValidElement(item) ? item.key : index}
          className={cx(
            "-my-0.5 -mr-0.5 rounded-ui-full border-2 border-ui-bg-surface",
            index === 0 ? "-ml-0.5" : "-ml-2.5",
          )}
        >
          {item}
        </View>
      ))}
    </View>
  );
}
