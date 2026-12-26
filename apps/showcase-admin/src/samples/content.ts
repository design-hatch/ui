import type { Content, ContentStatus } from "../layouts/content";

export { type Content, type ContentStatus, formatAmount, STATUS_TONES } from "../layouts/content";

/** 名称、状态、类型、负责人、部门、数量、金额、完成度、创建时间、更新时间、备注 */
type Seed = [
  string,
  ContentStatus,
  string,
  string,
  string,
  number,
  number,
  number,
  string,
  string,
  string?,
];

/** 设计稿“框架_已滚动”里的 20 条，正好是第 1 页。多出来的几列照“列表_宽表” */
const SEEDS: readonly Seed[] = [
  // 创建时间和备注照抽屉、详情写。宽表里画的不一样，要滚过去才看得到
  [
    "季度经营报表",
    "启用",
    "报表",
    "张三",
    "产品部",
    128,
    12800,
    100,
    "2026-12-01 09:20",
    "2026-12-23 14:30",
  ],
  [
    "新人入职手册",
    "启用",
    "文档",
    "李四",
    "运营部",
    36,
    3260,
    100,
    "2026-09-21 10:05",
    "2026-12-23 11:08",
    "入职当天发放",
  ],
  [
    "秋季活动方案",
    "进行中",
    "方案",
    "王五",
    "市场部",
    12,
    48000,
    60,
    "2026-09-02 15:40",
    "2026-12-22 18:42",
    "预算待确认",
  ],
  [
    "供应商名单",
    "待处理",
    "名单",
    "赵六",
    "采购部",
    54,
    860,
    35,
    "2026-08-17 09:30",
    "2026-12-22 09:15",
    "新增 2 家",
  ],
  [
    "旧版价格表",
    "停用",
    "报表",
    "孙七",
    "财务部",
    0,
    0,
    100,
    "2026-03-11 14:22",
    "2026-12-20 16:20",
    "已由新表代替",
  ],
  [
    "年会物料清单",
    "启用",
    "清单",
    "周八",
    "行政部",
    240,
    9450,
    80,
    "2026-11-05 11:18",
    "2026-12-19 10:02",
  ],
  [
    "门店巡检记录",
    "进行中",
    "记录",
    "吴九",
    "运营部",
    18,
    1200,
    45,
    "2026-11-12 08:50",
    "2026-12-18 17:36",
    "还差 3 家门店",
  ],
  [
    "培训课程表",
    "启用",
    "表单",
    "郑十",
    "人事部",
    24,
    5600,
    100,
    "2026-10-26 13:05",
    "2026-12-18 09:40",
    "一月课程已排好",
  ],
  [
    "客户回访名单",
    "待处理",
    "名单",
    "张三",
    "市场部",
    86,
    720,
    20,
    "2026-11-20 16:45",
    "2026-12-17 15:12",
  ],
  [
    "仓库盘点表",
    "启用",
    "报表",
    "李四",
    "采购部",
    1204,
    2380,
    100,
    "2026-11-30 09:00",
    "2026-12-16 11:25",
    "月底盘点",
  ],
  [
    "网站改版计划",
    "进行中",
    "方案",
    "王五",
    "产品部",
    8,
    36000,
    55,
    "2026-09-28 11:00",
    "2026-12-15 14:08",
    "第二阶段",
  ],
  [
    "合同模板",
    "启用",
    "文档",
    "赵六",
    "法务部",
    65,
    0,
    100,
    "2026-07-08 14:12",
    "2026-12-12 10:50",
  ],
  [
    "审批流程图",
    "启用",
    "文档",
    "孙七",
    "行政部",
    3,
    0,
    100,
    "2026-06-02 09:45",
    "2026-12-11 09:30",
    "第 3 版",
  ],
  [
    "会议纪要",
    "启用",
    "记录",
    "周八",
    "产品部",
    312,
    0,
    100,
    "2026-05-19 13:30",
    "2026-12-10 16:05",
    "每周一更新",
  ],
  [
    "差旅标准",
    "启用",
    "文档",
    "吴九",
    "财务部",
    27,
    1500,
    100,
    "2026-04-14 10:08",
    "2026-12-10 09:30",
    "年底复核",
  ],
  [
    "年度预算表",
    "待处理",
    "报表",
    "郑十",
    "财务部",
    48,
    18200,
    30,
    "2026-11-02 10:30",
    "2026-12-09 15:20",
    "等各部门回填",
  ],
  [
    "值班安排表",
    "启用",
    "表单",
    "李四",
    "行政部",
    31,
    0,
    100,
    "2026-10-30 16:20",
    "2026-12-08 17:45",
    "每月排一次",
  ],
  [
    "办公用品申领",
    "启用",
    "表单",
    "周八",
    "行政部",
    152,
    640,
    100,
    "2026-08-24 09:15",
    "2026-12-08 10:12",
  ],
  [
    "设备台账",
    "启用",
    "清单",
    "赵六",
    "采购部",
    416,
    27300,
    90,
    "2026-05-06 11:40",
    "2026-12-05 14:36",
    "新到 12 台",
  ],
  [
    "固定资产清单",
    "启用",
    "清单",
    "孙七",
    "财务部",
    890,
    64000,
    100,
    "2026-02-18 15:00",
    "2026-12-04 09:20",
    "每年盘点一次",
  ],
];

/** 每个部门的内容归在哪一类 */
const CATEGORIES: Readonly<Record<string, string>> = {
  产品部: "经营分析",
  运营部: "制度流程",
  市场部: "活动方案",
  采购部: "采购供应",
  财务部: "财务预算",
  人事部: "培训资料",
};

const COUNT = 1284;
/** 宽表的合计行 */
const TOTAL = { quantity: 86412, amount: 4_286_930 };

const at = (time: string) => Date.parse(`${time.replace(" ", "T")}:00Z`);
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const textOf = (time: number) => new Date(time).toISOString().slice(0, 16).replace("T", " ");

/**
 * 第 1 页以后的更新时间，越往后越早。前 122 条在近 30 天里，其中启用和停用的正好 86 条；
 * 前 105 条里有 86 条是这个月建的，对应“本月新增”
 */
const updatedAt = (index: number) => {
  if (index < 105) return at("2026-12-04 08:00") - (index - 20) * 55 * MINUTE;
  if (index < 122) return at("2026-11-30 17:20") - (index - 105) * 8 * HOUR;
  return at("2026-11-23 17:40") - (index - 122) * 3 * HOUR;
};
const createdAt = (index: number) =>
  index < 105
    ? updatedAt(index) - 40 * MINUTE
    : updatedAt(index) - (3 + ((index * 7) % 90)) * 24 * HOUR;

/** 第 1 页以后的数量和金额，每一轮不一样多 */
const SCALES = [0.2, 0.32, 0.24, 0.28, 0.36, 0.22, 0.31];

function build(index: number): Content {
  const [
    name,
    status,
    kind,
    owner,
    department,
    quantity,
    amount,
    progress,
    created,
    updated,
    remark,
  ] = SEEDS[index % SEEDS.length] as Seed;
  const round = Math.floor(index / SEEDS.length);
  // 编号从 A-1024 往下排到 A-1，再往后是去年的旧编号，按编号倒着排时和这里的先后一样
  const id = index < 1024 ? `A-${1024 - index}` : `2025-${String(COUNT - index).padStart(3, "0")}`;
  const more = {
    category: CATEGORIES[department] ?? "制度流程",
    start: "2026-10-01",
    end: "2026-12-31",
  };
  if (round === 0)
    return {
      id,
      name,
      status,
      kind,
      owner,
      department,
      quantity,
      amount,
      progress,
      created,
      updated,
      remark,
      note: index === 0 ? "四个季度的收入、成本和利润，按部门汇总。" : "",
      ...more,
    };
  // “已停用”一共 8 条，“待我处理”一共 12 条，多出来的都算启用了
  const done = (status === "停用" && round >= 8) || (owner === "张三" && round >= 12);
  const scale = SCALES[round % SCALES.length] ?? 1;
  return {
    id,
    name: `${done && status === "停用" ? "价格表" : name} ${round + 1}`,
    status: done ? "启用" : status,
    kind,
    owner,
    department,
    quantity: Math.round(quantity * scale * 1.265),
    amount: Math.round((amount * scale) / 10) * 10,
    progress: done ? 100 : progress,
    created: textOf(createdAt(index)),
    updated: textOf(updatedAt(index)),
    note: "",
    ...more,
  };
}

/** 1,284 条，够翻 65 页 */
export const CONTENTS: readonly Content[] = (() => {
  const all = Array.from({ length: COUNT }, (_, index) => build(index));
  const last = all[COUNT - 1];
  if (last)
    for (const key of ["quantity", "amount"] as const)
      last[key] += TOTAL[key] - all.reduce((sum, item) => sum + item[key], 0);
  return all;
})();

export const DEPARTMENTS = [...new Set(SEEDS.map(([, , , , department]) => department))];
