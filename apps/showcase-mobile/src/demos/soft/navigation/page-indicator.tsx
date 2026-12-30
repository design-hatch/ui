import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { PageIndicator } from "@ui/mobile-soft/page-indicator";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../../section";

/** 5 页以内是圆点，更多时自动换成数字 */
const COUNTS = [3, 5, 12];

export function PageIndicatorDemo() {
  const [index, setIndex] = useState(1);
  return (
    <Section title="分页指示器">
      {COUNTS.map((count) => (
        <View key={count} className="flex-row items-center gap-3">
          <Text className="w-10 text-soft-xs text-soft-text-secondary">{`${count} 页`}</Text>
          <PageIndicator index={index % count} count={count} />
        </View>
      ))}
      <View className="flex-row gap-3">
        <Button
          variant="elevated"
          size="sm"
          label="上一页"
          disabled={index === 0}
          onPress={() => setIndex(index - 1)}
        />
        <Button
          variant="elevated"
          size="sm"
          label="下一页"
          disabled={index === 11}
          onPress={() => setIndex(index + 1)}
        />
      </View>
    </Section>
  );
}
