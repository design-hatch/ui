import { DonutChart, type DonutItem } from "@/components/ui/donut-chart";
import { Row } from "../../row";
import { ChartBox } from "../../samples/chart-box";

const SOURCES: readonly DonutItem[] = [
  { key: "search", name: "搜索", value: 3600 },
  { key: "direct", name: "直接访问", value: 2400 },
  { key: "social", name: "社交媒体", value: 1800 },
  { key: "mail", name: "邮件", value: 1200 },
  { key: "other", name: "其他", value: 860, other: true },
];
const MANY: readonly DonutItem[] = [
  { key: "a", name: "产品部", value: 42 },
  { key: "b", name: "行政部", value: 6 },
  { key: "c", name: "运营部", value: 35 },
  { key: "d", name: "市场部", value: 28 },
  { key: "e", name: "法务部", value: 3 },
  { key: "f", name: "研发中心基础架构和平台工程部", value: 61 },
  { key: "g", name: "财务部", value: 9 },
];
const ZERO = SOURCES.slice(0, 3).map((item) => ({ ...item, value: 0 }));

export function DonutChartDemo() {
  return (
    <>
      <Row label="带图例">
        <ChartBox title="访问来源" narrow>
          <DonutChart label="访问来源" data={SOURCES} />
        </ChartBox>
        <ChartBox title="超过 5 块" narrow>
          <DonutChart label="各部门人数" data={MANY} totalName="总人数" />
        </ChartBox>
      </Row>
      <Row label="只有一个环">
        <DonutChart type="ring" label="本月目标完成了" value={68} caption="本月目标" />
        <DonutChart type="ring" label="本月目标完成了" value={0} caption="本月目标" />
        <DonutChart type="ring" label="本月目标完成了" value={126} caption="本月目标" />
        <DonutChart type="ring" label="本月目标" value={0} loading />
      </Row>
      <Row label="一块、全是 0">
        <ChartBox title="只有一块" narrow>
          <DonutChart label="访问来源" data={SOURCES.slice(0, 1)} />
        </ChartBox>
        <ChartBox title="全是 0" narrow>
          <DonutChart label="访问来源" data={ZERO} />
        </ChartBox>
        <ChartBox title="数很大" narrow>
          <DonutChart
            label="成交金额的来源"
            data={SOURCES.map((item) => ({ ...item, value: item.value * 1_000_000 }))}
          />
        </ChartBox>
      </Row>
      <Row label="加载、没有">
        <ChartBox title="加载中" narrow>
          <DonutChart label="访问来源" data={[]} loading />
        </ChartBox>
        <ChartBox title="还没有数据" narrow>
          <DonutChart label="访问来源" data={[]} />
        </ChartBox>
      </Row>
    </>
  );
}
