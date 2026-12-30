import { useState } from "react";
import { Slider, type SliderRange } from "@ui/mobile-soft/slider";
import { Section } from "../../../section";

export function SliderDemo() {
  const [value, setValue] = useState(40);
  const [level, setLevel] = useState(2);
  const [range, setRange] = useState<SliderRange>([20, 60]);
  return (
    <Section title="滑块">
      <Slider label="单值" value={value} onValueChange={setValue} testID="slider" />
      <Slider
        label="格子很大，松手后停到最近的一格"
        min={1}
        max={5}
        value={level}
        onValueChange={setLevel}
        formatValue={(at) => `${at} 档`}
      />
      <Slider
        label="范围"
        step={5}
        value={range}
        onValueChange={setRange}
        formatValue={([from, to]) => `${from}–${to} 公里`}
        testID="slider-range"
      />
      <Slider
        label="标签是小标题"
        heading
        value={value}
        onValueChange={setValue}
        formatValue={(at) => `${at} 公里以内`}
      />
      <Slider label="单值，禁用" value={40} disabled />
      <Slider label="范围，禁用" value={[20, 60]} disabled />
    </Section>
  );
}
