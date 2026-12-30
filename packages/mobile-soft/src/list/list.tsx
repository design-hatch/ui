import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { Image, type ImageSourcePropType, Pressable, View } from "react-native";
import { Badge } from "../display/badge";
import { Divider, type DividerInset } from "../basic/divider";
import { CheckIcon, ChevronRightIcon, ImageIcon } from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { useRowActions } from "../common/row-actions";
import { Text } from "../common/text";

export type ListGroupProps = {
  /** 卡片上方的小标题，读屏会当作标题念 */
  title?: string;
  /** 卡片下方的补充说明 */
  footer?: string;
  /** 分割线从哪里开始，要和条目前面放的东西对应：图标用 inset-icon，头像用 inset-avatar */
  divider?: DividerInset;
  /** 弹层里只放列表时打开：没有底色、影子和圆角，一直铺到弹层两边。弹层要关掉 padded */
  plain?: boolean;
  /** 弹层里和文字、按钮放在一起时打开：弹层也是白的，改用凹陷底色，不加影子 */
  sunken?: boolean;
  className?: string;
  children: ReactNode;
};

/** 列表分组 ListGroup：固定的几条合成一张白卡片，条目之间自动插分割线。会继续加载的列表不要用它 */
export function ListGroup({
  title,
  footer,
  divider = "inset",
  plain = false,
  sunken = false,
  className,
  children,
}: ListGroupProps) {
  const items = Children.toArray(children);
  return (
    <View className={cx("gap-2", className)}>
      {title && (
        <Text
          accessibilityRole="header"
          className={cx("text-soft-sm text-soft-text-secondary", plain && "px-4")}
        >
          {title}
        </Text>
      )}
      {/* 影子和裁切不能放在同一层，否则 iOS 上影子会被裁掉 */}
      <View
        className={cx(
          !plain && "rounded-soft-2xl",
          !plain && (sunken ? "bg-soft-bg-sunken" : "bg-soft-bg-surface shadow-soft-sm"),
        )}
      >
        <View className={cx("overflow-hidden", !plain && "rounded-soft-2xl")}>
          {items.map((item, index) => (
            <Fragment key={isValidElement(item) ? item.key : index}>
              {index > 0 && <Divider inset={divider} />}
              {item}
            </Fragment>
          ))}
        </View>
      </View>
      {footer && (
        <Text className={cx("text-soft-xs text-soft-text-secondary", plain && "px-4")}>
          {footer}
        </Text>
      )}
    </View>
  );
}

type Leading =
  | { icon?: IconComponent; avatar?: undefined; image?: undefined; leading?: undefined }
  /** 头像里的一个字；读屏不念它 */
  | { avatar: string; icon?: undefined; image?: undefined; leading?: undefined }
  /** 图片；传 null 显示占位 */
  | {
      image: ImageSourcePropType | null;
      icon?: undefined;
      avatar?: undefined;
      leading?: undefined;
    }
  /** 替换头像，例如放支付方式标志。和头像一样占 40 宽，居中；禁用时不会变淡 */
  | { leading: ReactNode; icon?: undefined; avatar?: undefined; image?: undefined };

export type ListItemProps = Leading & {
  title: string;
  description?: string;
  /** 右侧的文字，例如当前的选择 */
  value?: string;
  /** 突出其中一行右侧的文字：strong 是现在生效的那一行，brand 是和自己有关的。一组里只突出一两行 */
  valueTone?: "default" | "strong" | "brand";
  /** 未读：数字显示条数，true 只显示圆点 */
  unread?: number | boolean;
  /** 从几行里选一个时，选中的那一行：右侧换成对勾。不要在行里放 Radio，它自带文字，会和标题重复 */
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  /** 替换右侧的箭头，例如放开关；传 null 不显示 */
  trailing?: ReactNode;
  testID?: string;
};

const VALUE_TONES = {
  default: "text-soft-text-secondary",
  strong: "font-semibold text-soft-text-primary",
  brand: "font-medium text-soft-brand-text",
} as const;

/** 列表项 ListItem：自己没有底色，要放进 ListGroup 这类外框里 */
export function ListItem({
  icon: LeadingIcon,
  avatar,
  image,
  leading,
  title,
  description,
  value,
  valueTone = "default",
  unread,
  selected = false,
  disabled = false,
  onPress,
  trailing,
  testID,
}: ListItemProps) {
  const iconColor = useColor(
    disabled ? "text-disabled" : selected ? "brand-text" : "text-secondary",
  );
  const chevronColor = useColor(disabled ? "text-disabled" : "text-tertiary");
  const checkColor = useColor("brand-text");
  const rowActions = useRowActions();
  const hasUnread = unread === true || (typeof unread === "number" && unread > 0);
  const secondary = disabled ? "text-soft-text-disabled" : "text-soft-text-secondary";

  const valueText = value !== undefined && !selected && (
    <Text
      numberOfLines={1}
      className={cx(
        "max-w-[50%] shrink text-soft-md",
        disabled ? secondary : VALUE_TONES[valueTone],
      )}
    >
      {value}
    </Text>
  );

  const row = (pressed: boolean) => (
    <View
      className={cx(
        "flex-row items-center gap-3 px-4 py-2",
        description === undefined ? "min-h-14" : "min-h-20",
      )}
    >
      {onPress && <PressLayer pressed={pressed} />}
      {LeadingIcon && <LeadingIcon size={22} color={iconColor} />}
      {avatar !== undefined && (
        <View
          // 头像里的字只是装饰，是谁看标题。读屏跳过，不然每一行都要先念这个字
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className={cx(
            "h-10 w-10 items-center justify-center rounded-soft-full",
            disabled ? "bg-soft-bg-disabled" : "bg-soft-brand-muted",
          )}
        >
          <Text
            className={cx(
              "text-soft-md font-semibold",
              disabled ? "text-soft-text-disabled" : "text-soft-brand-text",
            )}
          >
            {avatar}
          </Text>
        </View>
      )}
      {image !== undefined && (
        <View
          className={cx(
            "h-10 w-10 items-center justify-center overflow-hidden rounded-soft-lg bg-soft-bg-sunken",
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
      {leading !== undefined && <View className="w-10 items-center">{leading}</View>}
      {/* 窄屏上右边的值很长时，标题至少留出四个字 */}
      <View className={cx("flex-1 gap-0.5", value !== undefined && "min-w-18")}>
        <Text
          numberOfLines={1}
          className={cx(
            "text-soft-lg",
            hasUnread && "font-semibold",
            disabled ? "text-soft-text-disabled" : "text-soft-text-primary",
          )}
        >
          {title}
        </Text>
        {description !== undefined && (
          <Text numberOfLines={1} className={cx("text-soft-sm", secondary)}>
            {description}
          </Text>
        )}
      </View>
      {valueText}
      {hasUnread && (
        <Badge
          count={typeof unread === "number" ? unread : undefined}
          accessibilityLabel={unread === true ? "未读" : `${unread} 条未读`}
        />
      )}
      {trailing !== undefined ? (
        trailing
      ) : selected ? (
        <CheckIcon size={20} color={checkColor} />
      ) : (
        onPress && <ChevronRightIcon size={20} color={chevronColor} />
      )}
    </View>
  );
  const state = { disabled, selected };

  if (!onPress) {
    // 右侧放了开关这类控件时，标题和控件分开念，不然读屏操作不到控件；其余的整行合成一句
    return (
      <View accessible={!trailing} accessibilityState={state} {...rowActions} testID={testID}>
        {row(false)}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={state}
      {...rowActions}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
    >
      {({ pressed }) => row(pressed)}
    </Pressable>
  );
}
