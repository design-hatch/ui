import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { ProgressBar } from "@ui/mobile-soft/progress-bar";
import { Section } from "../../../section";

export function ProgressBarDemo() {
  const [value, setValue] = useState(60);
  return (
    <Section title="进度条">
      <ProgressBar
        label={value < 100 ? "正在上传 3 个文件" : "已上传 3 个文件"}
        value={value}
        state={value < 100 ? "running" : "success"}
      />
      <View className="flex-row gap-2">
        <Button
          variant="elevated"
          size="sm"
          label="加 20%"
          disabled={value >= 100}
          onPress={() => setValue(value + 20)}
        />
        <Button variant="elevated" size="sm" label="从头开始" onPress={() => setValue(0)} />
      </View>
      <ProgressBar label="正在整理" value={35} detail="35 / 100 张" />
      <ProgressBar label="已上传 3 个文件" value={100} state="success" />
      <ProgressBar label="共 3 个文件" value={60} state="error" result="上传失败" />
    </Section>
  );
}
