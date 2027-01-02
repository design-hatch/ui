import { mergeClasses } from "../common/lib.ts";
import { FIRST_COLOR } from "../parts/chart-parts.tsx";

const WIDTH = 88;
const HEIGHT = 32;

export type SparklineProps = {
  /** 从早到晚的一串数值。没有数值的传 null；不到两个数值时什么都不画 */
  points: readonly (number | null)[];
  /** 默认宽 88、高 32，位置不够时变窄 */
  className?: string;
};

/** 迷你折线图 Sparkline：只看走势，不标数值，所以读屏跳过。纵向撑满，不从 0 开始 */
export function Sparkline({ points, className }: SparklineProps) {
  const known = points.flatMap((value, index) =>
    value !== null && Number.isFinite(value) ? [{ index, value }] : [],
  );
  if (known.length < 2) return null;
  const values = known.map(({ value }) => value);
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  const place = ({ index, value }: { index: number; value: number }) =>
    `${(index / (points.length - 1)) * WIDTH} ${
      // 上下各空一点，放得下线宽。全都一样时画在中间
      range > 0 ? 28 - ((value - min) / range) * 24 : HEIGHT / 2
    }`;
  const line = `M${known.map(place).join("L")}`;
  const x = (index: number) => (index / (points.length - 1)) * WIDTH;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className={mergeClasses("h-8 w-22 min-w-0 shrink overflow-visible", className)}
    >
      <path
        d={`${line}L${x(known.at(-1)?.index ?? 0)} ${HEIGHT}L${x(known[0]?.index ?? 0)} ${HEIGHT}Z`}
        fill={FIRST_COLOR}
        opacity={0.12}
      />
      <path
        d={line}
        fill="none"
        stroke={FIRST_COLOR}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
