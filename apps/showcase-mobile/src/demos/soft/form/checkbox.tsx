import { useState } from "react";
import { View } from "react-native";
import { Checkbox, type CheckboxValue } from "@ui/mobile-soft/checkbox";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../../section";

const OPTIONS = ["选项一", "选项二", "选项三"];
const VALUES: [CheckboxValue, string][] = [
  [false, "未选"],
  [true, "已选"],
  ["mixed", "部分选中"],
];

export function CheckboxDemo() {
  const [chosen, setChosen] = useState([OPTIONS[0]]);
  const [agreed, setAgreed] = useState(false);
  const all = chosen.length === OPTIONS.length ? true : chosen.length > 0 ? "mixed" : false;
  return (
    <Section title="复选">
      <View>
        <Checkbox
          label="全选"
          value={all}
          onValueChange={(value) => setChosen(value ? OPTIONS : [])}
          testID="checkbox-all"
        />
        {OPTIONS.map((option) => (
          <Checkbox
            key={option}
            label={option}
            value={chosen.includes(option)}
            onValueChange={(value) =>
              setChosen(value ? [...chosen, option] : chosen.filter((other) => other !== option))
            }
            className="ml-9"
          />
        ))}
      </View>
      {/* 三种选中各看禁用和错误 */}
      {VALUES.map(([value, label]) => (
        <View key={label} className="flex-row">
          <Checkbox label={`${label}，禁用`} value={value} disabled className="flex-1" />
          <Checkbox label={`${label}，错误`} value={value} error className="flex-1" />
        </View>
      ))}
      {/* 同意条款：小一号，后面接别的文字 */}
      <View className="flex-row items-center">
        <Checkbox size="md" label="我已阅读并同意" value={agreed} onValueChange={setAgreed} />
        <Text className="text-soft-md text-soft-text-primary">后面的条款</Text>
      </View>
      <Checkbox
        label="文字很长放不下时会换行，这一行跟着长高，框停在中间"
        value={agreed}
        onValueChange={setAgreed}
      />
    </Section>
  );
}
