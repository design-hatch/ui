import { Platform, Pressable, View } from "react-native";
import { CheckIcon, CloseIcon, CollapseIcon, ExpandIcon } from "@/components/ui/icons";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { Text } from "@/components/ui/text";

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
  // iOS 上用 expanded 会念成英文，自己写中文
  const ios = Platform.OS === "ios";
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
        accessibilityState={{ disabled, selected, expanded: ios ? undefined : expanded }}
        accessibilityValue={
          ios && expanded !== undefined ? { text: expanded ? "已展开" : "已收起" } : undefined
        }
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
              "min-h-9 flex-row items-center gap-1 rounded-ui-full px-3 transition-colors duration-100",
              disabled
                ? "bg-ui-bg-disabled"
                : highlighted
                  ? "bg-ui-brand-muted"
                  : sunken
                    ? "bg-ui-bg-sunken"
                    : "bg-ui-bg-surface shadow-ui-sm",
            )}
          >
            <PressLayer pressed={pressed} className="rounded-ui-full" />
            {LeadingIcon && <LeadingIcon size={16} color={iconColor} />}
            <Text
              numberOfLines={1}
              className={cx(
                "shrink text-ui-md",
                highlighted && "font-medium",
                disabled
                  ? "text-ui-text-disabled"
                  : highlighted
                    ? "text-ui-brand-text"
                    : "text-ui-text-primary",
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
