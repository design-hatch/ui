import { Pressable, Text, View } from "react-native";
import { type PressStatus, usePressable } from "@ui/base-native/pressable";

// 用法示例，只做类型检查，不打进包。

type ButtonProps = {
  label: string;
  onPress?: () => void;
  status?: PressStatus;
  disabled?: boolean;
};

/** 第一套：胶囊形，高 48。结构、颜色、按下的那一层都在组件库，这里只取能不能点 */
export function SoftButton({ label, onPress, status, disabled }: ButtonProps) {
  const button = usePressable({ onPress, status, disabled });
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

/** 第二套：小圆角，高 40。写法一样，点按区域按量到的高度自动补到 48 */
export function DenseButton({ label, onPress, status, disabled }: ButtonProps) {
  const button = usePressable({ onPress, status, disabled });
  return (
    <Pressable {...button.props}>
      <Text>{label}</Text>
    </Pressable>
  );
}
