import type { OrgPerson } from "../layouts/people";
import { nameAt } from "./names";

export const PEOPLE_DEPARTMENTS = [
  "产品部",
  "运营部",
  "市场部",
  "采购部",
  "财务部",
  "行政部",
  "人事部",
] as const;
export const PEOPLE_ROLES = ["管理员", "编辑者", "查看者", "财务", "审核员"] as const;

type Department = (typeof PEOPLE_DEPARTMENTS)[number];
type Role = (typeof PEOPLE_ROLES)[number];

type Seed = [name: string, email: string, department: Department, role: Role, seen: string];

/** 设计稿“系统_成员”画出来的 11 位。吴九是停用的 */
const SEEDS: readonly Seed[] = [
  ["张三", "zhangsan", "产品部", "管理员", "2026-12-23 14:30"],
  ["李四", "lisi", "运营部", "编辑者", "2026-12-23 11:08"],
  ["王五", "wangwu", "市场部", "编辑者", "2026-12-22 18:42"],
  ["赵六", "zhaoliu", "采购部", "查看者", "2026-12-22 09:15"],
  ["孙七", "sunqi", "财务部", "财务", "2026-12-21 16:20"],
  ["周八", "zhouba", "行政部", "查看者", "2026-12-19 10:02"],
  ["吴九", "wujiu", "运营部", "查看者", "2026-10-08 17:36"],
  ["郑十", "zhengshi", "人事部", "编辑者", "2026-12-18 09:40"],
  ["陈一", "chenyi", "产品部", "编辑者", "2026-12-17 15:12"],
  ["刘二", "liuer", "运营部", "查看者", "2026-12-16 11:25"],
  ["黄三", "huangsan", "市场部", "编辑者", "2026-12-15 14:08"],
];

/** 其余的各角色几位。加上面的 11 位，正好是角色权限那一屏写的人数，一共 128 */
const REST: readonly [Role, number][] = [
  ["管理员", 2],
  ["审核员", 3],
  ["财务", 7],
  ["编辑者", 41],
  ["查看者", 64],
];
const roles = REST.flatMap(([role, count]) => Array.from({ length: count }, () => role));
const COUNT = roles.length;
/** 隔几个取一个，几种角色才会交错着排。31 和总数没有公约数，每个都取得到 */
const roleAt = (index: number) => roles[(index * 31) % COUNT] as Role;

const PENDING = 6;
const STOPPED = new Set([20, 57]);

/** 从 time 往前数几分钟 */
const minutesBefore = (time: string, minutes: number) =>
  new Date(Date.parse(`${time.replace(" ", "T")}:00Z`) - minutes * 60_000)
    .toISOString()
    .slice(0, 16)
    .replace("T", " ");

const others = Array.from({ length: COUNT }, (_, index): OrgPerson => {
  const { name, spelling } = nameAt(index);
  const pending = index >= COUNT - PENDING;
  const base = {
    id: spelling,
    email: `${spelling}@example.com`,
    department: PEOPLE_DEPARTMENTS[index % PEOPLE_DEPARTMENTS.length] as Department,
    role: roleAt(index),
  };
  if (pending)
    return {
      ...base,
      name: "",
      state: "待加入",
      invited: minutesBefore("2026-12-22 17:40", (index - COUNT + PENDING) * 1130),
    };
  const stopped = STOPPED.has(index);
  return {
    ...base,
    name,
    state: stopped ? "停用" : "启用",
    seen: minutesBefore(stopped ? "2026-09-18 10:20" : "2026-12-15 11:46", index * 257),
  };
});

export const PEOPLE: readonly OrgPerson[] = [
  ...SEEDS.map(([name, email, department, role, seen]): OrgPerson => ({
    id: email,
    name,
    email: `${email}@example.com`,
    department,
    role,
    state: name === "吴九" ? "停用" : "启用",
    seen,
  })),
  ...others,
];

/** 登录的人，值是 id */
export const MY_ID = "zhangsan";
export const INVITE_LINK = "https://example.com/join/k7m2-9x4p";
/** 设计稿“系统_邀请成员”已经填好的几个 */
export const INVITED = ["zhang@example.com", "li@example.com", "wang@example.com"];
