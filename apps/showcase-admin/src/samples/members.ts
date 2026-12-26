import type { Department, Member, MemberRole } from "../layouts/members";

export const DEPARTMENT_TREE: readonly Department[] = [
  {
    id: "hq",
    name: "总部",
    children: [
      {
        id: "product",
        name: "产品部",
        children: [
          { id: "design", name: "设计组" },
          { id: "dev", name: "研发组" },
        ],
      },
      {
        id: "operation",
        name: "运营部",
        children: [
          { id: "editorial", name: "内容组" },
          { id: "service", name: "客服组" },
        ],
      },
      {
        id: "finance",
        name: "财务部",
        children: [
          { id: "accounting", name: "会计组" },
          { id: "tax", name: "税务组" },
        ],
      },
    ],
  },
];

type Seed = [name: string, email: string, title: string, role: MemberRole, department: string];

/** 设计稿“列表_左树右表”画出来的 12 位，都在产品部 */
const SEEDS: readonly Seed[] = [
  ["张三", "zhangsan", "产品经理", "管理员", "dev"],
  ["李四", "lisi", "设计师", "成员", "design"],
  ["王五", "wangwu", "设计师", "成员", "design"],
  ["赵六", "zhaoliu", "研发工程师", "成员", "dev"],
  ["孙七", "sunqi", "研发工程师", "成员", "dev"],
  ["周八", "zhouba", "测试工程师", "成员", "dev"],
  ["吴九", "wujiu", "实习生", "访客", "dev"],
  ["郑十", "zhengshi", "研发工程师", "成员", "dev"],
  ["陈一", "chenyi", "测试工程师", "成员", "dev"],
  ["刘二", "liuer", "设计师", "成员", "design"],
  ["黄三", "huangsan", "研发工程师", "成员", "dev"],
  ["林四", "linsi", "研发工程师", "成员", "dev"],
];

const SURNAMES = [
  ["何", "he"],
  ["郭", "guo"],
  ["马", "ma"],
  ["罗", "luo"],
  ["梁", "liang"],
  ["宋", "song"],
  ["唐", "tang"],
  ["许", "xu"],
  ["韩", "han"],
  ["冯", "feng"],
  ["邓", "deng"],
  ["曹", "cao"],
] as const;
const NUMBERS = [
  ["一", "yi"],
  ["二", "er"],
  ["三", "san"],
  ["四", "si"],
  ["五", "wu"],
  ["六", "liu"],
  ["七", "qi"],
  ["八", "ba"],
  ["九", "jiu"],
  ["十", "shi"],
] as const;

/** 其余的：每个部门再补几位，加起来正好是树上写的人数 */
const REST: readonly [department: string, count: number, titles: readonly string[]][] = [
  ["design", 6, ["设计师", "插画师"]],
  ["dev", 18, ["研发工程师", "测试工程师", "产品经理"]],
  ["editorial", 20, ["编辑", "内容运营", "活动策划"]],
  ["service", 28, ["客服专员", "客服主管"]],
  ["accounting", 8, ["会计", "出纳"]],
  ["tax", 4, ["税务专员"]],
  // 直接在总部、不在下面哪个部门里的
  ["hq", 32, ["行政专员", "人事专员", "法务专员", "采购专员"]],
];
const places = REST.flatMap(([department, count, titles]) =>
  Array.from({ length: count }, (_, index) => ({
    department,
    title: titles[index % titles.length] as string,
  })),
);
const others = places.map(({ department, title }, index): Seed => {
  const [surname, spelling] = SURNAMES[index % SURNAMES.length] as (typeof SURNAMES)[number];
  const [number, sound] = NUMBERS[
    Math.floor(index / SURNAMES.length) % NUMBERS.length
  ] as (typeof NUMBERS)[number];
  const role = index % 29 === 5 ? "管理员" : index % 11 === 7 ? "访客" : "成员";
  return [surname + number, spelling + sound, title, role, department];
});

/** 从 2026-09-10 往前，每位早一个月、晚一天，到 28 日再从 1 日数起 */
const joinedOf = (index: number) => {
  const months = 2026 * 12 + 8 - (index % 60);
  const day = ((9 + index) % 28) + 1;
  const two = (value: number) => String(value).padStart(2, "0");
  return `${Math.floor(months / 12)}-${two((months % 12) + 1)}-${two(day)}`;
};

export const MEMBERS: readonly Member[] = [...SEEDS, ...others].map(
  ([name, email, title, role, department], index) => ({
    id: email,
    name,
    email: `${email}@example.com`,
    title,
    role,
    enabled: name !== "吴九" && index % 23 !== 20,
    joined: joinedOf(index),
    department,
  }),
);
