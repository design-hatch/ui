import { View } from "react-native";
import { Fab } from "@/components/ui/fab";
import { PlusIcon } from "@/components/ui/icons";
import { Section } from "../../section";

export function FabDemo() {
  return (
    <Section title="悬浮按钮">
      <View className="flex-row items-center gap-6">
        <Fab icon={PlusIcon} label="新建" onPress={() => {}} testID="fab" />
        <Fab icon={PlusIcon} label="新建" extended onPress={() => {}} />
      </View>
      {/* 页面里固定在右下角，离边缘 16 */}
      <View className="h-32 rounded-ui-2xl bg-ui-bg-surface">
        <Fab
          icon={PlusIcon}
          label="新建"
          extended
          onPress={() => {}}
          className="absolute bottom-4 right-4"
        />
      </View>
    </Section>
  );
}
