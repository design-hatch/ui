import { Pressable, Text, View } from "react-native";
import type { PressStatus, UsePressable } from "../src/pressable";

// 用法示例，只做类型检查，不打进包。3B 实现以后把下面这一行换成真的引用。
declare const usePressable: UsePressable;

type ButtonProps = {
  label: string;
  onPress?: () => void;
  status?: PressStatus;
  disabled?: boolean;
};

/** 第一套：胶囊形，高 48。结构、颜色、按下的那一层都在组件库，这里只取能不能点和读屏 */
export function SoftButton({ label, onPress, status, disabled }: ButtonProps) {
  const button = usePressable({ label, onPress, status, disabled });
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

/** 第二套：小圆角，高 40。把高度告诉它，点按区域自动补到 48，别的写法一样 */
export function DenseButton({ label, onPress, status, disabled }: ButtonProps) {
  const button = usePressable({ label, onPress, status, disabled, height: 40 });
  return (
    <Pressable {...button.props}>
      <Text>{label}</Text>
    </Pressable>
  );
}

/** 别的能点的控件也用它，例如折叠面板的标题：读屏会念“已展开”“已收起” */
export function AccordionTitle({
  title,
  expanded,
  onPress,
}: {
  title: string;
  expanded: boolean;
  onPress: () => void;
}) {
  const header = usePressable({ label: title, expanded, onPress });
  return (
    <Pressable {...header.props}>
      <Text>{title}</Text>
    </Pressable>
  );
}
