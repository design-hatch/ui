import { Pressable, View } from "react-native";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { Text } from "@/components/ui/text";

export type FabProps = {
  icon: IconComponent;
  /** 做什么，例如“新建”。只有图标时读屏会念它 */
  label: string;
  /** 把 label 也显示出来 */
  extended?: boolean;
  onPress?: () => void;
  /** 只用来排布。固定在右下角、离边缘 16：absolute bottom-4 right-4 */
  className?: string;
  testID?: string;
};

/** 悬浮按钮 Fab：页面里最重要的新建类操作，一页最多一个 */
export function Fab({ icon: Icon, label, extended = false, onPress, className, testID }: FabProps) {
  const color = useColor("brand-on-solid");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      testID={testID}
      className={className}
    >
      {({ pressed }) => (
        <View
          className={cx(
            "min-h-14 flex-row items-center justify-center gap-2 rounded-ui-full shadow-ui-md transition-colors duration-100",
            extended ? "px-5" : "w-14",
            pressed ? "bg-ui-brand-solid-pressed" : "bg-ui-brand-solid",
          )}
        >
          <Icon size={24} color={color} />
          {extended && (
            <Text className="text-ui-lg font-semibold text-ui-brand-on-solid">{label}</Text>
          )}
        </View>
      )}
    </Pressable>
  );
}
