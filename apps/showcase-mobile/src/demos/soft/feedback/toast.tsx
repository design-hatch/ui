import { useRef, useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { toast, type ToastTask } from "@ui/mobile-soft/toast";
import { Section } from "../../../section";

export function ToastDemo() {
  const task = useRef<ToastTask | null>(null);
  const [uploading, setUploading] = useState(false);
  const finish = (end: (task: ToastTask) => void) => {
    if (task.current) end(task.current);
    task.current = null;
    setUploading(false);
  };
  return (
    <Section title="轻提示">
      <View className="flex-row flex-wrap gap-2">
        <Button variant="elevated" label="纯文字" onPress={() => toast.text("已复制")} />
        <Button variant="elevated" label="成功" onPress={() => toast.success("已保存")} />
        <Button variant="elevated" label="失败" onPress={() => toast.error("保存失败，请重试")} />
        <Button
          variant="elevated"
          label="最长 18 个字"
          onPress={() => toast.success("已把选中的文件都移动到共享文件夹里了")}
        />
      </View>
      <View className="flex-row flex-wrap gap-2">
        <Button
          variant="elevated"
          label="开始上传"
          disabled={uploading}
          onPress={() => {
            task.current = toast.loading("正在上传…");
            setUploading(true);
          }}
        />
        <Button
          variant="elevated"
          label="上传好了"
          disabled={!uploading}
          onPress={() => finish((current) => current.success("已上传 3 个文件"))}
        />
        <Button
          variant="elevated"
          label="上传失败"
          disabled={!uploading}
          onPress={() => finish((current) => current.error("上传失败，请重试"))}
        />
      </View>
    </Section>
  );
}
