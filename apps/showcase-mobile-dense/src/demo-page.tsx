import { useRouter } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSides } from "@ui/mobile-dense/use-sides";
import { Gallery } from "./gallery";
import { Header } from "./header";

/** 组件示例的页面：一整类，或者单独一个 */
export function DemoPage({ title, names }: { title: string; names: readonly string[] }) {
  const router = useRouter();
  return (
    <View className="flex-1 bg-dense-bg-page">
      <Header title={title} onBack={router.back} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ ...useSides(), paddingBottom: 48 }}
      >
        <Gallery names={names} />
      </ScrollView>
    </View>
  );
}
