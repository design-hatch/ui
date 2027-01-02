import { useState } from "react";
import { Button } from "@ui/admin/button";
import { ProgressBar } from "@ui/admin/progress-bar";
import { Row } from "../../row";

const STATES = [
  { state: "running", label: "正在导出" },
  { state: "success", label: "导出完成" },
  { state: "error", label: "导出失败" },
] as const;

export function ProgressBarDemo() {
  const [value, setValue] = useState(64);
  return (
    <>
      <Row label="细条">
        {STATES.map((item) => (
          <ProgressBar key={item.state} hideLabel {...item} value={value} className="w-80" />
        ))}
      </Row>
      <Row label="带说明">
        {STATES.map((item) => (
          <ProgressBar key={item.state} {...item} value={value} className="w-80" />
        ))}
      </Row>
      <Row label="右边写别的">
        <ProgressBar
          label="正在上传"
          value={value}
          detail={`${Math.round(value * 0.77)} / 77 MB`}
          className="w-80"
        />
        <ProgressBar
          label="上传失败"
          state="error"
          value={value}
          result="网络断开了"
          className="w-80"
        />
      </Row>
      <Row label="分段">
        <ProgressBar hideLabel label="第 1 步，共 3 步" segments={3} value={33} className="w-60" />
        <ProgressBar hideLabel label="中" segments={3} value={67} tone="warning" className="w-60" />
      </Row>
      <Row label="改进度">
        <Button variant="outline" onClick={() => setValue(Math.max(0, value - 16))}>
          减 16
        </Button>
        <Button variant="outline" onClick={() => setValue(Math.min(100, value + 16))}>
          加 16
        </Button>
      </Row>
    </>
  );
}
