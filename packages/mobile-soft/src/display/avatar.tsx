import { Children, isValidElement, type ReactNode, useState } from "react";
import { Image, type ImageSourcePropType, View } from "react-native";
import { UserIcon } from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { Text } from "../common/text";

export type AvatarSize = "sm" | "md" | "lg" | "xl";

/** 边长 32、40、56、80，字号、图标和在线圆点跟着变 */
const SIZES = {
  sm: { side: 32, box: "h-8 w-8", text: "text-soft-sm", icon: 16, dot: "h-3 w-3" },
  md: { side: 40, box: "h-10 w-10", text: "text-soft-lg", icon: 20, dot: "h-3 w-3" },
  lg: { side: 56, box: "h-14 w-14", text: "text-soft-2xl", icon: 28, dot: "h-4 w-4" },
  xl: { side: 80, box: "h-20 w-20", text: "text-soft-4xl", icon: 40, dot: "h-4 w-4" },
} as const;

/** 传了说明就当成一张图念出来；没传就是装饰，读屏跳过，连里面的字也不念 */
function describe(label: string | undefined) {
  return label === undefined
    ? ({
        accessibilityElementsHidden: true,
        importantForAccessibility: "no-hide-descendants",
      } as const)
    : ({ accessible: true, accessibilityRole: "image", accessibilityLabel: label } as const);
}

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
  /** 名字。没有图片时显示其中一个字，例如“张三”是“张”，“小林”是“林” */
  name?: string;
  image?: ImageSourcePropType;
  /** 名字和图片都没有时显示的图标，默认是人形 */
  icon?: IconComponent;
  size?: AvatarSize;
  /** 显示在线状态的圆点 */
  online?: boolean;
  /** 读屏念的话。旁边已经写了名字就不用传，头像不会被念出来 */
  accessibilityLabel?: string;
  /** 只用来排布 */
  className?: string;
};

/** 头像 Avatar：有图片显示图片，没有就显示名字里的一个字，名字也没有就显示图标 */
export function Avatar({
  name,
  image,
  icon: Icon = UserIcon,
  size = "md",
  online = false,
  accessibilityLabel,
  className,
}: AvatarProps) {
  const key = JSON.stringify(image);
  // 记住加载好的是哪一张，换了图就重新算。不用 onLoadStart：iOS 上图片能马上拿到时，它比 onLoad 还晚到
  const [loadedKey, setLoadedKey] = useState<string>();
  const loaded = loadedKey === key;
  const iconColor = useColor("text-secondary");
  const dimension = SIZES[size];
  const initial = initialOf(name);

  return (
    <View {...describe(accessibilityLabel)} className={cx(dimension.box, className)}>
      {/* 图片还没出来或加载不了时，显示字或图标 */}
      {!(image && loaded) && (
        <View
          className={cx(
            "absolute inset-0 items-center justify-center rounded-soft-full",
            initial ? "bg-soft-brand-muted" : "border border-soft-border-subtle bg-soft-bg-sunken",
          )}
        >
          {initial ? (
            <Text className={cx("font-soft-semibold text-soft-brand-text", dimension.text)}>
              {initial}
            </Text>
          ) : (
            <Icon size={dimension.icon} color={iconColor} />
          )}
        </View>
      )}
      {image && (
        <View className="absolute inset-0 overflow-hidden rounded-soft-full">
          <Image
            key={key}
            source={image}
            fadeDuration={0}
            onLoad={() => setLoadedKey(key)}
            style={{ width: dimension.side, height: dimension.side }}
          />
        </View>
      )}
      {online && (
        <View
          className={cx(
            "absolute bottom-0 right-0 rounded-soft-full border-2 border-soft-bg-surface bg-soft-success-solid",
            dimension.dot,
          )}
        />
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
  /** 读屏念的话，例如“张三、李四等 8 人”。不传就不念，连 +N 也不念 */
  accessibilityLabel?: string;
  /** 只用来排布 */
  className?: string;
};

/** 头像组 AvatarGroup：几个人的头像叠在一起，后一个压住前一个 8 */
export function AvatarGroup({
  children,
  max = 3,
  total,
  accessibilityLabel,
  className,
}: AvatarGroupProps) {
  const avatars = Children.toArray(children);
  const shown = avatars.slice(0, max);
  const rest = Math.max(total ?? 0, avatars.length) - shown.length;
  const items =
    rest > 0
      ? [
          ...shown,
          <View
            key="rest"
            className="h-10 w-10 items-center justify-center rounded-soft-full bg-soft-bg-disabled"
          >
            <Text className="text-soft-sm font-soft-semibold text-soft-text-secondary">{`+${rest}`}</Text>
          </View>,
        ]
      : shown;

  return (
    <View {...describe(accessibilityLabel)} className={cx("flex-row items-center", className)}>
      {items.map((item, index) => (
        // 每个头像外面描一圈 2 的底色，把叠在一起的头像分开；描边不占位置
        <View
          key={isValidElement(item) ? item.key : index}
          className={cx(
            "-my-0.5 -mr-0.5 rounded-soft-full border-2 border-soft-bg-surface",
            index === 0 ? "-ml-0.5" : "-ml-2.5",
          )}
        >
          {item}
        </View>
      ))}
    </View>
  );
}
