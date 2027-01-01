import { Pressable, View } from "react-native";
import { cx, type IconComponent, useColor } from "@ui/mobile-soft/lib";
import { Text } from "@ui/mobile-soft/text";

export type ScanToolProps = {
  icon: IconComponent;
  /** 是什么，例如“手电筒”“相册”。打开以后显示“关闭”，读屏仍然念它 */
  label: string;
  onPress?: () => void;
  /** 能打开和关上的才传，例如手电筒：true 是已打开 */
  on?: boolean;
  /** 只用来排布 */
  className?: string;
  testID?: string;
};

/** 扫码工具 ScanTool：放在相机画面的下方，单手够得到。最多三个，间隔 64 */
export function ScanTool({ icon: Icon, label, onPress, on, className, testID }: ScanToolProps) {
  const color = useColor(on ? "bg-media" : "text-on-media");
  return (
    <Pressable
      accessibilityLabel={label}
      {...(on === undefined
        ? { accessibilityRole: "button" }
        : { accessibilityRole: "switch", accessibilityState: { checked: on } })}
      onPress={onPress}
      testID={testID}
      className={cx("w-18", className)}
    >
      {({ pressed }) => (
        <View className="items-center gap-2">
          <View
            className={cx(
              "h-14 w-14 items-center justify-center rounded-soft-full transition-colors duration-100",
              on ? "bg-soft-text-on-media" : "bg-soft-bg-media-overlay",
            )}
          >
            {/* 不用 PressLayer：画面上的颜色不随深浅色变，按下时再压暗一层。白底只压一点，图标才看得清 */}
            <View
              className={cx(
                "absolute inset-0 rounded-soft-full bg-soft-bg-media-overlay transition-opacity duration-100",
                pressed ? (on ? "opacity-20" : "opacity-100") : "opacity-0",
              )}
            />
            <Icon size={24} color={color} />
          </View>
          <Text numberOfLines={1} className="text-center text-soft-xs text-soft-text-on-media">
            {on ? "关闭" : label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
