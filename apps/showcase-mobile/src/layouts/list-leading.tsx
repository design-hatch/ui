import { View } from "react-native";
import { ImageIcon } from "@ui/mobile/icons";
import { useColor } from "@ui/mobile/lib";
import { Text } from "@ui/mobile/text";

/** 放进列表项前面的一个字，和头像一样大 */
export function Initial({ text }: { text: string }) {
  return (
    <View className="h-10 w-10 items-center justify-center rounded-ui-full bg-ui-brand-muted">
      <Text className="text-ui-md font-semibold text-ui-brand-text">{text}</Text>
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
