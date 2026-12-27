import { Divider } from "@/components/ui/divider";
import { Row } from "../row";

export function DividerDemo() {
  return (
    <div className="flex max-w-140 flex-col gap-4 rounded-ui-xl bg-ui-bg-surface p-6 shadow-ui-sm">
      <Row label="通栏">
        <Divider className="flex-1" />
      </Row>
      <Row label="缩进">
        <div className="flex-1">
          <Divider inset />
        </div>
      </Row>
      <Row label="带文字">
        <Divider className="flex-1">或</Divider>
      </Row>
      <Row label="竖线">
        <span className="text-ui-sm">撤销</span>
        <Divider orientation="vertical" />
        <span className="text-ui-sm">加粗</span>
      </Row>
      <Row label="菜单、浮层里">
        <Divider on="floating" className="flex-1" />
      </Row>
    </div>
  );
}
