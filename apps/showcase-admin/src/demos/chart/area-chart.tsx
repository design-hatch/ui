import { useState } from "react";
import { AreaChart } from "@/components/ui/area-chart";
import { Legend } from "@/components/ui/legend";
import { Row } from "../../row";
import { CHANNELS, EDGES, MONTHS, monthOf } from "../../samples/chart";
import { ChartBox } from "../../samples/chart-box";

const WEB = CHANNELS.slice(0, 1);
const common = { xKey: "month", series: WEB, formatX: monthOf, formatTitle: String };

export function AreaChartDemo() {
  const [hidden, setHidden] = useState<string[]>([]);
  return (
    <>
      <Row label="单系列">
        <ChartBox title="访问量">
          <AreaChart {...common} label="近 12 个月的访问量" data={MONTHS} />
        </ChartBox>
      </Row>
      <Row label="堆叠">
        <ChartBox
          title="各渠道访问量"
          actions={<Legend items={CHANNELS} hidden={hidden} onHiddenChange={setHidden} />}
        >
          <AreaChart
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
          <AreaChart {...common} label="有缺口的访问量" data={EDGES.gaps} />
        </ChartBox>
        <ChartBox title="只有一个点" narrow>
          <AreaChart {...common} label="第一天的访问量" data={EDGES.one} />
        </ChartBox>
      </Row>
      <Row label="全是 0、有负数">
        <ChartBox title="全是 0" narrow>
          <AreaChart {...common} label="全是 0 的访问量" data={EDGES.zeros} />
        </ChartBox>
        <ChartBox title="有负数" narrow>
          <AreaChart {...common} label="净增的访问量" data={EDGES.negative} />
        </ChartBox>
      </Row>
      <Row label="加载、没有">
        <ChartBox title="加载中" narrow>
          <AreaChart {...common} label="访问量" data={[]} loading />
        </ChartBox>
        <ChartBox title="还没有数据" narrow>
          <AreaChart {...common} label="访问量" data={[]} />
        </ChartBox>
      </Row>
    </>
  );
}
