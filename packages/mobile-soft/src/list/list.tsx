import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { Divider, type DividerInset } from "../basic/divider";
import { CheckIcon, ChevronRightIcon } from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { usePressable } from "@ui/base-native/pressable";
import { useRowActions } from "@ui/base-native/row-actions";
import { Text } from "../common/text";
import { withClasses } from "../parts/classes";

export type ListGroupClassNames = {
  /** 卡片里面放条目的那一块：最小高、留白、间隔 */
  box?: string;
  /** 卡片的圆角 */
  shape?: string;
  /** 卡片的底色、影子、描边 */
  background?: string;
  /** 卡片上方的小标题 */
  title?: string;
  /** 卡片下方的补充说明 */
  footer?: string;
};

export type ListGroupProps = {
  classNames?: ListGroupClassNames;
  /** 卡片上方的小标题，读屏会当作标题念 */
  title?: string;
  /** 卡片下方的补充说明 */
  footer?: string;
  /** 分割线从哪里开始，要和条目前面放的东西对应：图标用 inset-icon，头像和小图用 inset-media */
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
  classNames,
  children,
}: ListGroupProps) {
  const items = Children.toArray(children);
  return (
    <View className={withClasses("gap-2", className)}>
      {title && (
        <Text
          accessibilityRole="header"
          className={withClasses(
            cx("text-soft-sm text-soft-text-secondary", plain && "px-4"),
            classNames?.title,
          )}
        >
          {title}
        </Text>
      )}
      {/* 影子和裁切不能放在同一层，否则 iOS 上影子会被裁掉 */}
      <View
        className={withClasses(
          cx(
            !plain && "rounded-soft-2xl",
            !plain && (sunken ? "bg-soft-bg-sunken" : "bg-soft-bg-surface shadow-soft-sm"),
          ),
          cx(classNames?.shape, classNames?.background),
        )}
      >
        <View
          className={withClasses(
            cx("overflow-hidden", !plain && "rounded-soft-2xl"),
            cx(classNames?.shape, classNames?.box),
          )}
        >
          {items.map((item, index) => (
            <Fragment key={isValidElement(item) ? item.key : index}>
              {index > 0 && <Divider inset={divider} />}
              {item}
            </Fragment>
          ))}
        </View>
      </View>
      {footer && (
        <Text
          className={withClasses(
            cx("text-soft-xs text-soft-text-secondary", plain && "px-4"),
            classNames?.footer,
          )}
        >
          {footer}
        </Text>
      )}
    </View>
  );
}

export type ListRowClassNames = {
  /** 整行：最小高、留白、间隔 */
  box?: string;
  /** 中间那一块：留白、间隔 */
  content?: string;
};

export type ListRowProps = {
  classNames?: ListRowClassNames;
  /** 左边，例如图标、头像、小图。不包一层，占多宽由它自己定 */
  leading?: ReactNode;
  /** 中间，占满剩下的宽度，几样从上往下排 */
  children: ReactNode;
  /** 右边，例如时间、徽标、箭头。不包一层，几样之间和别处一样隔开 */
  trailing?: ReactNode;
  /** 中间有两行时打开：最小高度从 56 变成 80（变量 row、row-lg） */
  tall?: boolean;
  /** 读屏念出选中。这一套不铺底色，对勾这类由里面的内容画 */
  selected?: boolean;
  /** 不能点，读屏念成不可用。里面的内容不会跟着变淡，由传进来的自己处理 */
  disabled?: boolean;
  onPress?: () => void;
  /**
   * 不能点的行整行念成一句。右边有内容时默认分开念，不然读屏操作不到开关这类控件；
   * 右边只是文字、图标时打开
   */
  readAsOne?: boolean;
  /** 最外层，用来排布 */
  className?: string;
  testID?: string;
};

/** 列表行 ListRow：左、中、右三块自己放内容的一行。常见的样子直接用 ListItem */
export function ListRow({
  leading,
  children,
  trailing,
  tall = false,
  selected = false,
  disabled = false,
  onPress,
  readAsOne = !trailing,
  className,
  classNames,
  testID,
}: ListRowProps) {
  const { props, view, swept } = usePressable({ onPress, disabled, selected, row: true });
  const rowActions = useRowActions();

  const row = (pressed: boolean) => (
    <View
      className={withClasses(
        cx("flex-row items-center gap-3 px-4 py-2", tall ? "min-h-soft-row-lg" : "min-h-soft-row"),
        classNames?.box,
      )}
    >
      {onPress && <PressLayer pressed={pressed} />}
      {leading}
      {/* 窄屏上右边的文字很长时，中间至少留出四个字 */}
      <View className={withClasses("min-w-18 flex-1 gap-0.5", classNames?.content)}>
        {children}
      </View>
      {trailing}
    </View>
  );

  if (!onPress) {
    return (
      <View accessible={readAsOne} {...view} {...rowActions} className={className} testID={testID}>
        {row(false)}
      </View>
    );
  }
  return (
    <Pressable {...props} {...rowActions} className={className} testID={testID}>
      {({ pressed }) => row(pressed && !swept)}
    </Pressable>
  );
}

type Leading =
  | { icon?: IconComponent; leading?: undefined }
  /** 替换图标，例如放头像、小图、支付方式标志。占 40 宽，居中；禁用时不会变淡，由传进来的自己处理 */
  | { leading: ReactNode; icon?: undefined };

export type ListItemClassNames = ListRowClassNames & {
  title?: string;
  /** 第二行的说明 */
  description?: string;
  /** 右侧的文字 */
  value?: string;
};

export type ListItemProps = Leading & {
  classNames?: ListItemClassNames;
  title: string;
  description?: string;
  /** 右侧的文字，例如当前的选择 */
  value?: string;
  /** 突出其中一行右侧的文字：strong 是现在生效的那一行，brand 是和自己有关的。一组里只突出一两行 */
  valueTone?: "default" | "strong" | "brand";
  /** 从几行里选一个时，选中的那一行：右侧换成对勾。不要在行里放 Radio，它自带文字，会和标题重复 */
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  /** 替换右侧的箭头，例如放开关；传 null 不显示 */
  trailing?: ReactNode;
  /** 最外层，用来排布 */
  className?: string;
  testID?: string;
};

const VALUE_TONES = {
  default: "text-soft-text-secondary",
  strong: "font-soft-semibold text-soft-text-primary",
  brand: "font-soft-medium text-soft-brand-text",
} as const;

/** 列表项 ListItem：自己没有底色，要放进 ListGroup 这类外框里 */
export function ListItem({
  icon: LeadingIcon,
  leading,
  title,
  description,
  value,
  valueTone = "default",
  selected = false,
  disabled = false,
  onPress,
  trailing,
  className,
  classNames,
  testID,
}: ListItemProps) {
  const iconColor = useColor(
    disabled ? "text-disabled" : selected ? "brand-text" : "text-secondary",
  );
  const chevronColor = useColor(disabled ? "text-disabled" : "text-tertiary");
  const checkColor = useColor("brand-text");
  const secondary = disabled ? "text-soft-text-disabled" : "text-soft-text-secondary";

  const valueText = value !== undefined && !selected && (
    <Text
      numberOfLines={1}
      className={withClasses(
        cx("max-w-[50%] shrink text-soft-md", disabled ? secondary : VALUE_TONES[valueTone]),
        classNames?.value,
      )}
    >
      {value}
    </Text>
  );

  return (
    <ListRow
      leading={
        <>
          {LeadingIcon && <LeadingIcon size={22} color={iconColor} />}
          {leading !== undefined && <View className="w-10 items-center">{leading}</View>}
        </>
      }
      trailing={
        <>
          {valueText}
          {trailing !== undefined ? (
            trailing
          ) : selected ? (
            <CheckIcon size={20} color={checkColor} />
          ) : (
            onPress && <ChevronRightIcon size={20} color={chevronColor} />
          )}
        </>
      }
      tall={description !== undefined}
      selected={selected}
      disabled={disabled}
      onPress={onPress}
      // 右侧放了开关这类控件时，标题和控件分开念，其余的整行合成一句
      readAsOne={!trailing}
      className={className}
      classNames={{ box: classNames?.box, content: classNames?.content }}
      testID={testID}
    >
      <Text
        numberOfLines={1}
        className={withClasses(
          cx("text-soft-lg", disabled ? "text-soft-text-disabled" : "text-soft-text-primary"),
          classNames?.title,
        )}
      >
        {title}
      </Text>
      {description !== undefined && (
        <Text
          numberOfLines={1}
          className={withClasses(cx("text-soft-sm", secondary), classNames?.description)}
        >
          {description}
        </Text>
      )}
    </ListRow>
  );
}
