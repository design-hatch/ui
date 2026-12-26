import type { LogAction, LogChange, LogEntry } from "../layouts/logs";

type Seed = [
  time: string,
  by: string,
  action: LogAction,
  target: string | undefined,
  source: LogEntry["source"],
  more?: Pick<LogEntry, "failure" | "changes">,
];

// 来源都是文档专用的地址（192.0.2.0/24、198.51.100.0/24），不是谁真的在用的
const web = (address: string) => ({ address, via: "网页" }) as const;
const PHONE = { address: "198.51.100.7", via: "手机" } as const;

const created = (owner: string, department: string): LogChange[] => [
  { field: "负责人", to: owner },
  { field: "部门", to: department },
  { field: "状态", to: "草稿" },
];

/** 设计稿“系统_操作日志”画出来的 14 条 */
const SEEDS: readonly Seed[] = [
  [
    "2026-12-23 14:30:12",
    "张三",
    "修改",
    "季度经营报表",
    web("192.0.2.10"),
    {
      changes: [
        { field: "状态", from: "待审核", to: "已发布" },
        { field: "金额", from: "¥12,000.00", to: "¥12,800.00" },
        { field: "说明", to: "补上了线下门店的数据，按实际到账金额重新算过。" },
      ],
    },
  ],
  [
    "2026-12-23 14:12:45",
    "李四",
    "导出",
    "成员列表，128 条",
    web("192.0.2.24"),
    {
      changes: [
        { field: "格式", to: "Excel（xlsx）" },
        { field: "字段", to: "姓名、邮箱、部门、角色" },
      ],
    },
  ],
  [
    "2026-12-23 11:08:03",
    "王五",
    "登录",
    undefined,
    PHONE,
    { failure: "密码不对，这是第 2 次。再错 3 次会锁定 15 分钟。" },
  ],
  [
    "2026-12-23 10:56:31",
    "张三",
    "新建",
    "秋季活动方案",
    web("192.0.2.10"),
    { changes: created("张三", "市场部") },
  ],
  [
    "2026-12-23 09:40:20",
    "赵六",
    "删除",
    "旧版价格表",
    web("192.0.2.33"),
    {
      changes: [
        { field: "负责人", from: "赵六" },
        { field: "部门", from: "采购部" },
        { field: "状态", from: "已停用" },
      ],
    },
  ],
  [
    "2026-12-22 18:42:09",
    "孙七",
    "修改",
    "财务的角色权限",
    web("192.0.2.41"),
    {
      changes: [
        { field: "报表，导出", from: "不能", to: "能" },
        { field: "能看到哪些数据", from: "本部门", to: "全部" },
      ],
    },
  ],
  [
    "2026-12-22 16:15:57",
    "系统",
    "停用",
    "吴九，超过 60 天未登录",
    undefined,
    { changes: [{ field: "状态", from: "启用", to: "停用" }] },
  ],
  [
    "2026-12-22 15:03:28",
    "周八",
    "修改",
    "年会物料清单",
    { address: "192.0.2.52", via: "接口" },
    { changes: [{ field: "数量", from: "320", to: "360" }] },
  ],
  ["2026-12-22 09:15:44", "李四", "登录", undefined, web("192.0.2.24")],
  [
    "2026-12-21 17:48:30",
    "王五",
    "修改",
    "门店巡检记录",
    PHONE,
    { changes: [{ field: "完成度", from: "60%", to: "85%" }] },
  ],
  [
    "2026-12-21 16:05:02",
    "赵六",
    "新建",
    "客户回访名单",
    web("192.0.2.33"),
    { changes: created("赵六", "采购部") },
  ],
  [
    "2026-12-21 11:27:19",
    "孙七",
    "导出",
    "操作日志，12 月上旬",
    web("192.0.2.41"),
    {
      changes: [
        { field: "格式", to: "CSV" },
        { field: "字段", to: "时间、操作人、动作、对象、来源、结果" },
      ],
    },
  ],
  ["2026-12-21 09:02:36", "周八", "登录", undefined, web("192.0.2.52")],
  [
    "2026-12-20 16:40:08",
    "张三",
    "修改",
    "培训课程表",
    web("192.0.2.10"),
    { changes: [{ field: "负责人", from: "周八", to: "张三" }] },
  ],
];

/** 谁平时从哪里来 */
const PEOPLE = [
  ["张三", "市场部", web("192.0.2.10")],
  ["李四", "运营部", web("192.0.2.24")],
  ["王五", "市场部", PHONE],
  ["赵六", "采购部", web("192.0.2.33")],
  ["孙七", "财务部", web("192.0.2.41")],
  ["周八", "行政部", web("192.0.2.52")],
] as const;
const TARGETS = [
  "季度经营报表",
  "培训课程表",
  "门店巡检记录",
  "客户回访名单",
  "年会物料清单",
  "供应商名录",
  "秋季活动方案",
  "库存盘点表",
  "差旅报销说明",
  "新员工手册",
  "官网改版计划",
] as const;
const CHANGES: readonly LogChange[] = [
  { field: "状态", from: "草稿", to: "待审核" },
  { field: "负责人", from: "周八", to: "李四" },
  { field: "数量", from: "120", to: "150" },
  { field: "完成度", from: "40%", to: "75%" },
];
const at = <Item>(items: readonly Item[], index: number) => items[index % items.length] as Item;

function more(index: number): Omit<LogEntry, "id" | "time"> {
  const [by, department, source] = at(PEOPLE, index * 5 + Math.floor(index / 6));
  const target = at(TARGETS, index * 7);
  // 登录最多，其次是修改，删除最少
  const kind = index % 20;
  if (kind < 8)
    return {
      by,
      action: "登录",
      source,
      failure: index % 60 === 7 ? "密码不对，这是第 1 次。再错 4 次会锁定 15 分钟。" : undefined,
    };
  if (kind < 14)
    return {
      by,
      action: "修改",
      target,
      source,
      changes: [at(CHANGES, index), at(CHANGES, index + 1)],
    };
  if (kind < 17) return { by, action: "新建", target, source, changes: created(by, department) };
  if (kind < 19)
    return {
      by,
      action: "导出",
      target: `内容列表，${120 + ((index * 37) % 900)} 条`,
      source,
      changes: [{ field: "格式", to: index % 2 ? "Excel（xlsx）" : "CSV" }],
    };
  return {
    by,
    action: "删除",
    target,
    source,
    changes: [
      { field: "负责人", from: by },
      { field: "部门", from: department },
    ],
  };
}

const secondsOf = (time: string) => Date.parse(`${time.replace(" ", "T")}Z`) / 1000;
const timeOf = (seconds: number) =>
  new Date(seconds * 1000).toISOString().slice(0, 19).replace("T", " ");

/** 在一段时间里从新到旧匀着排几条，每条错开一点，看起来不整齐 */
const spread = (from: string, to: string, count: number, start: number) => {
  const step = (secondsOf(to) - secondsOf(from)) / count;
  return Array.from({ length: count }, (_, index) => ({
    ...more(start + index),
    time: timeOf(Math.floor(secondsOf(to) - index * step - ((index * 37) % Math.floor(step)))),
  }));
};

/** 最近 7 天一共这么多，照设计稿 */
const RECENT = 2316;
/** 从新到旧。再往前到 12 月 1 日还有一些，换日期时用得上 */
export const LOGS: readonly LogEntry[] = [
  ...SEEDS.map(([time, by, action, target, source, rest]) => ({
    time,
    by,
    action,
    target,
    source,
    ...rest,
  })),
  ...spread("2026-12-17 00:04:00", "2026-12-20 16:38:00", RECENT - SEEDS.length, 0),
  ...spread("2026-12-01 08:00:00", "2026-12-16 23:50:00", 1684, RECENT),
].map((entry, index, all) => ({
  ...entry,
  id: `LOG-${String(180000 + all.length - index)}`,
}));

export const LOG_PEOPLE = ["张三", "李四", "王五", "赵六", "孙七", "周八", "系统"] as const;
