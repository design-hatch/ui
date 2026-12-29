import { HeatmapChart } from "@/components/ui/heatmap-chart";
import { Row } from "../../row";
import { ChartBox } from "../../samples/chart-box";

const DAYS = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
const HOURS = Array.from({ length: 12 }, (_, index) => ({
  key: `h${index * 2}`,
  name: String(index * 2),
}));

/** 白天忙、周末闲的一周 */
const WEEK = DAYS.map((day, y) => ({
  day,
  ...Object.fromEntries(
    HOURS.map(({ key }, x) => {
      const busy = Math.max(0, 1 - Math.abs(x - 6.5) / 5) * (y > 4 ? 0.35 : 1);
      return [key, Math.round(busy * 420 + ((x * 7 + y * 13) % 11) * 6)];
    }),
  ),
}));
const FULL_DAY = Array.from({ length: 24 }, (_, hour) => ({
  key: `h${hour}`,
  name: String(hour),
}));
const common = { rowKey: "day", valueName: "访问量" };

export function HeatmapChartDemo() {
  return (
    <>
      <Row label="默认">
        <ChartBox title="一周里什么时候最忙">
          <HeatmapChart
            {...common}
            label="一周里各个时段的访问量"
            data={WEEK}
            columns={HOURS}
            formatTitle={(day, hour) => `${day} ${hour}:00`}
          />
        </ChartBox>
      </Row>
      <Row label="窄、有缺的">
        <ChartBox title="一天 24 列" narrow>
          <HeatmapChart
            {...common}
            label="一周里每个小时的访问量"
            data={DAYS.map((day, y) => ({
              day,
              ...Object.fromEntries(
                FULL_DAY.map(({ key }, x) => [key, (x + y) % 9 === 0 ? null : (x * y * 5) % 97]),
              ),
            }))}
            columns={FULL_DAY}
          />
        </ChartBox>
        <ChartBox title="全是 0" narrow>
          <HeatmapChart
            {...common}
            label="一周里各个时段的访问量"
            data={DAYS.map((day) => ({
              day,
              ...Object.fromEntries(HOURS.map(({ key }) => [key, 0])),
            }))}
            columns={HOURS}
          />
        </ChartBox>
      </Row>
      <Row label="加载、没有">
        <ChartBox title="加载中" narrow>
          <HeatmapChart {...common} label="访问量" data={[]} columns={HOURS} loading />
        </ChartBox>
        <ChartBox title="还没有数据" narrow>
          <HeatmapChart {...common} label="访问量" data={[]} columns={HOURS} />
        </ChartBox>
      </Row>
    </>
  );
}
