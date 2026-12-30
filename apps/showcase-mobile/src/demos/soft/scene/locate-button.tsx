import { useEffect, useState } from "react";
import { View } from "react-native";
import { LocateButton, type LocateButtonState } from "@ui/mobile-soft/locate-button";
import { SegmentedControl } from "@ui/mobile-soft/segmented-control";
import { Text } from "@ui/mobile-soft/text";
import { toast } from "@ui/mobile-soft/toast";
import { Section } from "../../../section";

const STATES: { state: LocateButtonState; label: string }[] = [
  { state: "default", label: "默认" },
  { state: "active", label: "已在我的位置" },
  { state: "loading", label: "定位中" },
  { state: "denied", label: "无权限" },
];

type Result = "active" | "default" | "denied";
const RESULTS: { value: Result; label: string }[] = [
  { value: "active", label: "定位成功" },
  { value: "default", label: "没有定位到" },
  { value: "denied", label: "没有权限" },
];

export function LocateButtonDemo() {
  const [result, setResult] = useState<Result>("active");
  const [state, setState] = useState<LocateButtonState>("default");
  useEffect(() => {
    if (state !== "loading") return;
    const timer = setTimeout(() => {
      setState(result);
      if (result === "default") toast.error("没有定位到，请再试一次");
    }, 1500);
    return () => clearTimeout(timer);
  }, [state, result]);

  return (
    <Section title="定位按钮">
      <View className="flex-row">
        {STATES.map((each) => (
          <View key={each.state} className="flex-1 items-center gap-2">
            <LocateButton state={each.state} onPress={() => {}} />
            <Text className="text-soft-xs text-soft-text-secondary">{each.label}</Text>
          </View>
        ))}
      </View>
      <SegmentedControl
        items={RESULTS}
        value={result}
        onValueChange={(next) => {
          setResult(next);
          setState("default");
        }}
      />
      <View className="flex-row items-center gap-3">
        <LocateButton
          state={state}
          onPress={() =>
            state === "denied" ? toast.text("这时打开权限说明") : setState("loading")
          }
          testID="locate-button"
        />
        <Text className="flex-1 text-soft-xs text-soft-text-secondary">
          点了定位 1.5 秒，再出结果
        </Text>
      </View>
    </Section>
  );
}
