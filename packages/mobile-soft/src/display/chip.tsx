import { Pressable, View } from "react-native";
import { CheckIcon, CloseIcon, CollapseIcon, ExpandIcon } from "../common/icons";
import { usePressable } from "@ui/base-native/pressable";
import { useDisabled, useSunken } from "../common/environment";
import { cx, type IconComponent, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";

export type ChipProps = {
  /** 标签上的文字，尽量短，放不下时末尾变省略号 */
  label: string;
  /** 点按时调用，由使用方切换选中、打开下拉或移除 */
  onPress?: () => void;
  /** 是不是选中：换成品牌浅色，前面显示勾。默认不选中 */
  selected?: boolean;
  /** 点了会打开下拉的才传：右侧显示箭头，true 是展开中 */
  expanded?: boolean;
  /** 点了会移除的才传：右侧显示叉 */
  removable?: boolean;
  /** 前面的图标，一直显示。不传时，选中后显示勾 */
  icon?: IconComponent;
  /** 禁用：变灰，不能点。所在的容器禁用时跟着禁用，不用再传。默认不禁用 */
  disabled?: boolean;
  /** 改用凹陷底色，不加影子。放在卡片、弹层这些白色的容器里会自己换，不用传；传了就按传的 */
  sunken?: boolean;
  /** 只用来排布，例如 self-center */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 筛选标签 Chip：点击切换选中，可以同时选多个。只标注状态、不能点击的用标签 */
export function Chip({
  label,
  onPress,
  selected = false,
  expanded,
  removable = false,
  icon,
  disabled: wantsDisabled,
  sunken: wantsSunken,
  className,
  testID,
}: ChipProps) {
  const disabled = useDisabled(wantsDisabled);
  const sunken = useSunken(wantsSunken);
  const highlighted = !disabled && (selected || expanded === true);
  const iconColor = useColor(
    disabled ? "text-disabled" : highlighted ? "brand-text" : "text-primary",
  );
  const LeadingIcon = icon ?? (selected && !expanded ? CheckIcon : undefined);
  const TrailingIcon =
    expanded !== undefined ? (expanded ? CollapseIcon : ExpandIcon) : removable && CloseIcon;
  const { props } = usePressable({
    onPress,
    disabled,
  });

  return (
    // 外面套一层：容器把这一层拉宽、拉高时，里面的标签还是自己的大小；放不下时文字末尾变省略号
    <View className={cx("flex-row items-start", className)}>
      <Pressable
        {...props}
        // 高 36，只往上下扩大到 48：左右也扩大的话，并排的两个会重叠
        hitSlop={{ top: 6, bottom: 6 }}
        testID={testID}
        className="shrink"
      >
        {({ pressed }) => (
          <View
            className={cx(
              "min-h-9 flex-row items-center gap-1 rounded-soft-full px-3 transition-colors duration-100",
              // 没有影子时也要写 shadow-none：去掉影子类会重新挂载，颜色就没有过渡了
              disabled
                ? "bg-soft-bg-disabled shadow-none"
                : highlighted
                  ? "bg-soft-brand-muted shadow-none"
                  : sunken
                    ? "bg-soft-bg-sunken shadow-none"
                    : "bg-soft-bg-surface shadow-soft-sm",
            )}
          >
            <PressLayer pressed={pressed} className="rounded-soft-full" />
            {LeadingIcon && <LeadingIcon size={16} color={iconColor} />}
            <Text
              numberOfLines={1}
              className={cx(
                "shrink text-soft-md",
                highlighted && "font-soft-medium",
                disabled
                  ? "text-soft-text-disabled"
                  : highlighted
                    ? "text-soft-brand-text"
                    : "text-soft-text-primary",
              )}
            >
              {label}
            </Text>
            {TrailingIcon && <TrailingIcon size={16} color={iconColor} />}
          </View>
        )}
      </Pressable>
    </View>
  );
}
