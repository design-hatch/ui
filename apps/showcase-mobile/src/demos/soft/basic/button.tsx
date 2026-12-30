import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Button, type ButtonStatus, type ButtonVariant } from "@ui/mobile-soft/button";
import { toast } from "@ui/mobile-soft/toast";
import { Section } from "../../../section";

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
      <Button label="已报名" status="done" onPress={() => toast.text("可以看凭证或取消")} />
      <Button label="没成功，点这里重试" status="failed" onPress={() => {}} />
      <Submit />
      <Button
        label="用类名定制"
        onPress={() => {}}
        classNames={{ box: "min-h-16 px-8", shape: "rounded-soft-md", label: "text-soft-xl" }}
      />
    </Section>
  );
}

const LABELS: Record<ButtonStatus, string> = {
  idle: "报名，第一次会没成功",
  loading: "正在报名",
  done: "已报名",
  failed: "没成功，点这里重试",
};

/** 完整走一遍：报名、没成功、重试、已报名，过 2 秒变回去 */
function Submit() {
  const [status, setStatus] = useState<ButtonStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const submit = () => {
    const result = status === "failed" ? "done" : "failed";
    setStatus("loading");
    timer.current = setTimeout(() => {
      setStatus(result);
      if (result === "done") timer.current = setTimeout(() => setStatus("idle"), 2000);
    }, 1500);
  };
  return (
    <Button
      label={LABELS[status]}
      status={status}
      onPress={status === "done" ? undefined : submit}
    />
  );
}
