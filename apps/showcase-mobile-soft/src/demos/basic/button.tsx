import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Button, type ButtonVariant } from "@ui/mobile-soft/button";
import { CheckIcon, RefreshIcon } from "@ui/mobile-soft/icons";
import { toast } from "@ui/mobile-soft/toast";
import { Section } from "../../section";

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
          <Button variant={variant} label="加载" loading />
          <Button variant={variant} label="禁用" disabled />
          <Button variant={variant} label="小" size="sm" onPress={() => {}} />
        </View>
      ))}
      {/* 做完、没成功不是按钮的状态，换类型、图标和文字拼出来 */}
      <Button
        variant="secondary"
        icon={CheckIcon}
        label="已报名"
        onPress={() => toast.text("可以看凭证或取消")}
      />
      <Button variant="danger" icon={RefreshIcon} label="没成功，点这里重试" onPress={() => {}} />
      <Submit />
      <Button
        label="用类名定制"
        onPress={() => {}}
        classNames={{ box: "min-h-16 px-8", shape: "rounded-soft-md", label: "text-soft-xl" }}
      />
    </Section>
  );
}

/** 报名走到哪一步，每一步按钮上写什么、画成什么样。按钮只认加载，其余是这一页自己定的 */
const STEPS = {
  idle: { label: "报名，第一次会没成功" },
  loading: { label: "正在报名", loading: true },
  done: { label: "已报名", variant: "secondary", icon: CheckIcon },
  failed: { label: "没成功，点这里重试", variant: "danger", icon: RefreshIcon },
} as const;

/** 完整走一遍：报名、没成功、重试、已报名，过 2 秒变回去 */
function Submit() {
  const [step, setStep] = useState<keyof typeof STEPS>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const submit = () => {
    if (step === "done") return;
    const result = step === "failed" ? "done" : "failed";
    setStep("loading");
    timer.current = setTimeout(() => {
      setStep(result);
      if (result === "done") timer.current = setTimeout(() => setStep("idle"), 2000);
    }, 1500);
  };
  return <Button {...STEPS[step]} onPress={submit} />;
}
