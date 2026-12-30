import { type ReactNode, useState } from "react";
import { View } from "react-native";
import { Stepper } from "@ui/mobile-soft/stepper";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../../section";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text className="shrink text-soft-md text-soft-text-secondary">{label}</Text>
      {children}
    </View>
  );
}

export function StepperDemo() {
  const [value, setValue] = useState(2);
  const [low, setLow] = useState(0);
  const [high, setHigh] = useState(99);
  const [large, setLarge] = useState(1200);
  return (
    <Section title="数字步进器">
      <Row label={`当前 ${value}`}>
        <Stepper label="数量" value={value} onChange={setValue} testID="stepper" />
      </Row>
      <Row label="已到下限">
        <Stepper label="数量" value={low} onChange={setLow} />
      </Row>
      <Row label="已到上限">
        <Stepper label="数量" value={high} onChange={setHigh} />
      </Row>
      <Row label="禁用">
        <Stepper label="数量" value={2} disabled />
      </Row>
      <Row label="一次加 50，最多 100000">
        <Stepper label="数量" value={large} onChange={setLarge} step={50} max={100000} />
      </Row>
    </Section>
  );
}
