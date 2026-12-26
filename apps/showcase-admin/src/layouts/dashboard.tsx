import { Download, Ellipsis, RefreshCw } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChartFrame } from "@/components/ui/chart-parts";
import { addDays, type DateRange, rangePresets } from "@/components/ui/date";
import { DateField } from "@/components/ui/date-field";
import type { DonutItem } from "@/components/ui/donut-chart";
import { DropdownMenu, MenuItem } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { useFocusKeep } from "@/components/ui/focus-return";
import { FunnelChart, type FunnelStep } from "@/components/ui/funnel-chart";
import { IconButton } from "@/components/ui/icon-button";
import { Legend } from "@/components/ui/legend";
import { cx } from "@/components/ui/lib";
import { NavLink, type RenderLink } from "@/components/ui/nav-link";
import { PageHeader } from "@/components/ui/page-header";
import { Progress } from "@/components/ui/progress";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { StatCard, type StatTrend } from "@/components/ui/stat-card";
import { Table } from "@/components/ui/table";
import { DateCell, NameCell, NumberCell } from "@/components/ui/table-cells";
import { toast } from "@/components/ui/toast";
import { PageBody } from "./page-body";
import { type Part, type PartState, usePart } from "./use-part";

const STATS = [
  { key: "visits", title: "访问次数", unit: "次", good: "up" },
  { key: "users", title: "新增用户", unit: "人", good: "up" },
  { key: "amount", title: "成交金额", unit: "元", good: "up" },
  // 响应越慢越不好
  { key: "response", title: "平均响应", unit: "毫秒", good: "down" },
] as const;

export type StatKey = (typeof STATS)[number]["key"];

export type Summary = {
  /** 几点更新的，例如 14:30 */
  updated: string;
  /** 和什么比，例如“比去年” */
  compare: string;
  stats: Readonly<
    Record<
      StatKey,
      { value: number; /** 变了百分之几，减少是负的 */ change: number; points: readonly number[] }
    >
  >;
};

export type Trend = {
  /** 两条线的名字，例如“今年”“去年” */
  names: readonly [now: string, before: string];
  /** x 是横轴上的文字 */
  rows: readonly { x: string; now: number; before: number }[];
};

export type Ranked = {
  id: string;
  name: string;
  visits: number;
  /** 占全部访问的百分之几 */
  percent: number;
  updated: string;
};

const formatCount = (value: number) => value.toLocaleString("en-US");

const trendOf = (change: number, good: "up" | "down"): StatTrend => {
  if (Math.abs(change) < 0.05) return { direction: "flat", value: "持平" };
  const direction = change > 0 ? "up" : "down";
  return {
    direction,
    tone: direction === good ? "good" : "bad",
    value: `${Math.abs(change).toFixed(1)}%`,
  };
};

/** 数据看板：时间范围管着下面所有的卡片，每张卡各自取数，一张没加载出来不影响别的 */
export function Dashboard({
  today,
  updated,
  range: opened,
  summary: summaryPart,
  trend: trendPart,
  sources: sourcesPart,
  ranking: rankingPart,
  funnel: funnelPart,
  onConnect,
  onExport,
  listHref,
  contentHref,
  renderLink,
}: {
  /** 今天，写法是 2026-12-23。快捷项从它往前算，也不能选它以后的日期 */
  today: string;
  /** 打开时写的更新时间，例如 14:30。取到数据后跟着数据走 */
  updated: string;
  range: DateRange;
  summary: Part<Summary>;
  trend: Part<Trend>;
  sources: Part<readonly DonutItem[]>;
  /** 排行和转化可以不放 */
  ranking?: Part<readonly Ranked[]>;
  funnel?: Part<readonly FunnelStep[]>;
  /** 还没有接入数据时传，上方出现一条说明和“去接入” */
  onConnect?: () => void;
  /** 导出整页，或者写明的那一张卡 */
  onExport: (card?: string) => void;
  /** “查看全部”去哪里 */
  listHref: string;
  contentHref: (id: string) => string;
  renderLink?: RenderLink;
}) {
  const [range, setRange] = useState(opened);
  /** 日期框里写的认不出来，下面看的还是原来的范围 */
  const [wrong, setWrong] = useState(false);
  /** 换一个就把日期框里写错的字清掉 */
  const [round, setRound] = useState(0);
  const [hint, setHint] = useState(true);
  const [hidden, setHidden] = useState<string[]>([]);

  const summary = usePart(summaryPart, range);
  const trend = usePart(trendPart, range);
  const sources = usePart(sourcesPart, range);
  const ranking = usePart(rankingPart, range);
  const funnel = usePart(funnelPart, range);
  const loading = [summary, trend, sources, ranking, funnel].some((part) => part.loading);

  // 四张数字卡一起换，重试成功后焦点留在这一排上
  const stats = useRef<HTMLDivElement>(null);
  const keepStats = useFocusKeep(stats, () => stats.current);

  // 上面的分段和日期框是同一个条件：分段选中哪个由日期算出来，自己选的日期对不上时都不选中
  const spans = [
    { value: "week", label: "近 7 天", from: addDays(today, -6) },
    { value: "month", label: "近 30 天", from: addDays(today, -29) },
    { value: "year", label: "近一年", from: `${today.slice(0, 4)}-01-01` },
  ];
  const span = spans.find(({ from }) => from === range.from && range.to === today)?.value ?? "";
  const presets = [
    ...rangePresets(today),
    { label: "近一年", range: { from: `${today.slice(0, 4)}-01-01`, to: today } },
  ];

  const more = (title: string, part: PartState<unknown>) => (
    <DropdownMenu
      align="end"
      trigger={<IconButton icon={Ellipsis} label={`${title}的更多操作`} size="sm" />}
    >
      <MenuItem
        icon={RefreshCw}
        onSelect={async () => {
          if (!(await part.reload())) toast.error(`“${title}”没有刷新成功，看到的还是原来的`);
        }}
      >
        刷新
      </MenuItem>
      <MenuItem icon={Download} onSelect={() => onExport(title)}>
        导出
      </MenuItem>
    </DropdownMenu>
  );
  const series = [
    { key: "now", name: trend.data?.names[0] ?? "" },
    { key: "before", name: trend.data?.names[1] ?? "" },
  ];

  return (
    <PageBody>
      <div className="flex flex-col gap-4">
        <PageHeader
          title="数据看板"
          description={`更新于 ${summary.data?.updated ?? updated}`}
          actions={
            <>
              <SegmentedControl
                aria-label="时间范围"
                options={spans}
                // 写错日期时哪个都不选中，点原来那个也能换回来
                value={wrong ? "" : span}
                onValueChange={(next) => {
                  const from = spans.find(({ value }) => value === next)?.from;
                  if (from) setRange({ from, to: today });
                  if (wrong) setRound(round + 1);
                  setWrong(false);
                }}
              />
              <DateField
                key={round}
                type="range"
                aria-label="日期范围"
                value={range}
                max={today}
                presets={presets}
                // 清空或者写错时，还按原来的范围看
                onValueChange={(next) => next && setRange(next)}
                onInvalid={(message) => {
                  setWrong(message !== null);
                  if (message) toast.error(message);
                }}
                className="w-63"
              />
              <Button variant="outline" icon={Download} onClick={() => onExport()}>
                导出
              </Button>
            </>
          }
        />
        <span role="status" className="sr-only">
          {loading ? "正在更新数据" : ""}
        </span>
        {onConnect && hint && (
          <Banner
            title="接入数据后，这里会每 5 分钟更新一次。"
            action={{ label: "去接入", onClick: onConnect }}
            onClose={() => setHint(false)}
          />
        )}

        <div
          ref={stats}
          {...keepStats}
          // 没加载出来时，里面那张卡就叫这个名称
          {...(!summary.failed && { role: "group", "aria-label": "关键数据" })}
          tabIndex={-1}
          className="outline-none"
        >
          {summary.failed ? (
            <PartCard title="关键数据" part={summary} short>
              {() => null}
            </PartCard>
          ) : (
            <div
              aria-busy={summary.loading}
              className={cx(
                "grid grid-cols-2 gap-4 lg:grid-cols-4",
                fade,
                summary.loading && summary.data && "opacity-50",
              )}
            >
              {STATS.map(({ key, title, unit, good }) => {
                const stat = summary.data?.stats[key];
                return stat ? (
                  <StatCard
                    key={key}
                    title={title}
                    value={formatCount(stat.value)}
                    unit={unit}
                    trend={trendOf(stat.change, good)}
                    note={summary.data?.compare}
                    points={stat.points}
                  />
                ) : (
                  <StatCard
                    key={key}
                    title={title}
                    value="—"
                    note="还没有数据"
                    loading={summary.data === undefined}
                  />
                );
              })}
            </div>
          )}
        </div>

        <Row>
          <PartCard
            title="访问趋势"
            part={trend}
            empty="接入后显示近 12 个月的趋势。"
            actions={
              <>
                <Legend items={series} hidden={hidden} onHiddenChange={setHidden} />
                {more("访问趋势", trend)}
              </>
            }
          >
            {({ rows }) => (
              <WithCharts title="访问趋势">
                {({ TrendChart }) => (
                  <TrendChart
                    label={`${range.from} 至 ${range.to} 的访问次数`}
                    rows={rows}
                    series={series}
                    hidden={hidden}
                  />
                )}
              </WithCharts>
            )}
          </PartCard>
          <PartCard
            title="来源占比"
            part={sources}
            empty="接入后显示各来源的占比。"
            actions={more("来源占比", sources)}
          >
            {(data) => (
              <WithCharts title="来源占比">
                {({ SourceChart }) => <SourceChart data={data} />}
              </WithCharts>
            )}
          </PartCard>
        </Row>

        {(rankingPart || funnelPart) && (
          <Row>
            {rankingPart && (
              <PartCard
                title="内容排行"
                part={ranking}
                actions={
                  <NavLink
                    href={listHref}
                    renderLink={renderLink}
                    className={buttonClass({ variant: "ghost", size: "sm" })}
                  >
                    查看全部
                  </NavLink>
                }
              >
                {(rows) => (
                  <Table
                    label="内容排行"
                    bare
                    density="sm"
                    rows={rows}
                    rowKey={({ id }) => id}
                    columns={[
                      {
                        key: "name",
                        title: "名称",
                        render: ({ id, name }) => (
                          <NameCell
                            render={<NavLink href={contentHref(id)} renderLink={renderLink} />}
                          >
                            {name}
                          </NameCell>
                        ),
                      },
                      {
                        key: "visits",
                        title: "访问",
                        width: 120,
                        align: "right",
                        render: ({ visits }) => <NumberCell>{formatCount(visits)}</NumberCell>,
                      },
                      {
                        key: "percent",
                        title: "占比",
                        width: 168,
                        render: ({ name, percent }) => (
                          <span className="flex w-full items-center gap-2">
                            <Progress label={`${name}的占比`} value={percent} className="flex-1" />
                            <span
                              aria-hidden
                              className="font-ui-number text-ui-xs text-ui-text-secondary"
                            >
                              {percent}%
                            </span>
                          </span>
                        ),
                      },
                      {
                        key: "updated",
                        title: "更新时间",
                        width: 168,
                        render: ({ updated: time }) => <DateCell>{time}</DateCell>,
                      },
                    ]}
                  />
                )}
              </PartCard>
            )}
            {funnelPart && (
              <PartCard title="转化情况" part={funnel} actions={more("转化情况", funnel)}>
                {(data) => <FunnelChart label="从访问到付费的转化" data={data} />}
              </PartCard>
            )}
          </Row>
        )}
      </div>
    </PageBody>
  );
}

const fade = "transition-opacity duration-ui-normal";

/** 一行两张卡，左宽右窄，右边那张最少留 320，放得下图例。不到 1024 时上下排 */
const Row = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,762fr)_minmax(20rem,374fr)]">
    {children}
  </div>
);

/** 一张自己取数的卡：第一次取用骨架，换范围时旧的变淡，没加载出来给“重试” */
function PartCard<Data>({
  title,
  part,
  empty,
  actions,
  short = false,
  children,
}: {
  title: string;
  part: PartState<Data>;
  /** 还没有数据时，写接入以后会显示什么 */
  empty?: string;
  /** 有数据时才出现 */
  actions?: ReactNode;
  /** 不按图表的高度留 */
  short?: boolean;
  children: (data: Data) => ReactNode;
}) {
  const { data, failed, loading, reload } = part;
  const focus = useCardFocus();
  const height = short ? 160 : 260;
  return (
    <Card title={title} actions={data && actions}>
      <div
        {...focus}
        aria-busy={loading}
        className={cx(
          "flex min-w-0 flex-col",
          !data && "justify-center",
          short ? "min-h-40" : "min-h-65",
          fade,
          loading && data && "opacity-50",
        )}
      >
        {failed ? (
          <NotLoaded loading={loading} onRetry={reload} />
        ) : data === null ? (
          <EmptyState
            size="sm"
            title="还没有数据"
            description={empty ?? "有了数据会显示在这里。"}
            className="self-center"
          />
        ) : data === undefined ? (
          <Loading title={title} height={height} />
        ) : (
          children(data)
        )}
      </div>
    </Card>
  );
}

/** 写在有“重试”的那一块上：成功后按钮没了，焦点留在这张卡上 */
function useCardFocus() {
  const ref = useRef<HTMLDivElement>(null);
  const keep = useFocusKeep(ref, () => {
    const card = ref.current?.closest("section");
    if (card) card.tabIndex = -1;
    return card;
  });
  return { ref, ...keep };
}

type Charts = typeof import("./dashboard-charts");
let loaded: Charts | undefined;

/** 图表的代码单独下载，先看到卡片和数字。没下载下来时只影响这张卡，点“重试”再下载一次 */
function WithCharts({
  title,
  children,
}: {
  title: string;
  children: (charts: Charts) => ReactNode;
}) {
  const [state, setState] = useState<"loading" | "failed" | "retrying" | "ready">(
    loaded ? "ready" : "loading",
  );
  const load = async () => {
    try {
      loaded = await import("./dashboard-charts");
      setState("ready");
    } catch {
      setState("failed");
    }
  };
  useEffect(() => {
    if (!loaded) void load();
  }, []);

  const focus = useCardFocus();
  return (
    <div {...focus} className="flex min-w-0 flex-1 flex-col">
      {state === "ready" && loaded ? (
        children(loaded)
      ) : state === "loading" ? (
        <Loading title={title} height={260} />
      ) : (
        <NotLoaded
          loading={state === "retrying"}
          onRetry={() => {
            setState("retrying");
            void load();
          }}
        />
      )}
    </div>
  );
}

const NotLoaded = ({ loading, onRetry }: { loading: boolean; onRetry: () => void }) => (
  <EmptyState
    type="error"
    size="sm"
    title="没有加载出来"
    description="网络有点慢，其他内容不受影响。"
    action={
      <Button variant="outline" size="sm" loading={loading} onClick={onRetry}>
        重试
      </Button>
    }
    className="m-auto"
  />
);

/** 骨架和图一样高，换成图时下面的内容不会跳 */
const Loading = ({ title, height }: { title: string; height: number }) => (
  <ChartFrame label={title} loading isEmpty={false} height={height}>
    {null}
  </ChartFrame>
);
