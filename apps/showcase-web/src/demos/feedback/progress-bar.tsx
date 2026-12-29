import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";

export function ProgressBarDemo() {
  const [value, setValue] = useState(60);
  useEffect(() => {
    if (value >= 100) return;
    const timer = setTimeout(() => setValue((now) => Math.min(100, now + 8)), 400);
    return () => clearTimeout(timer);
  }, [value]);
  const done = value >= 100;
  return (
    <div className="grid grid-cols-1 items-start gap-8 ui-tablet:grid-cols-2 ui-desktop:grid-cols-3">
      <ProgressBar label="正在上传 3 个文件" value={60} />
      <ProgressBar label="已上传 3 个文件" value={100} state="success" />
      <ProgressBar label="共 3 个文件" value={60} state="error" result="上传失败" />
      <ProgressBar
        label="正在把“2026 年第四季度复盘”里的全部内容导出成一个文件，完成前请不要关闭页面"
        value={0}
      />
      <div className="flex flex-col items-start gap-4">
        <ProgressBar
          label={done ? "已导出" : "正在导出"}
          value={value}
          state={done ? "success" : "running"}
        />
        <Button size="md" variant="elevated" onClick={() => setValue(0)}>
          重新开始
        </Button>
      </div>
    </div>
  );
}
