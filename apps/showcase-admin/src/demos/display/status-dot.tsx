import { StatusDot } from "@/components/ui/status-dot";
import { Row } from "../../row";

export function StatusDotDemo() {
  return (
    <Row label="五种状态">
      <StatusDot tone="success">启用</StatusDot>
      <StatusDot tone="neutral">停用</StatusDot>
      <StatusDot tone="info">进行中</StatusDot>
      <StatusDot tone="warning">待处理</StatusDot>
      <StatusDot tone="error">出错</StatusDot>
    </Row>
  );
}
