import { Sparkline } from "@ui/admin/sparkline";
import { Row } from "../../row";
import { EDGES, MONTHS } from "../../samples/chart";

export function SparklineDemo() {
  return (
    <>
      <Row label="走势">
        <Sparkline points={MONTHS.map(({ web }) => web)} />
      </Row>
      <Row label="中间缺几个">
        <Sparkline points={EDGES.gaps.map(({ web }) => web)} />
      </Row>
      <Row label="一直没变">
        <Sparkline points={[0, 0, 0, 0]} />
      </Row>
      <Row label="改大小">
        <Sparkline points={MONTHS.map(({ web }) => web)} className="h-12 w-60" />
      </Row>
    </>
  );
}
