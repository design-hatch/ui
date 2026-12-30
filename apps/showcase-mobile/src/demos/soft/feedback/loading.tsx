import { useEffect, useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { Loading, type LoadingType } from "@ui/mobile-soft/loading";
import { Section } from "../../../section";

export function LoadingDemo() {
  const [running, setRunning] = useState<{ type: LoadingType; time: number } | null>(null);
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setRunning(null), running.time);
    return () => clearTimeout(timer);
  }, [running]);
  return (
    <Section title="加载">
      <Loading />
      <Loading type="page" />
      <View className="flex-row flex-wrap gap-2">
        <Button
          variant="elevated"
          label="遮挡操作"
          disabled={running !== null}
          onPress={() => setRunning({ type: "overlay", time: 4000 })}
        />
        {/* 不到 1 秒就好的，不应该看到转圈 */}
        <Button
          variant="elevated"
          label="很快就好"
          disabled={running !== null}
          onPress={() => setRunning({ type: "overlay", time: 800 })}
        />
      </View>
      <Loading type="overlay" visible={running?.type === "overlay"} label="正在提交…" />
    </Section>
  );
}
