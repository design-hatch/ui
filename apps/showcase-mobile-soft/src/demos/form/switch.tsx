import { useEffect, useState } from "react";
import { View } from "react-native";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { Switch } from "@ui/mobile-soft/switch";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../section";

/** 点了先等 1.5 秒，再切换过去 */
function SlowSwitch() {
  const [on, setOn] = useState(false);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => {
      setOn((value) => !value);
      setLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, [loading]);
  return <Switch value={on} loading={loading} onValueChange={() => setLoading(true)} />;
}

export function SwitchDemo() {
  const [on, setOn] = useState(true);
  return (
    <Section title="开关">
      <ListGroup>
        <ListItem title="立即生效" trailing={<Switch value={on} onValueChange={setOn} />} />
        <ListItem title="要等结果" trailing={<SlowSwitch />} />
      </ListGroup>
      {[false, true].map((value) => (
        <View key={String(value)} className="flex-row items-center gap-4">
          <Text className="w-6 text-soft-xs text-soft-text-secondary">{value ? "开" : "关"}</Text>
          <Switch value={value} />
          <Switch value={value} disabled />
          <Switch value={value} loading />
        </View>
      ))}
    </Section>
  );
}
