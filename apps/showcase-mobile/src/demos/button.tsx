import { View } from "react-native";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { Section } from "../section";

const VARIANTS: [ButtonVariant, string][] = [
  ["primary", "主要"],
  ["secondary", "次要"],
  ["elevated", "白底"],
  ["ghost", "文字"],
  ["danger", "危险"],
  ["danger-solid", "确认危险"],
];

export function ButtonDemo() {
  return (
    <Section title="按钮">
      {VARIANTS.map(([variant, label]) => (
        <View key={variant} className="flex-row flex-wrap items-center gap-2">
          <Button variant={variant} label={label} onPress={() => {}} />
          <Button variant={variant} label="加载" status="loading" />
          <Button variant={variant} label="禁用" disabled />
          <Button variant={variant} label="小" size="sm" onPress={() => {}} />
        </View>
      ))}
      <Button label="已报名" status="done" />
      <Button label="没成功，点这里重试" status="failed" onPress={() => {}} />
    </Section>
  );
}
