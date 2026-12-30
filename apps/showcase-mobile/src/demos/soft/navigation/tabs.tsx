import { useState } from "react";
import { View } from "react-native";
import { Tabs } from "@ui/mobile-soft/tabs";
import { Section } from "../../../section";

const FEW = [
  { value: "1", label: "全部" },
  { value: "2", label: "进行中" },
  { value: "3", label: "已完成" },
];
const MANY = ["推荐", "最近使用", "我的收藏", "共享给我", "已归档", "回收站", "全部文件"].map(
  (label) => ({ value: label, label }),
);

export function TabsDemo() {
  const [few, setFew] = useState("1");
  const [counted, setCounted] = useState("2");
  const [many, setMany] = useState("推荐");
  const [middle, setMiddle] = useState("已归档");
  return (
    <Section title="标签页">
      {/* 左右铺满屏幕 */}
      <View className="-mx-4 gap-3">
        <Tabs items={FEW} value={few} onValueChange={setFew} />
        <Tabs
          items={[
            { value: "1", label: "全部", count: 24 },
            { value: "2", label: "未读", count: 12 },
            { value: "3", label: "已读", count: 12 },
            { value: "4", label: "禁用", count: 0, disabled: true },
          ]}
          value={counted}
          onValueChange={setCounted}
        />
        <Tabs items={MANY} value={many} onValueChange={setMany} />
        {/* 一开始选中的在屏幕外面 */}
        <Tabs items={MANY} value={middle} onValueChange={setMiddle} />
      </View>
    </Section>
  );
}
