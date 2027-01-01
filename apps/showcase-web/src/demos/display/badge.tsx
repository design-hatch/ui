import { Badge } from "@ui/web/badge";
import { Row, White } from "../../row";

export function BadgeDemo() {
  return (
    <White>
      <div className="flex flex-col gap-4">
        <Row label="圆点">
          <Badge />
          <Badge tone="success" />
          <Badge tone="brand" />
        </Row>
        <Row label="数字">
          <Badge count={3} />
          <Badge count={28} tone="brand" />
          <Badge count={120} />
        </Row>
        <Row label="文字">
          <Badge text="新" />
          <Badge text="内测" tone="brand" />
        </Row>
      </div>
    </White>
  );
}
