import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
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
