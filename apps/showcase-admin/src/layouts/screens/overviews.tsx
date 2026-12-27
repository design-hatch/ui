import { ChartColumn, FilePlus, Upload, UserPlus } from "lucide-react";
import { useState } from "react";
import type { DateRange } from "@/components/ui/date";
import { toast } from "@/components/ui/toast";
import { renderLink } from "../../render-link";
import {
  funnelOf,
  rankingOf,
  sourcesOf,
  summaryOf,
  TODAY,
  trendOf,
  YEAR,
} from "../../samples/dashboard";
import { fakeRequest, sampleNow } from "../../samples/fake-request";
import { MENU } from "../../samples/menu";
import { MEETINGS, NOW, TODOS } from "../../samples/workspace";
import { Dashboard } from "../dashboard";
import { layoutHref, type Screens } from "../names";
import type { Part } from "../use-part";
import { waiting, Workspace } from "../workspace";
import { inFrame } from "./in-frame";
import { useGo } from "./use-go";

const todo = () => toast.text("这里还没做");

/** 打开时就有近一年的，换了范围再等一会儿。快慢不一样，看得出每张卡各取各的 */
const part = <Data,>(of: (range: DateRange) => Data, wait: number): Part<Data> => ({
  initial: of(YEAR),
  load: async (range) => {
    const error = await fakeRequest(wait);
    if (error) throw new Error(error);
    return of(range);
  },
});
const summary = part((range) => summaryOf(range, sampleNow("14:30").slice(-5)), 400);
const trend = part(trendOf, 700);
const sources = part(sourcesOf, 500);

const nothing: Part<never> = { initial: null, load: async () => (await fakeRequest(400), null) };

const COMMON = {
  today: TODAY,
  updated: "14:30",
  range: YEAR,
  onExport: todo,
  listHref: layoutHref("列表_表格"),
  contentHref: () => layoutHref("详情_基础"),
  renderLink,
};
const FRAME = { current: "overview", crumbs: [{ label: "概览" }, { label: "数据看板" }] };

/** 异常_局部加载失败：只有访问趋势没取到，点重试就好了 */
export const partlyFailed = () =>
  inFrame(
    <Dashboard
      {...COMMON}
      summary={summary}
      trend={{ ...trend, initial: "failed" }}
      sources={sources}
    />,
    FRAME,
  );

function Desk({ handling }: { handling?: string }) {
  const go = useGo();
  const [todos, setTodos] = useState(TODOS);
  const count = waiting(todos);
  // 菜单上的数字跟着减，处理完就没有了
  const menu = MENU.map((group) => ({
    ...group,
    items: group.items.map(({ badge, ...item }) => ({
      ...item,
      ...(item.key === "workspace" ? count > 0 && { badge: count } : badge && { badge }),
    })),
  }));
  return inFrame(
    <Workspace
      now={NOW}
      user="张三"
      todos={todos}
      handling={handling}
      onHandle={async ({ id }, result) => {
        const error = await fakeRequest();
        if (error) return error;
        const at = sampleNow("14:30");
        setTodos((before) =>
          before.map((item) => (item.id === id ? { ...item, done: { ...result, at } } : item)),
        );
      }}
      shortcuts={[
        { label: "新建内容", icon: FilePlus, href: layoutHref("表单_单页") },
        { label: "邀请成员", icon: UserPlus, onClick: todo },
        { label: "导入数据", icon: Upload, onClick: todo },
        { label: "查看报表", icon: ChartColumn, onClick: todo },
      ]}
      meetings={MEETINGS}
      visits={[
        {
          id: "A-1024",
          title: "季度经营报表",
          by: "张三",
          description: "你编辑了 2 个字段",
          time: "2026-12-23 14:30",
          href: layoutHref("详情_基础"),
        },
        {
          id: "A-1023",
          title: "新人入职手册",
          by: "李四",
          description: "李四添加了评论",
          time: "2026-12-23 11:08",
          href: layoutHref("详情_基础"),
        },
        {
          id: "A-1022",
          title: "秋季活动方案",
          by: "王五",
          description: "你查看过",
          time: "2026-12-22 18:42",
          href: layoutHref("详情_基础"),
        },
      ]}
      onCreate={() => go("表单_单页")}
      onViewAll={(what) => (what === "日程" ? go("流程_日历周") : todo())}
      renderLink={renderLink}
    />,
    { menu, current: "workspace", crumbs: [{ label: "工作台" }] },
  );
}

export const OVERVIEWS = {
  概览_数据看板: () =>
    inFrame(
      <Dashboard
        {...COMMON}
        summary={summary}
        trend={trend}
        sources={sources}
        ranking={part(rankingOf, 600)}
        funnel={part(funnelOf, 900)}
      />,
      FRAME,
    ),
  概览_没有数据: () =>
    inFrame(
      <Dashboard
        {...COMMON}
        summary={nothing}
        trend={nothing}
        sources={nothing}
        onConnect={todo}
      />,
      FRAME,
    ),
  概览_工作台: () => <Desk />,
  概览_处理待办: () => <Desk handling="todo-1" />,
} satisfies Screens;
