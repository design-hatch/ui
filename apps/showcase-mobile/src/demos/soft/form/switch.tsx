import { useEffect, useState } from "react";
import { View } from "react-native";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { Switch } from "@ui/mobile-soft/switch";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../../section";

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
  return (
    <Switch label="等结果" value={on} loading={loading} onValueChange={() => setLoading(true)} />
  );
}

export function SwitchDemo() {
  const [on, setOn] = useState(true);
  return (
    <Section title="开关">
      <ListGroup>
        <ListItem
          title="立即生效"
          trailing={<Switch label="立即生效" value={on} onValueChange={setOn} />}
        />
        <ListItem title="要等结果" trailing={<SlowSwitch />} />
      </ListGroup>
      {[false, true].map((value) => (
        <View key={String(value)} className="flex-row items-center gap-4">
          <Text className="w-6 text-soft-xs text-soft-text-secondary">{value ? "开" : "关"}</Text>
          <Switch label="默认" value={value} />
          <Switch label="禁用" value={value} disabled />
          <Switch label="加载" value={value} loading />
        </View>
      ))}
    </Section>
  );
}
