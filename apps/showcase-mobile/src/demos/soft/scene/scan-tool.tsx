import { useState } from "react";
import { View } from "react-native";
import { ImageIcon } from "@ui/mobile-soft/icons";
import { ScanTool } from "@ui/mobile-soft/scan-tool";
import { ScanIcon, FlashlightIcon } from "../../../sample-icons";
import { Section } from "../../../section";

export function ScanToolDemo() {
  const [torch, setTorch] = useState(false);
  const [several, setSeveral] = useState(false);
  return (
    <Section title="扫码工具">
      {/* 代替压暗的相机画面 */}
      <View className="overflow-hidden rounded-soft-2xl bg-soft-bg-disabled">
        <View className="flex-row justify-center gap-16 bg-soft-bg-media-overlay p-5">
          <ScanTool
            icon={FlashlightIcon}
            label="手电筒"
            on={torch}
            onPress={() => setTorch(!torch)}
            testID="scan-tool-torch"
          />
          <ScanTool icon={ImageIcon} label="相册" onPress={() => {}} />
        </View>
      </View>
      <View className="overflow-hidden rounded-soft-2xl bg-soft-bg-disabled">
        <View className="flex-row justify-around bg-soft-bg-media-overlay p-5">
          <ScanTool
            icon={FlashlightIcon}
            label="手电筒"
            on={!torch}
            onPress={() => setTorch(!torch)}
          />
          <ScanTool icon={ImageIcon} label="相册" onPress={() => {}} />
          <ScanTool
            icon={ScanIcon}
            label="连续扫"
            on={several}
            onPress={() => setSeveral(!several)}
          />
        </View>
      </View>
    </Section>
  );
}
