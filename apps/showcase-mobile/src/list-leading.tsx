import { View } from "react-native";
import { ImageIcon } from "@ui/mobile-soft/icons";
import { useColor } from "@ui/mobile-soft/lib";
import { Text } from "@ui/mobile-soft/text";

/** 放进列表项前面的一个字，和头像一样大，禁用时变灰 */
export function Initial({ text, disabled = false }: { text: string; disabled?: boolean }) {
  return (
    <View
      // 只是装饰，是谁看标题。读屏跳过，不然每一行都要先念这个字
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={`h-10 w-10 items-center justify-center rounded-soft-full ${
        disabled ? "bg-soft-bg-disabled" : "bg-soft-brand-muted"
      }`}
    >
      <Text
        className={`text-soft-md font-semibold ${
          disabled ? "text-soft-text-disabled" : "text-soft-brand-text"
        }`}
      >
        {text}
      </Text>
    </View>
  );
}

/** 放进列表项前面的小图，还没有图片时的占位 */
export function Thumbnail() {
  const color = useColor("text-tertiary");
  return (
    <View className="h-10 w-10 items-center justify-center rounded-soft-lg bg-soft-bg-sunken">
      <ImageIcon size={20} color={color} />
    </View>
  );
}
