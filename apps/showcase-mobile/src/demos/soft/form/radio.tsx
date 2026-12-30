import { useState } from "react";
import { View } from "react-native";
import { Radio } from "@ui/mobile-soft/radio";
import { Section } from "../../../section";

const OPTIONS = ["选项一", "选项二", "选项三"];

export function RadioDemo() {
  const [chosen, setChosen] = useState(OPTIONS[0]);
  return (
    <Section title="单选">
      <View accessibilityRole="radiogroup">
        {OPTIONS.map((option) => (
          <Radio
            key={option}
            label={option}
            selected={option === chosen}
            onPress={() => setChosen(option)}
          />
        ))}
      </View>
      {[false, true].map((selected) => (
        <View key={String(selected)} className="flex-row">
          <Radio
            label={selected ? "已选，禁用" : "未选，禁用"}
            selected={selected}
            disabled
            className="flex-1"
          />
          <Radio
            label={selected ? "已选，错误" : "未选，错误"}
            selected={selected}
            error
            className="flex-1"
          />
        </View>
      ))}
    </Section>
  );
}
