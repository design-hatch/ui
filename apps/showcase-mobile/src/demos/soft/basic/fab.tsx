import { View } from "react-native";
import { Fab } from "@ui/mobile-soft/fab";
import { PlusIcon } from "@ui/mobile-soft/icons";
import { Section } from "../../../section";

export function FabDemo() {
  return (
    <Section title="悬浮按钮">
      <View className="flex-row items-center gap-6">
        <Fab icon={PlusIcon} label="新建" onPress={() => {}} testID="fab" />
        <Fab icon={PlusIcon} label="新建" extended onPress={() => {}} />
      </View>
      {/* 页面里固定在右下角，离边缘 16 */}
      <View className="h-32 rounded-soft-2xl bg-soft-bg-surface">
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
