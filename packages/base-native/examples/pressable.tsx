import { Pressable, Text, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";

// 用法示例，只做类型检查，不打进包。

type ButtonProps = {
  label: string;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
};

/** 结构、颜色、按下的那一层都在组件库，这里只取能不能点 */
export function Button({ label, onPress, loading, disabled }: ButtonProps) {
  const button = usePressable({ onPress, loading, disabled });

  return (
    <Pressable {...button.props}>
      {({ pressed }) => (
        // 禁用的样子只看 disabled；正在做时 button.inactive 也是 true，但画的是转圈
        <View style={{ opacity: pressed ? 0.9 : 1 }}>
          <Text>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}
