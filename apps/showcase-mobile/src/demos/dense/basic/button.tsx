import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import {
  Button,
  type ButtonSize,
  type ButtonStatus,
  type ButtonVariant,
} from "@ui/mobile-dense/button";
import { ChevronRightIcon } from "@ui/mobile-dense/icons";
import { CalendarIcon } from "../../../sample-icons";
import { Section } from "../../../section";

const VARIANTS: [ButtonVariant, string][] = [
  ["primary", "主要"],
  ["secondary", "次要"],
  ["ghost", "文字"],
  ["danger", "危险"],
  ["danger-solid", "确认危险"],
];
const SIZES: [ButtonSize, string][] = [
  ["lg", "大"],
  ["md", "中"],
  ["sm", "小"],
];

export function ButtonDemo() {
  const [following, setFollowing] = useState(false);
  return (
    <>
      <Section title="按钮">
        {VARIANTS.map(([variant, label]) => (
          <View key={variant} className="flex-row flex-wrap items-center gap-2">
            <Button variant={variant} label={label} onPress={() => {}} />
            <Button variant={variant} label="加载" status="loading" />
            <Button variant={variant} label="禁用" disabled />
            <Button variant={variant} label="小" size="sm" onPress={() => {}} />
          </View>
        ))}
        <View className="flex-row flex-wrap items-center gap-2">
          {SIZES.map(([size, label]) => (
            <Button key={size} size={size} label={label} icon={CalendarIcon} onPress={() => {}} />
          ))}
          <Button variant="ghost" label="全部" trailingIcon={ChevronRightIcon} onPress={() => {}} />
        </View>
        <View className="flex-row flex-wrap items-center gap-2">
          <Button label="已报名" status="done" />
          <Button label="重试" status="failed" onPress={() => {}} />
        </View>
        <Submit />
      </Section>
      <Section title="用 classNames 改局部的样子">
        <Button
          variant="secondary"
          label={following ? "已关注" : "关注"}
          onPress={() => setFollowing(!following)}
          className="self-start"
          classNames={{
            box: "min-h-dense-control-xl px-8",
            shape: "rounded-full",
            background: following
              ? "border-dense-border-default bg-dense-bg-sunken"
              : "border-dense-border-selected bg-dense-bg-selected",
            label: following
              ? "font-dense-regular text-dense-text-secondary"
              : "font-dense-semibold text-dense-lg text-dense-brand-text",
          }}
        />
      </Section>
    </>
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
      size="lg"
      label={LABELS[status]}
      status={status}
      onPress={status === "done" ? undefined : submit}
    />
  );
}
