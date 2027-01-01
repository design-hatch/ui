import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { EllipsisIcon } from "@ui/mobile-soft/icons";
import { ProgressRing } from "@ui/mobile-soft/progress-ring";
import { Section } from "../../section";

export function ProgressRingDemo() {
  const [value, setValue] = useState(60);
  const state = value < 100 ? "running" : "success";
  return (
    <Section title="环形进度">
      <View className="flex-row flex-wrap items-center gap-4">
        <ProgressRing value={value} state={state} />
        <ProgressRing value={100} state="success" />
        <ProgressRing value={60} state="error" />
        <ProgressRing size={44} value={value} state={state} />
        <ProgressRing size={36} value={0} icon={EllipsisIcon} />
      </View>
      <View className="flex-row gap-2">
        <Button
          variant="elevated"
          size="sm"
          label="加 20%"
          disabled={value >= 100}
          onPress={() => setValue(value + 20)}
        />
        <Button variant="elevated" size="sm" label="从头开始" onPress={() => setValue(0)} />
      </View>
    </Section>
  );
}
