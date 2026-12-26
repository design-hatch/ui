// 内容列表怎么筛、怎么排、怎么合计，不碰界面，测试直接加载这个文件。
//
// 工具带的选择框、条件栏、“更多筛选”面板说的是同一份筛选，合起来只有一个规则：每一条都要满足。
// 面板里选“全部满足”时，里面的每一条各算一条；选“任一满足”时，整个面板合起来算一条

/** 和高级筛选面板的 FilterRule 一样 */
export type Rule = { id: string; field: string; operator: string; value: unknown };
export type Query = { match: "all" | "any"; rules: readonly Rule[] };

export type ContentFilter = {
  /** 搜名称和编号 */
  keyword: string;
  /** 每一条都要满足 */
  rules: readonly Rule[];
  /** 满足其中一条就行，算作一条。空的等于没有 */
  any: readonly Rule[];
};

export type Range = { from: string; to: string };
export type Sort = { key: string; direction: "asc" | "desc" };

/** 被筛的一条，字段名就是条件里的 field */
type Item = Readonly<Record<string, unknown>>;

export const NO_FILTER: ContentFilter = { keyword: "", rules: [], any: [] };

export const isFiltered = ({ keyword, rules, any }: ContentFilter) =>
  keyword !== "" || rules.length > 0 || any.length > 0;

/* 筛 */

export const matches = (item: Item, { keyword, rules, any }: ContentFilter): boolean =>
  hasKeyword(item, keyword) &&
  rules.every((rule) => meets(item, rule)) &&
  (any.length === 0 || any.some((rule) => meets(item, rule)));

const lower = (value: unknown) => String(value).toLowerCase();
const hasKeyword = (item: Item, keyword: string) => {
  const text = keyword.trim();
  return text === "" || [item.name, item.id].some((value) => lower(value).includes(lower(text)));
};

/** 时间写成 2026-12-23 14:30。条件只写到哪一天时，也只比到哪一天 */
const cut = (value: unknown, like: unknown) =>
  typeof value === "string" && typeof like === "string" ? value.slice(0, like.length) : value;

function meets(item: Item, { field, operator, value }: Rule): boolean {
  const own = item[field];
  const missing = own === undefined || own === null || own === "";
  switch (operator) {
    case "empty":
      return missing;
    case "notEmpty":
      return !missing;
    case "in":
      return listOf(value).includes(own as string);
    case "notIn":
      return !listOf(value).includes(own as string);
    case "contains":
      return !missing && lower(own).includes(lower(value).trim());
    case "notContains":
      return missing || !lower(own).includes(lower(value).trim());
    case "equals":
      return !missing && same(own, value, DAYS.has(field));
    case "notEquals":
      return missing || !same(own, value, DAYS.has(field));
    case "between": {
      const { from, to } = value as { from: string | number; to: string | number };
      return !missing && (cut(own, from) as string) >= from && (cut(own, to) as string) <= to;
    }
  }
  if (missing) return false;
  const [mine, limit] = [cut(own, value) as string, value as string];
  switch (operator) {
    case "greater":
    case "after":
      return mine > limit;
    case "greaterOrEqual":
    case "notBefore":
      return mine >= limit;
    case "less":
    case "before":
      return mine < limit;
    case "lessOrEqual":
    case "notAfter":
      return mine <= limit;
    default:
      return true;
  }
}

/** 时间的字段，“等于”比的是哪一天 */
const DAYS: ReadonlySet<string> = new Set(["created", "updated"]);
const same = (own: unknown, value: unknown, day: boolean) =>
  day
    ? cut(own, value) === value
    : typeof own === "number"
      ? own === value
      : lower(own) === lower(value).trim();

const listOf = (value: unknown) => (Array.isArray(value) ? (value as string[]) : []);

/* 工具带上的选择框 */

const isPicked = (field: string) => (rule: Rule) => rule.field === field && rule.operator === "in";
const isRange = (field: string) => (rule: Rule) =>
  rule.field === field && rule.operator === "between";

/** 这个字段选了哪几个，没选是空的 */
export const pickedOf = ({ rules }: ContentFilter, field: string): readonly string[] =>
  listOf(rules.find(isPicked(field))?.value);

export const withPicked = (filter: ContentFilter, field: string, values: readonly string[]) =>
  put(filter, isPicked(field), values.length ? { field, operator: "in", value: values } : null);

export const rangeOf = ({ rules }: ContentFilter, field: string): Range | null =>
  (rules.find(isRange(field))?.value as Range | undefined) ?? null;

export const withRange = (filter: ContentFilter, field: string, range: Range | null) =>
  put(filter, isRange(field), range && { field, operator: "between", value: range });

/* 手机的筛选页：开始和结束、最小和最大各写各的，只写一头也算数 */

/** 没写的一头是 null */
export type Ends = { from: string | number | null; to: string | number | null };

const ONE_END = {
  updated: { from: "notBefore", to: "notAfter" },
  amount: { from: "greaterOrEqual", to: "lessOrEqual" },
} as const;
export type EndsField = keyof typeof ONE_END;

const oneEnd =
  (field: EndsField, end: keyof Ends) =>
  (rule: Rule): boolean =>
    rule.field === field && rule.operator === ONE_END[field][end];

/** 两头写在哪几条里：有“介于”就是那一条，没有就看“不早于”“不晚于”这样只管一头的 */
function endRules({ rules }: ContentFilter, field: EndsField): Rule[] {
  const both = rules.find(isRange(field));
  if (both) return [both];
  return [rules.find(oneEnd(field, "from")), rules.find(oneEnd(field, "to"))].filter(
    (rule) => rule !== undefined,
  );
}

export function endsOf(filter: ContentFilter, field: EndsField): Ends {
  const own = endRules(filter, field);
  if (own[0]?.operator === "between") return own[0].value as Ends;
  const valueOf = (end: keyof Ends) =>
    (own.find(oneEnd(field, end))?.value as string | number | undefined) ?? null;
  return { from: valueOf("from"), to: valueOf("to") };
}

/** 两头都写了是一条“介于”，只写一头是“不早于”“小于等于”这样的一条，和电脑上能加的一样 */
export function withEnds(
  filter: ContentFilter,
  field: EndsField,
  { from, to }: Ends,
): ContentFilter {
  const own = endRules(filter, field);
  const next =
    from !== null && to !== null
      ? { field, operator: "between", value: { from, to } }
      : from !== null
        ? { field, operator: ONE_END[field].from, value: from }
        : to !== null
          ? { field, operator: ONE_END[field].to, value: to }
          : null;
  const at = filter.rules.findIndex((rule) => own.includes(rule));
  const rules = filter.rules.filter((rule) => !own.includes(rule));
  if (next) rules.splice(at < 0 ? rules.length : at, 0, { ...next, id: "" });
  return numbered({ ...filter, rules });
}

/** 写反了：最小比最大还大 */
export const isReversed = ({ from, to }: Ends) => from !== null && to !== null && from > to;

/** 手机的筛选页上没有的那些条件，是在电脑上加的。它们照样生效，要列出来让人知道 */
export function rulesElsewhere(filter: ContentFilter, picked: readonly string[]): readonly Rule[] {
  const shown = new Set([
    ...picked.map((field) => filter.rules.find(isPicked(field))),
    ...endRules(filter, "updated"),
    ...endRules(filter, "amount"),
  ]);
  return filter.rules.filter((rule) => !shown.has(rule));
}

/** 条件栏里一共几条：“任一满足”的一组合起来是一条 */
export const conditionCount = ({ rules, any }: ContentFilter) =>
  rules.length + (any.length > 0 ? 1 : 0);

/** 有这一条就原地换掉，没有就加在最后，传 null 是去掉 */
function put(
  filter: ContentFilter,
  isIt: (rule: Rule) => boolean,
  next: Omit<Rule, "id"> | null,
): ContentFilter {
  const at = filter.rules.findIndex(isIt);
  const rules = [...filter.rules];
  if (at < 0) {
    if (next) rules.push({ ...next, id: "" });
  } else if (next) rules[at] = { ...next, id: "" };
  else rules.splice(at, 1);
  return numbered({ ...filter, rules });
}

export const withoutRule = (filter: ContentFilter, id: string): ContentFilter => ({
  ...filter,
  rules: filter.rules.filter((rule) => rule.id !== id),
});

/** 编号重新排一遍，两组之间也不重复 */
const numbered = ({ keyword, rules, any }: ContentFilter): ContentFilter => ({
  keyword,
  rules: rules.map((rule, index) => ({ ...rule, id: String(index + 1) })),
  any: any.map((rule, index) => ({ ...rule, id: String(rules.length + index + 1) })),
});

/* “更多筛选”面板 */

/** 打开面板时里面是什么：有“任一满足”的一组就是它，没有就是现在的全部条件 */
export const toQuery = ({ rules, any }: ContentFilter): Query =>
  any.length > 0 ? { match: "any", rules: any } : { match: "all", rules };

/** 点了“应用”。面板里没列出来的条件不动 */
export function applyQuery(filter: ContentFilter, { match, rules }: Query): ContentFilter {
  // 打开的是“任一满足”那一组时，外面的几条没有列在面板里
  const outside = filter.any.length > 0 ? filter.rules : [];
  // 只有一条时，“任一”和“全部”是一回事
  return match === "any" && rules.length > 1
    ? numbered({ ...filter, rules: outside, any: rules })
    : numbered({ ...filter, rules: [...outside, ...rules], any: [] });
}

/** 工具带上改不出来、要打开面板才能改的条件有几条，写在按钮上。有一条要写，就把面板里的全部写上 */
export function panelCount(filter: ContentFilter, isBasic: (rule: Rule) => boolean): number {
  const { rules } = toQuery(filter);
  return filter.any.length === 0 && rules.every(isBasic) ? 0 : rules.length;
}

/* 条件写成文字 */

export type Wording = {
  /** 关系符的名称，例如“早于” */
  operator: string;
  /** 现成的日期段，正好是其中一段时写它的名称，例如“近 30 天” */
  ranges?: readonly { label: string; range: Range }[];
  /** 登录的人，负责人是自己时写“我” */
  me?: string;
};

/** 条件栏里字段后面的那几个字，例如“启用、停用”“早于 2026-12-23” */
export function describeRule({ operator, value }: Rule, words: Wording): string {
  const label = words.operator;
  if (operator === "empty" || operator === "notEmpty") return label;
  if (Array.isArray(value)) {
    const names = nameList((value as string[]).map((name) => (name === words.me ? "我" : name)));
    return operator === "in" ? names : `${label} ${names}`;
  }
  if (operator === "between") {
    const { from, to } = value as { from: string | number; to: string | number };
    const known = words.ranges?.find(({ range }) => range.from === from && range.to === to);
    return known?.label ?? `${numberText(from)} 至 ${numberText(to)}`;
  }
  if (operator === "contains" || operator === "notContains") return `${label}“${String(value)}”`;
  return `${label} ${numberText(value)}`;
}

const numberText = (value: unknown) =>
  typeof value === "number" ? value.toLocaleString("en-US") : String(value);

/** 两个以内全写出来，再多写成“设计、研发等 5 个” */
export const nameList = (names: readonly string[]) =>
  names.length > 2 ? `${names.slice(0, 2).join("、")}等 ${names.length} 个` : names.join("、");

/* 视图 */

export type ViewSettings = {
  filter: ContentFilter;
  /** 没写是照原来的顺序 */
  sort?: Sort;
  /** 藏起来的列 */
  hidden?: readonly string[];
};

/** 两份设置筛出来、排出来是不是一回事。条件的先后、勾选的先后不算 */
export const sameSettings = (a: ViewSettings, b: ViewSettings) => signature(a) === signature(b);

function signature({ filter: { keyword, rules, any }, sort, hidden = [] }: ViewSettings) {
  const text = (list: readonly Rule[]) =>
    list
      .map(({ field, operator, value }) =>
        JSON.stringify([field, operator, Array.isArray(value) ? [...value].sort() : value]),
      )
      .sort();
  return JSON.stringify([
    keyword.trim(),
    text(rules),
    text(any),
    sort ? [sort.key, sort.direction] : null,
    [...hidden].sort(),
  ]);
}

/* 排序和合计 */

/** 从小到大比。文字里的数字按大小比，A-99 在 A-1024 前面 */
export function compare(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a ?? "").localeCompare(String(b ?? ""), "zh-CN", { numeric: true });
}

/** 一样大的保持原来的先后。没有 sort 就原样返回 */
export function sorted<Row extends Item>(rows: readonly Row[], sort: Sort | undefined) {
  if (!sort) return rows;
  const { key, direction } = sort;
  const sign = direction === "asc" ? 1 : -1;
  return rows.toSorted((a, b) => compare(a[key], b[key]) * sign);
}

export const totalOf = <Row extends Item>(rows: readonly Row[], key: keyof Row & string) =>
  // 先换成分再加，免得小数越加越不准
  rows.reduce((sum, row) => sum + Math.round(Number(row[key] ?? 0) * 100), 0) / 100;

/* 藏起来的列 */

/**
 * 平板上放不下的几列先不显示。hidden 是自己藏的，在哪都藏着；narrow 是平板上才藏的，
 * opened 是其中在列设置里又打开了的
 */
export const hiddenColumns = (
  hidden: readonly string[],
  narrow: readonly string[],
  opened: readonly string[],
): readonly string[] => [...new Set([...hidden, ...narrow.filter((key) => !opened.includes(key))])];

/* 翻页和前后一条 */

/**
 * 这一条的前一条、后一条，到头了是空的。改过以后不在结果里了的，
 * 从它原来的位置 was 接着往前往后，不会断掉
 */
export function neighbours<Row extends { id: string }>(rows: readonly Row[], id: string, was = -1) {
  const index = rows.findIndex((row) => row.id === id);
  if (index < 0)
    return {
      index,
      previous: was > 0 ? rows[was - 1] : undefined,
      next: was < 0 ? undefined : rows[was],
    };
  return { index, previous: index > 0 ? rows[index - 1] : undefined, next: rows[index + 1] };
}

/** 第几条在第几页，都从头数起：index 从 0，页码从 1 */
export const pageAt = (index: number, pageSize: number) => Math.floor(index / pageSize) + 1;

/* 时间 */

const minutesOf = (time: string) => Date.parse(`${time.replace(" ", "T")}:00Z`) / 60_000;

/** 卡片上的时间：2 小时前、昨天 18:42、12-19，往年的带上年份。都写成 2026-12-23 14:30 */
export function timeAgo(time: string, now: string): string {
  const [day = ""] = time.split(" ");
  const [today = ""] = now.split(" ");
  const passed = minutesOf(time) <= minutesOf(now) ? minutesOf(now) - minutesOf(time) : null;
  if (day === today && passed !== null) {
    if (passed < 1) return "刚刚";
    return passed < 60 ? `${passed} 分钟前` : `${Math.floor(passed / 60)} 小时前`;
  }
  return listTime(time, now);
}

/** 短列表上的时间：今天的写 14:30，昨天的写“昨天 18:42”，再早的只写日期 */
export function listTime(time: string, now: string): string {
  const [day = "", clock = ""] = time.split(" ");
  const days = minutesOf(`${now.slice(0, 10)} 00:00`) - minutesOf(`${day} 00:00`);
  return days === 1440 ? `昨天 ${clock}` : shortTime(time, now);
}

/** 操作记录上的时间：今天的写 14:30，今年的写 12-01，往年的带上年份 */
export function shortTime(time: string, now: string): string {
  const [day = "", clock = ""] = time.split(" ");
  if (day === now.slice(0, 10)) return clock;
  return day.slice(0, 4) === now.slice(0, 4) ? day.slice(5) : day;
}
