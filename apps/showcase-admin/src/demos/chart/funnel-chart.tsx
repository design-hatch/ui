import { FunnelChart, type FunnelStep } from "@/components/ui/funnel-chart";
import { Row } from "../../row";
import { ChartBox } from "../../samples/chart-box";

const STEPS: readonly FunnelStep[] = [
  { key: "visit", name: "访问", value: 9860 },
  { key: "register", name: "注册", value: 3740 },
  { key: "try", name: "试用", value: 1520 },
  { key: "pay", name: "付费", value: 428 },
];

export function FunnelChartDemo() {
  return (
    <>
      <Row label="默认">
        <ChartBox title="注册转化" narrow>
          <FunnelChart label="从访问到付费的转化" data={STEPS} />
        </ChartBox>
      </Row>
      <Row label="中间是 0、全是 0">
        <ChartBox title="中间一步是 0" narrow>
          <FunnelChart
            label="从访问到付费的转化"
            data={STEPS.map((step, index) => ({ ...step, value: index === 0 ? 1200 : 0 }))}
          />
        </ChartBox>
        <ChartBox title="全是 0" narrow>
          <FunnelChart
            label="从访问到付费的转化"
            data={STEPS.map((step) => ({ ...step, value: 0 }))}
          />
        </ChartBox>
      </Row>
      <Row label="步骤多、后面更多">
        <ChartBox title="名称长、步骤多" narrow>
          <FunnelChart
            label="从访问到复购的转化"
            data={[
              ...STEPS,
              { key: "again", name: "三个月以内第二次下单并且没有退款", value: 440 },
              { key: "share", name: "推荐给别人", value: 1 },
            ]}
          />
        </ChartBox>
      </Row>
      <Row label="加载、没有">
        <ChartBox title="加载中" narrow>
          <FunnelChart label="转化" data={[]} loading />
        </ChartBox>
        <ChartBox title="还没有数据" narrow>
          <FunnelChart label="转化" data={[]} />
        </ChartBox>
      </Row>
    </>
  );
}
