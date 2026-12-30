import { Pressable, View } from "react-native";
import { CheckIcon, CloseIcon, CollapseIcon, ExpandIcon } from "../common/icons";
import { spokenState } from "@ui/base-native/spoken";
import { cx, type IconComponent, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";

export type ChipProps = {
  label: string;
  onPress?: () => void;
  selected?: boolean;
  /** 点了会打开下拉的才传：右侧显示箭头，true 是展开中 */
  expanded?: boolean;
  /** 点了会移除的才传：右侧显示叉 */
  removable?: boolean;
  /** 前面的图标，一直显示。不传时，选中后显示勾 */
  icon?: IconComponent;
  disabled?: boolean;
  /** 放在白色面板里：改用凹陷底色，不加影子 */
  sunken?: boolean;
  /** 只用来排布，例如 self-center */
  className?: string;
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
  disabled = false,
  sunken = false,
  className,
  testID,
}: ChipProps) {
  const highlighted = !disabled && (selected || expanded === true);
  const iconColor = useColor(
    disabled ? "text-disabled" : highlighted ? "brand-text" : "text-primary",
  );
  const LeadingIcon = icon ?? (selected && !expanded ? CheckIcon : undefined);
  const TrailingIcon =
    expanded !== undefined ? (expanded ? CollapseIcon : ExpandIcon) : removable && CloseIcon;

  return (
    // 外面套一层：容器把这一层拉宽、拉高时，里面的标签还是自己的大小；放不下时文字末尾变省略号
    <View className={cx("flex-row items-start", className)}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={removable ? `移除${label}` : undefined}
        {...spokenState({ disabled, selected, expanded })}
        disabled={disabled}
        // 高 36，点按区域扩大到 48
        hitSlop={{ top: 6, bottom: 6 }}
        onPress={onPress}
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
                highlighted && "font-medium",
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
