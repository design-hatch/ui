import { useState } from "react";
import { BarChart } from "@/components/ui/bar-chart";
import { Legend } from "@/components/ui/legend";
import { Row } from "../../row";
import { CHANNELS, EDGES, MONTHS, monthOf } from "../../samples/chart";
import { ChartBox } from "../../samples/chart-box";

const WEB = CHANNELS.slice(0, 1);
const TWO = CHANNELS.slice(0, 2);
const HALF = MONTHS.slice(6);
const common = { xKey: "month", series: WEB, formatX: monthOf, formatTitle: String };

/** 横着画的先从大到小排好 */
const PLACES = [
  { name: "上海", web: 9860, app: 4200 },
  { name: "杭州", web: 7420, app: 3900 },
  { name: "新疆维吾尔自治区乌鲁木齐市天山区", web: 5130, app: 2100 },
  { name: "成都", web: 3260, app: 1800 },
  { name: "武汉", web: 1480, app: 960 },
];
const place = { xKey: "name", series: WEB, horizontal: true };

export function BarChartDemo() {
  const [hidden, setHidden] = useState<string[]>([]);
  const legend = <Legend items={CHANNELS} hidden={hidden} onHiddenChange={setHidden} />;
  return (
    <>
      <Row label="一个系列">
        <ChartBox title="访问量">
          <BarChart {...common} label="近 12 个月的访问量" data={MONTHS} />
        </ChartBox>
      </Row>
      <Row label="并排">
        <ChartBox title="各渠道访问量" actions={legend}>
          <BarChart
            {...common}
            label="近 6 个月各渠道的访问量"
            data={HALF}
            series={CHANNELS}
            hidden={hidden}
          />
        </ChartBox>
      </Row>
      <Row label="堆叠">
        <ChartBox title="各渠道访问量" actions={legend}>
          <BarChart
            {...common}
            type="stacked"
            label="近 12 个月各渠道的访问量"
            data={MONTHS}
            series={CHANNELS}
            hidden={hidden}
          />
        </ChartBox>
      </Row>
      <Row label="横着画">
        <ChartBox title="各地访问量" narrow>
          <BarChart {...place} label="各地的访问量" data={PLACES} />
        </ChartBox>
        <ChartBox title="堆叠" narrow>
          <BarChart
            {...place}
            type="stacked"
            series={TWO}
            label="各地两个渠道的访问量"
            data={PLACES}
          />
        </ChartBox>
      </Row>
      <Row label="有负数">
        <ChartBox title="并排" narrow>
          <BarChart {...common} label="两个渠道的净增" data={EDGES.negative} series={TWO} />
        </ChartBox>
        <ChartBox title="堆叠" narrow>
          <BarChart
            {...common}
            type="stacked"
            label="两个渠道的净增"
            data={EDGES.negative}
            series={TWO}
          />
        </ChartBox>
        <ChartBox title="横着画" narrow>
          <BarChart {...common} horizontal label="每个月的净增" data={EDGES.negative} />
        </ChartBox>
        <ChartBox title="横着并排" narrow>
          <BarChart {...common} horizontal label="净增" data={EDGES.negative} series={TWO} />
        </ChartBox>
      </Row>
      <Row label="缺数、只有一天">
        <ChartBox title="中间没有数" narrow>
          <BarChart {...common} label="有缺口的访问量" data={EDGES.gaps} />
        </ChartBox>
        <ChartBox title="只有一个" narrow>
          <BarChart {...common} label="第一天的访问量" data={EDGES.one} />
        </ChartBox>
      </Row>
      <Row label="全是 0、很大">
        <ChartBox title="全是 0" narrow>
          <BarChart {...common} label="全是 0 的访问量" data={EDGES.zeros} />
        </ChartBox>
        <ChartBox title="数很大" narrow>
          <BarChart {...common} horizontal label="很大的访问量" data={EDGES.huge} />
        </ChartBox>
      </Row>
      <Row label="加载、没有">
        <ChartBox title="加载中" narrow>
          <BarChart {...common} label="访问量" data={[]} loading />
        </ChartBox>
        <ChartBox title="还没有数据" narrow>
          <BarChart {...common} label="访问量" data={[]} />
        </ChartBox>
      </Row>
    </>
  );
}
