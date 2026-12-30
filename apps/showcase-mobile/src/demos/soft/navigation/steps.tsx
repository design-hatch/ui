import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { Steps } from "@ui/mobile-soft/steps";
import { Section } from "../../../section";

const ITEMS = ["填写资料", "验证身份", "确认信息", "完成"].map((title) => ({
  title,
  description: "补充说明",
}));

export function StepsDemo() {
  const [current, setCurrent] = useState(1);
  const [error, setError] = useState(false);
  const go = (next: number) => {
    setCurrent(next);
    setError(false);
  };
  return (
    <Section title="步骤条">
      <View className="flex-row flex-wrap gap-2">
        <Button
          variant="elevated"
          label="上一步"
          disabled={current === 0}
          onPress={() => go(current - 1)}
        />
        <Button
          variant="elevated"
          label="下一步"
          disabled={current === ITEMS.length}
          onPress={() => go(current + 1)}
        />
        <Button
          variant="elevated"
          label={error ? "恢复" : "出错"}
          disabled={current === ITEMS.length}
          onPress={() => setError(!error)}
        />
      </View>
      <View className="gap-8 pt-3">
        <Steps items={ITEMS} current={current} error={error} />
        <Steps variant="compact" items={ITEMS} current={current} />
        <Steps variant="compact" items={ITEMS.slice(0, 2)} current={Math.min(current, 1)} />
        <Steps variant="vertical" items={ITEMS} current={current} error={error} />
      </View>
    </Section>
  );
}
