import { Divider } from "@ui/desktop/divider";
import { Row } from "../../row";

export function DividerDemo() {
  return (
    <div className="flex max-w-140 flex-col gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
      <Row label="通栏">
        <div className="flex-1 py-4">
          <Divider />
        </div>
      </Row>
      <Row label="缩进">
        <div className="flex-1 py-4">
          <Divider inset={40} />
        </div>
      </Row>
      <Row label="带文字">
        <div className="flex-1 py-2">
          <Divider>或</Divider>
        </div>
      </Row>
      <Row label="竖线">
        <div className="flex h-8 items-center gap-3 text-ui-sm">
          撤销
          <Divider orientation="vertical" />
          加粗
        </div>
      </Row>
      <Row label="菜单、浮层里">
        <div className="ground-ui-raised flex-1 py-4">
          <Divider />
        </div>
      </Row>
    </div>
  );
}
