import { usePressable } from "@ui/base-native/pressable";
import { Pressable, View } from "react-native";
import { cx, type IconComponent, useColor } from "../common/lib";
import { Text } from "../common/text";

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
  const { props } = usePressable({ onPress, label });
  return (
    <Pressable {...props} testID={testID} className={className}>
      {({ pressed }) => (
        <View
          className={cx(
            "flex-row items-center justify-center gap-2 rounded-soft-full shadow-soft-md transition-colors duration-100",
            extended ? "min-h-soft-control-xl px-5" : "min-h-14 w-14",
            pressed ? "bg-soft-brand-solid-pressed" : "bg-soft-brand-solid",
          )}
        >
          <Icon size={24} color={color} />
          {extended && (
            <Text className="text-soft-lg font-soft-semibold text-soft-brand-on-solid">
              {label}
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
}
