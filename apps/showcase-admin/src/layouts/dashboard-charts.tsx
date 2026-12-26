import { DonutChart, type DonutItem } from "@/components/ui/donut-chart";
import type { ChartSeries } from "@/components/ui/chart-parts";
import { LineChart } from "@/components/ui/line-chart";

// 用到 Recharts 的两张图放在一个文件里，看板用 React.lazy 加载它，先看到卡片和数字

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
