import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { Image, type ImageSourcePropType, Pressable, View } from "react-native";
import { CheckIcon, ChevronRightIcon, ImageIcon } from "@/components/ui/icons";
import { cx, type IconComponent, useColor, useTextSize } from "@/components/ui/lib";
import { Text } from "@/components/ui/text";

/** 分割线从文字开始：前面没有东西用 inset，图标用 inset-icon，头像和小图用 inset-avatar */
export type DividerInset = "full" | "inset" | "inset-icon" | "inset-avatar" | "inset-image";

const INSETS: Record<DividerInset, string> = {
  full: "",
  inset: "ml-4",
  "inset-icon": "ml-[50px]",
  "inset-avatar": "ml-[68px]",
  "inset-image": "ml-[100px]",
};

/** 分割线 Divider */
export function Divider({ inset = "full" }: { inset?: DividerInset }) {
  return <View className={cx("h-px bg-ui-border-default", INSETS[inset])} />;
}

/** 列表分组 ListGroup：固定的几条合成一张白卡片，条目之间自动插分割线。会继续加载的列表不要用它 */
export function ListGroup({
  title,
  footer,
  divider = "inset",
  className,
  children,
}: {
  title?: string;
  footer?: string;
  divider?: DividerInset;
  className?: string;
  children: ReactNode;
}) {
  const items = Children.toArray(children);
  return (
    <View className={cx("gap-2", className)}>
      {title && (
        <Text accessibilityRole="header" className="text-ui-sm text-ui-text-secondary">
          {title}
        </Text>
      )}
      {/* 影子和裁切不能放在同一层，否则 iOS 上影子会被裁掉 */}
      <View className="rounded-ui-2xl bg-ui-bg-surface shadow-ui-sm">
        <View className="overflow-hidden rounded-ui-2xl">
          {items.map((item, index) => (
            <Fragment key={isValidElement(item) ? item.key : index}>
              {index > 0 && <Divider inset={divider} />}
              {item}
            </Fragment>
          ))}
        </View>
      </View>
      {footer && <Text className="text-ui-xs text-ui-text-secondary">{footer}</Text>}
    </View>
  );
}

type Leading =
  | { icon?: IconComponent; avatar?: undefined; image?: undefined }
  /** 头像里的一个字 */
  | { avatar: string; icon?: undefined; image?: undefined }
  /** 图片；传 null 显示占位 */
  | { image: ImageSourcePropType | null; icon?: undefined; avatar?: undefined };

export type ListItemProps = Leading & {
  title: string;
  description?: string;
  /** 右侧的文字，例如当前的选择 */
  value?: string;
  /** 未读：数字显示条数，true 只显示圆点 */
  unread?: number | boolean;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  /** 替换右侧的箭头，例如放开关；传 null 不显示 */
  trailing?: ReactNode;
  testID?: string;
};

/** 列表项 ListItem：自己没有底色，要放进 ListGroup 这类外框里 */
export function ListItem({
  icon: LeadingIcon,
  avatar,
  image,
  title,
  description,
  value,
  unread,
  selected = false,
  disabled = false,
  onPress,
  trailing,
  testID,
}: ListItemProps) {
  const { huge, enlarged } = useTextSize();
  const iconColor = useColor(
    disabled ? "text-disabled" : selected ? "brand-text" : "text-secondary",
  );
  const chevronColor = useColor(disabled ? "text-disabled" : "text-tertiary");
  const checkColor = useColor("brand-text");
  const lines = enlarged ? undefined : 1;
  const hasUnread = unread === true || (typeof unread === "number" && unread > 0);
  const secondary = disabled ? "text-ui-text-disabled" : "text-ui-text-secondary";

  const valueText = value !== undefined && !selected && (
    <Text
      numberOfLines={lines}
      className={cx("text-ui-md", !huge && "max-w-[50%] shrink", secondary)}
    >
      {value}
    </Text>
  );

  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityState={{ disabled, selected }}
      disabled={disabled || !onPress}
      onPress={onPress}
      testID={testID}
    >
      {({ pressed }) => (
        <View
          className={cx(
            "flex-row items-center gap-3 px-4 py-2",
            description === undefined ? "min-h-14" : "min-h-20",
            pressed && "bg-ui-bg-pressed",
          )}
        >
          {LeadingIcon && <LeadingIcon size={22} color={iconColor} />}
          {avatar !== undefined && (
            <View
              className={cx(
                "h-10 w-10 items-center justify-center rounded-ui-full",
                disabled ? "bg-ui-bg-disabled" : "bg-ui-brand-muted",
              )}
            >
              <Text
                allowFontScaling={false}
                className={cx(
                  "text-ui-md font-semibold",
                  disabled ? "text-ui-text-disabled" : "text-ui-brand-text",
                )}
              >
                {avatar}
              </Text>
            </View>
          )}
          {image !== undefined && (
            <View
              className={cx(
                "h-10 w-10 items-center justify-center overflow-hidden rounded-ui-lg bg-ui-bg-sunken",
                disabled && "opacity-40",
              )}
            >
              {image ? (
                <Image source={image} style={{ width: 40, height: 40 }} />
              ) : (
                <ImageIcon size={20} color={chevronColor} />
              )}
            </View>
          )}
          <View className="flex-1 gap-0.5">
            <Text
              numberOfLines={lines}
              className={cx(
                "text-ui-lg",
                hasUnread && "font-semibold",
                disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
              )}
            >
              {title}
            </Text>
            {description !== undefined && (
              <Text numberOfLines={lines} className={cx("text-ui-sm", secondary)}>
                {description}
              </Text>
            )}
            {huge && valueText}
          </View>
          {!huge && valueText}
          {hasUnread &&
            (unread === true ? (
              <View
                accessibilityLabel="未读"
                className="h-2 w-2 rounded-ui-full bg-ui-error-solid"
              />
            ) : (
              <View className="min-h-[18px] min-w-[18px] items-center justify-center rounded-ui-full bg-ui-error-solid px-1.5">
                <Text
                  accessibilityLabel={`${unread} 条未读`}
                  // 徽标只放大到系统常用字号的最大一档
                  maxFontSizeMultiplier={1.35}
                  className="text-ui-2xs font-semibold text-ui-error-on-solid"
                >
                  {Number(unread) > 99 ? "99+" : unread}
                </Text>
              </View>
            ))}
          {trailing !== undefined ? (
            trailing
          ) : selected ? (
            <CheckIcon size={20} color={checkColor} />
          ) : (
            onPress && <ChevronRightIcon size={20} color={chevronColor} />
          )}
        </View>
      )}
    </Pressable>
  );
}
