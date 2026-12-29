import { useState } from "react";
import { ACTIVITIES, SAMPLE_FILTER } from "../../samples/activities";
import { soon } from "../../soon";
import { ActivitiesPage, type ActivitiesPageProps, type ActivityFilter } from "../activities";
import type { Screens } from "../names";

export const FILTER: Screens<"筛选"> = {
  筛选_筛选条: ({ onBack }) => <Activities onBack={onBack} />,
  "筛选_下拉 · 单选": ({ onBack }) => <Activities onBack={onBack} startOpen="sort" />,
  "筛选_下拉 · 多选": ({ onBack }) => (
    <Activities onBack={onBack} startOpen="time" startDraft={{ periods: ["上午", "下午"] }} />
  ),
  筛选_筛选面板: ({ onBack }) => <Activities onBack={onBack} startOpen="panel" />,
};

function Activities(props: Pick<ActivitiesPageProps, "startOpen" | "startDraft" | "onBack">) {
  const [filter, setFilter] = useState(SAMPLE_FILTER);
  return (
    <ActivitiesPage
      {...props}
      activities={sampleResults(filter)}
      filter={filter}
      onFilterChange={setFilter}
      countResults={sampleCount}
      onOpenMap={soon}
      onOpen={soon}
    />
  );
}

/** 每个条件大约留下几成 */
const DATE = { 不限: 1, 今天: 0.1, 明天: 0.1, 本周末: 0.5, 下周: 0.3 };
const PERIOD = { 上午: 0.4, 下午: 0.38, 晚上: 0.22 };
const KIND = { 户外: 0.3, 手作: 0.2, 展览: 0.15, 亲子: 0.15, 运动: 0.2 };
const sum = (parts: readonly number[]) =>
  parts.length === 0 ? 1 : parts.reduce((total, part) => total + part, 0);

/** 示例没有那么多活动，结果数按比例算，配出来和设计稿一样：本周末的户外活动 36 个，只看白天 28 个 */
function sampleCount({ date, periods, kinds, distance, free, kids }: ActivityFilter) {
  const count =
    240 *
    DATE[date] *
    sum(periods.map((period) => PERIOD[period])) *
    sum(kinds.map((kind) => KIND[kind])) *
    (distance / 3) *
    (free ? 0.6 : 1) *
    (kids ? 0.4 : 1);
  return Math.max(1, Math.round(count));
}

/** 四条示例排成哪种顺序 */
const ORDER: Record<ActivityFilter["sort"], readonly number[]> = {
  离我最近: [0, 1, 2, 3],
  时间最早: [0, 1, 2, 3],
  最新发布: [3, 1, 0, 2],
  评分最高: [2, 0, 3, 1],
};

/** 示例只有四条，换条件时只跟着变排序和条数。只有“免费”真的去筛：卡片上就写着，留下别的一眼能看出不对 */
function sampleResults(filter: ActivityFilter) {
  return ORDER[filter.sort]
    .flatMap((index) => ACTIVITIES[index] ?? [])
    .filter(({ tag }) => !filter.free || tag === "免费")
    .slice(0, sampleCount(filter));
}
