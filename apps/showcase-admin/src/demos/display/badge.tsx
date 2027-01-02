import { Badge } from "@ui/admin/badge";
import { Row } from "../../row";

export function BadgeDemo() {
  return (
    <>
      <Row label="要处理">
        <Badge count={3} />
        <Badge count={28} />
        <Badge count={128} />
        <Badge />
      </Row>
      <Row label="只说明数量">
        <Badge tone="neutral" count={3} />
        <Badge tone="neutral" count={128} />
        <Badge tone="neutral" count={1284} max={Infinity} />
      </Row>
      <Row label="文字">
        <Badge tone="brand" text="新" />
      </Row>
    </>
  );
}
