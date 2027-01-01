import { Badge } from "@ui/desktop/badge";
import { ListRow, ListTitle } from "@ui/desktop/list-item";
import { Row } from "../../row";

export function BadgeDemo() {
  return (
    <>
      <Row label="数字">
        <Badge count={3} />
        <Badge count={12} />
        <Badge count={120} />
        <Badge count={1200} max={999} />
        <span className="text-ui-sm text-ui-text-secondary">是 0 时不显示</span>
        <Badge count={0} />
      </Row>
      <Row label="圆点">
        <Badge />
      </Row>
      <Row label="文字">
        <Badge text="新" />
        <Badge text="测试版" />
      </Row>
      <Row label="中性数字">
        <Badge tone="neutral" count={3} />
        <Badge tone="neutral" count={0} />
        <Badge tone="neutral" count={12480} max={Infinity} />
      </Row>
      <Row label="选中的行里">
        <ListRow
          selected
          className="w-60"
          badge={
            <>
              <Badge tone="neutral" count={12} />
              <Badge count={3} />
            </>
          }
        >
          <ListTitle>收件箱</ListTitle>
        </ListRow>
      </Row>
    </>
  );
}
