import { Badge } from "@/components/ui/badge";
import { contentSelected } from "@/components/ui/lib";
import { Row } from "../../row";

export function BadgeDemo() {
  return (
    <>
      <Row label="数字">
        <Badge value={3} />
        <Badge value={12} />
        <Badge value={120} />
        <Badge value={1200} max={999} />
        <span className="text-ui-sm text-ui-text-secondary">是 0 时不显示</span>
        <Badge value={0} />
      </Row>
      <Row label="圆点">
        <Badge type="dot" />
      </Row>
      <Row label="文字">
        <Badge type="text" value="新" />
        <Badge type="text" value="测试版" />
      </Row>
      <Row label="中性数字">
        <Badge type="muted" value={3} />
        <Badge type="muted" value={0} />
        <Badge type="muted" value={12480} max={Infinity} />
      </Row>
      <Row label="选中的行里">
        <div
          data-picked
          className={`flex h-8 w-60 items-center gap-2 rounded-ui-md px-2 text-ui-sm ${contentSelected}`}
        >
          <span className="flex-1">收件箱</span>
          <Badge type="muted" value={12} />
          <Badge value={3} />
        </div>
      </Row>
    </>
  );
}
