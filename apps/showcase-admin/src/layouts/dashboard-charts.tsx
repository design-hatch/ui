import { DonutChart, type DonutItem } from "@ui/admin/donut-chart";
import type { ChartSeries } from "@ui/admin/chart-parts";
import { LineChart } from "@ui/admin/line-chart";

// 用到 Recharts 的图都放在一个文件里，看板打开后再下载它，先看到卡片和数字

export const TrendChart = ({
  label,
  rows,
  series,
  hidden,
}: {
  label: string;
  rows: readonly object[];
  series: readonly ChartSeries[];
  hidden: readonly string[];
}) => <LineChart label={label} data={rows} xKey="x" series={series} hidden={hidden} />;

export const SourceChart = ({ data }: { data: readonly DonutItem[] }) => (
  <DonutChart label="新增用户的来源占比" data={data} />
);
