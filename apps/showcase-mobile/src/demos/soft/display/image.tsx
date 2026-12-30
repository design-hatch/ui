import { useEffect, useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { Image, type ImageRatio } from "@ui/mobile-soft/image";
import { Text } from "@ui/mobile-soft/text";
import { BROKEN_IMAGE, SAMPLE_IMAGE } from "../../../sample-image";
import { Section } from "../../../section";

/** 高都是 160 时的宽，同设计稿 */
const RATIOS: [ImageRatio, string][] = [
  ["1:1", "w-40"],
  ["4:3", "w-[213px]"],
  ["16:9", "w-[284px]"],
];

export function ImageDemo() {
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setWaiting(false), 1500);
    return () => clearTimeout(timer);
  }, [waiting]);
  return (
    <Section title="图片">
      {RATIOS.map(([ratio, width]) => (
        <View key={ratio} className="gap-2">
          <Text className="text-soft-xs text-soft-text-secondary">
            {`${ratio}：已加载、加载中、加载失败`}
          </Text>
          <Image ratio={ratio} source={SAMPLE_IMAGE} className={width} />
          <View className="flex-row gap-3">
            <Image ratio={ratio} source={null} accessibilityLabel="示例图片" className="flex-1" />
            <Image
              ratio={ratio}
              source={BROKEN_IMAGE}
              accessibilityLabel="示例图片"
              className="flex-1"
            />
          </View>
        </View>
      ))}
      <View className="flex-row items-center gap-3">
        <Image
          ratio="1:1"
          source={waiting ? null : SAMPLE_IMAGE}
          accessibilityLabel="示例图片"
          className="w-24"
        />
        <Button
          variant="elevated"
          size="sm"
          label="等 1.5 秒再显示"
          disabled={waiting}
          onPress={() => setWaiting(true)}
        />
      </View>
    </Section>
  );
}
