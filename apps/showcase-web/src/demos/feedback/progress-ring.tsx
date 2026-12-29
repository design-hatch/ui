import { ProgressRing } from "@/components/ui/progress-ring";
import { Row } from "../../row";

export function ProgressRingDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Row label="进行中">
        <ProgressRing label="正在导出" value={0} />
        <ProgressRing label="正在导出" value={60} />
        <ProgressRing label="正在导出" value={99.8} />
      </Row>
      <Row label="完成">
        <ProgressRing label="已导出" value={100} state="success" />
      </Row>
      <Row label="失败">
        <ProgressRing label="没有导出成功" value={60} state="error" />
      </Row>
    </div>
  );
}
