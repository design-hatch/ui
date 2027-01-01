import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { Divider } from "../basic/divider";
import { Environment, useDisabled, useSurface } from "../common/environment";
import { CheckIcon, ChevronRightIcon } from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { usePressable } from "@ui/base-native/pressable";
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
  /** 按部位加类名，改局部的样子 */
  classNames?: ListGroupClassNames;
  /** 卡片上方的小标题。传文字用默认的字样；传节点原样放 */
  title?: ReactNode;
  /** 卡片下方的补充说明。传文字用默认的字样，传节点原样放 */
  footer?: ReactNode;
  /**
   * 分割线左边缩进多少，要和条目的文字对齐，默认 16。条目前面放了东西时加上它的宽度和 12 的间隔：
   * 22 的图标是 50，40 的头像是 68
   */
  divider?: number;
  /** 弹层里只放列表时打开：没有底色、影子和圆角，一直铺到弹层两边。弹层要关掉 padded */
  plain?: boolean;
  /**
   * 改用凹陷底色，不加影子。放在卡片、弹层、对话框这些白色的容器里会自己换，不用传；
   * 传了就按传的
   */
  sunken?: boolean;
  /** 最外层，用来排布，例如 mx-4 */
  className?: string;
  /** 几个 ListItem 或 ListRow，中间自动插分割线 */
  children: ReactNode;
};

/** 列表分组 ListGroup：固定的几条合成一张白卡片，条目之间自动插分割线。会继续加载的列表不要用它 */
export function ListGroup({
  title,
  footer,
  divider = 16,
  plain = false,
  sunken: wantsSunken,
  className,
  classNames,
  children,
}: ListGroupProps) {
  const items = Children.toArray(children);
  const surface = useSurface();
  const sunken = wantsSunken ?? surface === "surface";
  return (
    <View className={withClasses("gap-2", className)}>
      {typeof title === "string" ? (
        <Text
          className={withClasses(
            cx("text-soft-sm text-soft-text-secondary", plain && "px-4"),
            classNames?.title,
          )}
        >
          {title}
        </Text>
      ) : (
        title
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
          {/* 里面的输入框、筛选标签据此换底色。铺满弹层的那种没有自己的底色，沿用外面的 */}
          <Environment surface={plain ? undefined : sunken ? "sunken" : "surface"}>
            {items.map((item, index) => (
              <Fragment key={isValidElement(item) ? item.key : index}>
                {index > 0 && <Divider inset={divider} />}
                {item}
              </Fragment>
            ))}
          </Environment>
        </View>
      </View>
      {typeof footer === "string" ? (
        <Text
          className={withClasses(
            cx("text-soft-xs text-soft-text-secondary", plain && "px-4"),
            classNames?.footer,
          )}
        >
          {footer}
        </Text>
      ) : (
        footer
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
  /** 按部位加类名，改局部的样子 */
  classNames?: ListRowClassNames;
  /** 左边，放什么都行。不包一层，占多宽由它自己定 */
  leading?: ReactNode;
  /** 中间，占满剩下的宽度，几样从上往下排 */
  children: ReactNode;
  /** 右边，放什么都行。不包一层，几样之间和别处一样隔开 */
  trailing?: ReactNode;
  /** 中间有两行时打开：最小高度从 56 变成 80（变量 row、row-lg） */
  tall?: boolean;
  /**
   * 不能点。里面带 tone 的文字、用 useToneColor 取色的图标自己变淡，按钮、开关这些带 disabled 的控件跟着禁用；
   * 头像、图片、标签这类只是标注的不变，要变由应用用 useDisabled 读了自己处理
   */
  disabled?: boolean;
  /** 点整行时调用。不传就不能点，也没有按下的样子 */
  onPress?: () => void;
  /** 最外层，用来排布 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/**
 * 列表行 ListRow：左、中、右三块自己放内容的一行，只有文字和图标时可以用简写 ListItem。
 * 被按着、禁用时会告诉里面的内容：带 tone 的文字自己换颜色，见 Text
 */
export function ListRow({
  leading,
  children,
  trailing,
  tall = false,
  disabled: wantsDisabled,
  onPress,
  className,
  classNames,
  testID,
}: ListRowProps) {
  const disabled = useDisabled(wantsDisabled);
  const { props, swept } = usePressable({ onPress, disabled, row: true });

  const row = (pressed: boolean) => (
    <View
      className={withClasses(
        cx("flex-row items-center gap-3 px-4 py-2", tall ? "min-h-soft-row-lg" : "min-h-soft-row"),
        classNames?.box,
      )}
    >
      {onPress && <PressLayer pressed={pressed} />}
      <Environment pressed={pressed} disabled={disabled}>
        {leading}
        {/* 窄屏上右边的文字很长时，中间至少留出四个字 */}
        <View className={withClasses("min-w-18 flex-1 gap-0.5", classNames?.content)}>
          {children}
        </View>
        {trailing}
      </Environment>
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

export type ListItemClassNames = ListRowClassNames & {
  /** 第一行的标题 */
  title?: string;
  /** 第二行的说明 */
  description?: string;
  /** 右侧的文字 */
  value?: string;
};

export type ListItemProps = {
  /** 按部位加类名，改局部的样子 */
  classNames?: ListItemClassNames;
  /** 左边的图标，大小 22。要放别的东西改用 ListRow */
  icon?: IconComponent;
  /** 这一行的标题，例如设置项的名称 */
  title: string;
  /** 标题下面的说明。传了以后行高从 56 变成 80 */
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
  /** 从几行里选一个时，选中的那一行：右侧换成对勾。不要在行里放 Radio，它自带文字，会和标题重复 */
  selected?: boolean;
  /** 不能点，文字和图标变淡，右侧的控件跟着禁用。默认不禁用 */
  disabled?: boolean;
  /** 点整行时调用。传了右侧会显示箭头，不要箭头就把 trailing 设成 null */
  onPress?: () => void;
  /** 替换右侧的箭头，例如放开关；传 null 不显示 */
  trailing?: ReactNode;
  /** 最外层，用来排布 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

const VALUE_TONES = {
  default: "text-soft-text-secondary",
  strong: "font-soft-semibold text-soft-text-primary",
  brand: "font-soft-medium text-soft-brand-text",
} as const;

/**
 * 列表项 ListItem：只有文字和图标的一行，是 ListRow 的简写。左边要放图标以外的东西、中间要多放一样时，
 * 改用 ListRow 自己拼，不往这里加参数。自己没有底色，要放进 ListGroup 这类外框里
 */
export function ListItem({
  icon: LeadingIcon,
  title,
  description,
  value,
  valueTone = "default",
  selected = false,
  disabled: wantsDisabled,
  onPress,
  trailing,
  className,
  classNames,
  testID,
}: ListItemProps) {
  const disabled = useDisabled(wantsDisabled);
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
      leading={LeadingIcon && <LeadingIcon size={22} color={iconColor} />}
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
      disabled={disabled}
      onPress={onPress}
      className={className}
      classNames={{ box: classNames?.box, content: classNames?.content }}
      testID={testID}
    >
      <Text
        tone="primary"
        numberOfLines={1}
        className={withClasses("text-soft-lg", classNames?.title)}
      >
        {title}
      </Text>
      {description !== undefined && (
        <Text
          tone="secondary"
          numberOfLines={1}
          className={withClasses("text-soft-sm", classNames?.description)}
        >
          {description}
        </Text>
      )}
    </ListRow>
  );
}
