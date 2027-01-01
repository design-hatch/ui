import { usePressable } from "@ui/base-native/pressable";
import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { Divider } from "../basic/divider";
import { FadeLayer } from "../common/fade-layer";
import { CheckIcon, ChevronRightIcon } from "../common/icons";
import { type IconComponent, mergeClasses, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";

export type ListGroupClassNames = {
  /** 放条目的那一块的留白 */
  box?: string;
  /** 放条目的那一块的底色 */
  background?: string;
  /** 条目上方的标题条 */
  title?: string;
  /** 条目下方的补充说明 */
  footer?: string;
};

export type ListGroupProps = {
  /** 条目上方的标题条 */
  title?: string;
  /** 条目下方的补充说明 */
  footer?: string;
  /** 弹层里只放列表时打开：去掉底色和上下两条线，弹层自己有。弹层要关掉 padded */
  plain?: boolean;
  /** 最外层，用来排布 */
  className?: string;
  /** 改局部的样子 */
  classNames?: ListGroupClassNames;
  /** 几个 ListItem 或 ListRow，中间自动插分割线 */
  children: ReactNode;
};

/** 列表分组 ListGroup：左右铺满，条目之间自动插分割线。固定的几条和会继续加载的都用它 */
export function ListGroup({
  title,
  footer,
  plain = false,
  className,
  classNames = {},
  children,
}: ListGroupProps) {
  const items = Children.toArray(children);
  return (
    <View className={className}>
      {title && (
        <View className="min-h-dense-control-sm justify-center bg-dense-bg-page px-4 py-1">
          <Text
            className={mergeClasses(
              "font-dense-medium text-dense-xs text-dense-text-secondary",
              classNames.title,
            )}
          >
            {title}
          </Text>
        </View>
      )}
      {!plain && <Divider />}
      <View
        className={mergeClasses(
          !plain && "bg-dense-bg-surface",
          classNames.box,
          classNames.background,
        )}
      >
        {items.map((item, index) => (
          <Fragment key={isValidElement(item) ? item.key : index}>
            {index > 0 && <Divider />}
            {item}
          </Fragment>
        ))}
      </View>
      {!plain && <Divider />}
      {footer && (
        <View className="bg-dense-bg-page px-4 py-2">
          <Text
            className={mergeClasses("text-dense-xs text-dense-text-secondary", classNames.footer)}
          >
            {footer}
          </Text>
        </View>
      )}
    </View>
  );
}

export type ListRowClassNames = {
  /** 整行的最小高度、留白，左中右的间隔 */
  box?: string;
  /** 中间那一块 */
  content?: string;
};

export type ListRowProps = {
  /** 左边，例如图标、头像、小图，最大 32。不包一层，占多宽由它自己定 */
  leading?: ReactNode;
  /** 中间，占满剩下的宽度，几样从上往下排 */
  children: ReactNode;
  /** 右边，例如时间、徽标、箭头，几样之间隔 8，最多占一半宽 */
  trailing?: ReactNode;
  /** 中间有两行时打开：最小高度从 48 变成 60 */
  tall?: boolean;
  /** 整行铺选中的底色。不能只靠颜色，对勾这类由里面的内容画 */
  selected?: boolean;
  /** 不能点。里面的内容不会跟着变淡，由传进来的自己处理 */
  disabled?: boolean;
  /** 点整行时调用。不传就不能点，也没有按下的样子 */
  onPress?: () => void;
  /** 最外层，用来排布 */
  className?: string;
  /** 改局部的样子 */
  classNames?: ListRowClassNames;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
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
  className,
  classNames = {},
  testID,
}: ListRowProps) {
  const { props, swept } = usePressable({ onPress, disabled, row: true });

  const row = (pressed: boolean) => (
    <View
      className={mergeClasses(
        "flex-row items-center gap-3 px-4 py-2",
        tall ? "min-h-dense-row-lg" : "min-h-dense-row",
        classNames.box,
      )}
    >
      <FadeLayer visible={selected} className="bg-dense-bg-selected" />
      {onPress && <PressLayer pressed={pressed} />}
      {leading}
      {/* 右边的文字很长时，中间至少留出四个字 */}
      <View className={mergeClasses("min-w-14 flex-1", classNames.content)}>{children}</View>
      {trailing && <View className="max-w-1/2 shrink flex-row items-center gap-2">{trailing}</View>}
    </View>
  );

  if (!onPress) {
    return (
      <View className={className} testID={testID}>
        {row(false)}
      </View>
    );
  }
  return (
    <Pressable {...props} className={className} testID={testID}>
      {({ pressed }) => row(pressed && !swept)}
    </Pressable>
  );
}

type Leading =
  | {
      /** 左边的图标，颜色由组件定 */
      icon?: IconComponent;
      /** 传了 icon 就不能传 */
      leading?: undefined;
    }
  | {
      /** 替换图标，例如放头像、小图。占 32 宽，居中；禁用时不会变淡，由传进来的自己处理 */
      leading: ReactNode;
      /** 传了 leading 就不能传 */
      icon?: undefined;
    };

export type ListItemClassNames = ListRowClassNames & {
  /** 第一行的标题 */
  title?: string;
  /** 第二行的说明 */
  description?: string;
  /** 右侧的文字 */
  value?: string;
};

export type ListItemProps = Leading & {
  /** 这一行的标题，例如文件名 */
  title: string;
  /** 标题下面的说明。传了以后行高从 48 变成 60 */
  description?: string;
  /** 右侧的文字，例如当前的选择 */
  value?: string;
  /**
   * 突出其中一行右侧的文字，默认 default。一组里只突出一两行
   *
   * - `default`：次要的灰色，不突出
   * - `strong`：加粗的主要文字色，现在生效的那一行用
   * - `brand`：品牌色，和自己有关的那一行用
   */
  valueTone?: "default" | "strong" | "brand";
  /** 从几行里选一个时，选中的那一行：整行铺底色，右侧换成对勾 */
  selected?: boolean;
  /** 不能点，文字和图标变淡。默认不禁用 */
  disabled?: boolean;
  /** 点整行时调用。传了右侧会显示箭头，不要箭头就把 trailing 设成 null */
  onPress?: () => void;
  /** 替换右侧的箭头，例如放开关；传 null 不显示 */
  trailing?: ReactNode;
  /** 最外层，用来排布 */
  className?: string;
  /** 改局部的样子。写了文字颜色的，禁用、选中时也是它；图标不跟着变色 */
  classNames?: ListItemClassNames;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

const VALUE_TONES = {
  default: "text-dense-text-secondary",
  strong: "font-dense-semibold text-dense-text-primary",
  brand: "font-dense-medium text-dense-brand-text",
} as const;

/** 列表项 ListItem：放进 ListGroup 里 */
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
  classNames = {},
  testID,
}: ListItemProps) {
  const iconColor = useColor(
    disabled ? "text-disabled" : selected ? "brand-text" : "text-secondary",
  );
  const chevronColor = useColor(disabled ? "text-disabled" : "text-tertiary");
  const checkColor = useColor(disabled ? "text-disabled" : "brand-text");
  const faint = disabled && "text-dense-text-disabled";

  const valueText = value !== undefined && !selected && (
    <Text
      numberOfLines={1}
      className={mergeClasses(
        "shrink text-dense-sm",
        VALUE_TONES[valueTone],
        faint,
        classNames.value,
      )}
    >
      {value}
    </Text>
  );
  const mark =
    trailing !== undefined ? (
      trailing
    ) : selected ? (
      <CheckIcon size={16} color={checkColor} />
    ) : (
      onPress && <ChevronRightIcon size={16} color={chevronColor} />
    );

  return (
    <ListRow
      leading={
        LeadingIcon ? (
          <LeadingIcon size={20} color={iconColor} />
        ) : (
          leading !== undefined && <View className="w-8 items-center">{leading}</View>
        )
      }
      trailing={
        (valueText || mark) && (
          <View className="shrink flex-row items-center gap-3">
            {valueText}
            {mark}
          </View>
        )
      }
      tall={description !== undefined}
      disabled={disabled}
      onPress={onPress}
      className={className}
      classNames={classNames}
      testID={testID}
    >
      <Text
        numberOfLines={1}
        className={mergeClasses(
          "font-dense-medium text-dense-md",
          faint || (selected ? "text-dense-brand-text" : "text-dense-text-primary"),
          classNames.title,
        )}
      >
        {title}
      </Text>
      {description !== undefined && (
        <Text
          numberOfLines={1}
          className={mergeClasses(
            "text-dense-xs",
            faint || "text-dense-text-secondary",
            classNames.description,
          )}
        >
          {description}
        </Text>
      )}
    </ListRow>
  );
}
