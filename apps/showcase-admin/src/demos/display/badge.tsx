import { Badge } from "@/components/ui/badge";
import { Row } from "../../row";

export function BadgeDemo() {
  return (
    <>
      <Row label="要处理">
        <Badge value={3} />
        <Badge value={28} />
        <Badge value={128} />
        <Badge type="dot" />
      </Row>
      <Row label="只说明数量">
        <Badge type="neutral" value={3} />
        <Badge type="neutral" value={128} />
        <Badge type="neutral" value={1284} max={Infinity} />
      </Row>
      <Row label="文字">
        <Badge type="text" value="新" />
      </Row>
    </>
  );
}
