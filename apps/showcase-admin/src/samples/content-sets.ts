import type { Content, ContentStatus } from "../layouts/content";
import { NO_FILTER, type Sort } from "../layouts/content-filter";
import type { ContentRecord } from "../layouts/content-records";
import type { ContentView } from "../layouts/use-content-list";
import { CONTENTS } from "./content";

// 列表、筛选、详情这几类页面用的内容

/** 登录的人 */
export const ME = "张三";
/** 设计稿画的是这一天。“2 小时前”“昨天”都从它算 */
export const NOW = "2026-12-23 16:30";

export const NEWEST: Sort = { key: "updated", direction: "desc" };

/** 四个视图，数量由数据算出来。sort 是每个视图存着的排序 */
export const viewsOf = (sort?: Sort): readonly ContentView[] => [
  { value: "all", label: "全部", filter: NO_FILTER, sort, fixed: true },
  {
    value: "mine",
    label: "待我处理",
    filter: {
      ...NO_FILTER,
      rules: [
        { id: "1", field: "status", operator: "in", value: ["待处理"] },
        { id: "2", field: "owner", operator: "in", value: [ME] },
      ],
    },
    sort,
  },
  {
    value: "month",
    label: "本月新增",
    filter: {
      ...NO_FILTER,
      rules: [{ id: "1", field: "created", operator: "notBefore", value: "2026-12-01" }],
    },
    sort,
  },
  {
    value: "disabled",
    label: "已停用",
    filter: {
      ...NO_FILTER,
      rules: [{ id: "1", field: "status", operator: "in", value: ["停用"] }],
    },
    sort,
  },
];

type Row = [string, ContentStatus, string, string, number, string];

/** 另写几条，占用 replaced 原来的编号，总数不变 */
const written = (rows: readonly Row[], replaced: readonly Content[], kind: string): Content[] =>
  rows.map(([name, status, owner, department, amount, updated], index) => {
    const base = replaced[index] as Content;
    return { ...base, name, status, owner, department, amount, updated, kind, remark: undefined };
  });
const others = (replaced: readonly Content[]) => {
  const ids = new Set(replaced.map(({ id }) => id));
  return CONTENTS.filter(({ id }) => !ids.has(id));
};

/** “待我处理”的 12 条，照设计稿“筛选_保存的视图” */
const MINE: readonly Row[] = [
  ["秋季活动方案", "待处理", ME, "市场部", 48000, "2026-12-22 18:42"],
  ["供应商名单", "待处理", ME, "采购部", 860, "2026-12-22 09:15"],
  ["门店巡检记录", "待处理", ME, "运营部", 1200, "2026-12-18 17:36"],
  ["客户回访名单", "待处理", ME, "市场部", 720, "2026-12-17 15:12"],
  ["网站改版计划", "待处理", ME, "产品部", 36000, "2026-12-15 14:08"],
  ["年度预算表", "待处理", ME, "财务部", 18200, "2026-12-14 16:40"],
  ["合同续签清单", "待处理", ME, "法务部", 0, "2026-12-14 10:05"],
  ["新品上架计划", "待处理", ME, "产品部", 9600, "2026-12-12 15:28"],
  ["库存盘点差异", "待处理", ME, "采购部", 2140, "2026-12-11 11:52"],
  ["门店排班表", "待处理", ME, "运营部", 0, "2026-12-10 17:20"],
  ["客户投诉记录", "待处理", ME, "市场部", 0, "2026-12-09 09:48"],
  ["发票核对清单", "待处理", ME, "财务部", 5380, "2026-12-08 14:15"],
];
const mine = CONTENTS.filter(({ status, owner }) => status === "待处理" && owner === ME);
export const WITH_MINE: readonly Content[] = [...written(MINE, mine, "清单"), ...others(mine)];

/** 名称里带“报表”的 24 条，前 13 条照设计稿“筛选_高级” */
const REPORTS: readonly Row[] = [
  ["季度经营报表", "启用", "张三", "产品部", 12800, "2026-12-22 10:30"],
  ["渠道销售报表", "启用", "李四", "运营部", 3260, "2026-12-21 11:30"],
  ["门店客流报表", "进行中", "王五", "市场部", 48000, "2026-12-20 12:30"],
  ["会员增长报表", "待处理", "赵六", "采购部", 860, "2026-12-19 13:30"],
  ["活动复盘报表", "启用", "孙七", "财务部", 5600, "2026-12-18 14:30"],
  ["库存周转报表", "启用", "周八", "产品部", 9450, "2026-12-17 15:30"],
  ["客服工单报表", "进行中", "吴九", "运营部", 1200, "2026-12-16 16:30"],
  ["培训完成报表", "待处理", "郑十", "市场部", 720, "2026-12-15 17:30"],
  ["预算执行报表", "启用", "张三", "采购部", 2380, "2026-12-14 10:30"],
  ["退货原因报表", "启用", "李四", "运营部", 1640, "2026-12-13 11:30"],
  ["区域业绩报表", "进行中", "王五", "市场部", 26500, "2026-12-12 12:30"],
  ["渠道成本报表", "启用", "赵六", "采购部", 7920, "2026-12-11 13:30"],
  ["新品试销报表", "待处理", "孙七", "产品部", 3100, "2026-12-10 14:30"],
  ["采购到货报表", "启用", "周八", "采购部", 4280, "2026-12-09 15:30"],
  ["应收账款报表", "启用", "吴九", "财务部", 15600, "2026-12-08 16:30"],
  ["会员复购报表", "进行中", "郑十", "运营部", 2960, "2026-12-07 17:30"],
  ["广告投放报表", "启用", "张三", "市场部", 32000, "2026-12-06 10:30"],
  ["配送时效报表", "启用", "李四", "运营部", 1880, "2026-12-05 11:30"],
  ["税费缴纳报表", "停用", "王五", "财务部", 0, "2026-12-04 12:30"],
  ["版本发布报表", "启用", "赵六", "产品部", 640, "2026-12-03 13:30"],
  ["供应商评分报表", "启用", "孙七", "采购部", 1320, "2026-12-02 14:30"],
  ["展会线索报表", "待处理", "周八", "市场部", 8700, "2026-12-01 15:30"],
  ["费用报销报表", "启用", "吴九", "财务部", 5240, "2026-11-30 16:30"],
  ["用户反馈报表", "启用", "郑十", "产品部", 960, "2026-11-29 17:30"],
];
const reports = CONTENTS.filter(({ name }) => name.includes("报表"));
export const WITH_REPORTS: readonly Content[] = [
  // 都是十月以前建的，早于条件里的 12 月 23 日
  ...written(REPORTS, reports, "报表").map((item, index) => ({
    ...item,
    created: `2026-0${9 - Math.floor(index / 6)}-${String(28 - index).padStart(2, "0")} 10:20`,
  })),
  // 别的不能再叫“报表”，不然筛出来就不是 24 条了
  ...others(reports.slice(0, REPORTS.length)).map((item) => ({
    ...item,
    name: item.name.replace("报表", "汇总表"),
  })),
];

/** 待处理的都不在财务部，两个条件一起就筛不出来 */
export const WITHOUT_FINANCE_TODO: readonly Content[] = CONTENTS.map((item) =>
  item.status === "待处理" && item.department === "财务部"
    ? { ...item, department: "采购部" }
    : item,
);

/** 操作记录。第一条照设计稿“列表_抽屉查看”，其余的按创建和更新时间写 */
export const recordsOf = ({ id, owner, status, created, updated }: Content): ContentRecord[] => {
  const first = { id: "created", name: owner, action: "创建了这条内容", time: created };
  if (id === "A-1024")
    return [
      {
        id: "changed",
        name: "张三",
        action: "修改了 2 个字段",
        time: "2026-12-23 14:30",
        changes: [
          { field: "状态", from: "停用", to: "启用" },
          { field: "负责人", from: "李四", to: "张三" },
        ],
      },
      {
        id: "comment",
        name: "李四",
        action: "发表了评论",
        time: "2026-12-23 11:08",
        comment: "数据已经核对过，可以发布。",
      },
      first,
    ];
  const change = { field: "状态", from: status === "启用" ? "进行中" : "启用", to: status };
  return [
    { id: "changed", name: owner, action: "修改了 1 个字段", time: updated, changes: [change] },
    first,
  ];
};
