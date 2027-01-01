import { useState } from "react";
import { Button } from "@ui/admin/button";
import { Progress } from "@ui/admin/progress";
import { Row } from "../../row";

const STATES = [
  { state: "active", label: "正在导出" },
  { state: "success", label: "导出完成" },
  { state: "error", label: "导出失败" },
] as const;

export function ProgressDemo() {
  const [value, setValue] = useState(64);
  return (
    <>
      <Row label="细条">
        {STATES.map((item) => (
          <Progress key={item.state} {...item} value={value} className="w-80" />
        ))}
      </Row>
      <Row label="带说明">
        {STATES.map((item) => (
          <Progress key={item.state} type="labeled" {...item} value={value} className="w-80" />
        ))}
      </Row>
      <Row label="环形">
        {STATES.map((item) => (
          <Progress key={item.state} type="ring" {...item} value={value} />
        ))}
      </Row>
      <Row label="分段">
        <Progress label="第 1 步，共 3 步" segments={3} value={33} className="w-60" />
        <Progress label="中" segments={3} value={67} tone="warning" className="w-60" />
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
