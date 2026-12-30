import type { ComponentProps } from "react";
import { Text as RNText } from "react-native";
import { useAnnounce } from "../src/announce";
import { setTextComponents, Text } from "../src/text";

// 用法示例，只做类型检查，不打进包。

/** 应用自己的 Text，收到的都原样传下去 */
function AppText(props: ComponentProps<typeof RNText>) {
  return <RNText {...props} />;
}

/** 应用启动时登记一次，几套组件库里的文字都换成它 */
export function start() {
  setTextComponents({ Text: AppText });
}

/** 组件库里没做成的原因：出现时念一遍，字怎么画各套自己写 */
export function ErrorNote({ text }: { text: string }) {
  useAnnounce(text);
  return <Text>{text}</Text>;
}
