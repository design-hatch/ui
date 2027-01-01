import { View } from "react-native";
import { ImageIcon } from "@ui/mobile/icons";
import { useColor } from "@ui/mobile/lib";
import { Text } from "@ui/mobile/text";

/** 放进列表项前面的一个字，和头像一样大，禁用时变灰 */
export function Initial({ text, disabled = false }: { text: string; disabled?: boolean }) {
  return (
    <View
      className={`h-10 w-10 items-center justify-center rounded-ui-full ${
        disabled ? "bg-ui-bg-disabled" : "bg-ui-brand-muted"
      }`}
    >
      <Text
        className={`text-ui-md font-semibold ${
          disabled ? "text-ui-text-disabled" : "text-ui-brand-text"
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
    <View className="h-10 w-10 items-center justify-center rounded-ui-lg bg-ui-bg-sunken">
      <ImageIcon size={20} color={color} />
    </View>
  );
}
