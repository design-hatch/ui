import { useState } from "react";
import { Button } from "@ui/admin/button";
import { ProgressRing } from "@ui/admin/progress-ring";
import { Row } from "../../row";

export function ProgressRingDemo() {
  const [value, setValue] = useState(64);
  return (
    <>
      <Row label="三种状态">
        <ProgressRing label="正在导出" value={value} />
        <ProgressRing label="导出完成" state="success" value={value} />
        <ProgressRing label="导出失败" state="error" value={value} />
      </Row>
      <Row label="改大小">
        <ProgressRing label="正在导出" value={value} className="size-20" />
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
