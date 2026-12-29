import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Legend } from "@/components/ui/legend";
import { LineChart } from "@/components/ui/line-chart";
import { Row } from "../../row";
import { CHANNELS, EDGES, MONTHS, monthOf } from "../../samples/chart";
import { ChartBox } from "../../samples/chart-box";

const WEB = CHANNELS.slice(0, 1);
const common = { xKey: "month", series: WEB, formatX: monthOf, formatTitle: String };

export function LineChartDemo() {
  const [hidden, setHidden] = useState<string[]>([]);
  const [data, setData] = useState(MONTHS);
  /** 换一批数，图直接换，不重放动画 */
  const refresh = () =>
    setData(
      MONTHS.map((row) => ({ ...row, web: Math.round(row.web * (0.8 + Math.random() * 0.4)) })),
    );
  return (
    <>
      <Row label="一条线">
        <ChartBox
          title="访问量"
          actions={
            <Button size="sm" variant="ghost" onClick={refresh}>
              刷新
            </Button>
          }
        >
          <LineChart {...common} label="近 12 个月的访问量" data={data} />
        </ChartBox>
      </Row>
      <Row label="几条线">
        <ChartBox
          title="各渠道访问量"
          actions={<Legend items={CHANNELS} hidden={hidden} onHiddenChange={setHidden} />}
        >
          <LineChart
            {...common}
            label="近 12 个月各渠道的访问量"
            data={MONTHS}
            series={CHANNELS}
            hidden={hidden}
          />
        </ChartBox>
      </Row>
      <Row label="缺数、只有一天">
        <ChartBox title="中间没有数" narrow>
          <LineChart {...common} label="有缺口的访问量" data={EDGES.gaps} />
        </ChartBox>
        <ChartBox title="只有一个点" narrow>
          <LineChart {...common} label="第一天的访问量" data={EDGES.one} />
        </ChartBox>
      </Row>
      <Row label="全是 0、很大">
        <ChartBox title="全是 0" narrow>
          <LineChart {...common} label="全是 0 的访问量" data={EDGES.zeros} />
        </ChartBox>
        <ChartBox title="数很大" narrow>
          <LineChart {...common} label="很大的访问量" data={EDGES.huge} />
        </ChartBox>
      </Row>
      <Row label="有负数、百分比">
        <ChartBox title="有负数" narrow>
          <LineChart
            {...common}
            label="两个渠道的净增"
            data={EDGES.negative}
            series={CHANNELS.slice(0, 2)}
          />
        </ChartBox>
        <ChartBox title="百分比" narrow>
          <LineChart
            {...common}
            label="完成率"
            data={MONTHS.map(({ month, web }) => ({ month, web: Math.round(web / 98.6) }))}
            formatValue={(value) => `${value}%`}
            formatTick={(value) => `${value}%`}
          />
        </ChartBox>
      </Row>
      <Row label="加载、没有、失败">
        <ChartBox title="加载中" narrow>
          <LineChart {...common} label="访问量" data={[]} loading />
        </ChartBox>
        <ChartBox title="还没有数据" narrow>
          <LineChart {...common} label="访问量" data={[]} />
        </ChartBox>
        <ChartBox title="加载失败" narrow>
          <LineChart
            {...common}
            label="访问量"
            data={[]}
            empty={
              <EmptyState
                type="error"
                size="sm"
                action={
                  <Button size="sm" variant="outline">
                    重试
                  </Button>
                }
              />
            }
          />
        </ChartBox>
      </Row>
    </>
  );
}
