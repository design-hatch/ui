import { type RangePreset, rangePresets } from "@/components/ui/date";
import {
  dateOperators,
  type FilterField,
  multiOperators,
  numberOperators,
  textOperators,
} from "@/components/ui/filter-builder";
import { fieldOf, operatorOf } from "@/components/ui/filter-rules";
import { type Content, STATUS_TONES } from "./content";
import { describeRule, type Rule } from "./content-filter";

/** 选择框、日期框写得出来的条件：这几个字段各是“属于几个”或“在一段时间里” */
const BASIC: Readonly<Record<string, "in" | "between">> = {
  status: "in",
  department: "in",
  owner: "in",
  updated: "between",
};
export const isBasic = ({ field, operator }: Rule) => BASIC[field] === operator;

export type ContentFields = {
  /** “更多筛选”里能用的全部字段 */
  all: readonly FilterField[];
  /** “添加条件”里直接列出来的几个，值从 options 里选；没有 options 的选一段日期 */
  basic: readonly { key: string; label: string; options?: readonly Option[] }[];
  ranges: readonly RangePreset[];
  statuses: readonly Option[];
  departments: readonly Option[];
  /** 条件栏里“字段：值”的两半 */
  describe: (rule: Rule) => { field: string; value: string };
};
type Option = { value: string; label: string };

const asOptions = (labels: Iterable<string>): Option[] =>
  [...new Set(labels)].map((label) => ({ value: label, label }));

/** 设计稿里状态按这个顺序列 */
const STATUSES = [
  "启用",
  "停用",
  "待处理",
  "进行中",
] as const satisfies (keyof typeof STATUS_TONES)[];

/** 能按哪些字段筛。部门和负责人从数据里取，所以换一批数据也对得上 */
export function contentFields(
  contents: readonly Content[],
  /** 今天是哪一天，“近 30 天”从它往前数 */
  today: string,
  /** 登录的人，条件里写成“我” */
  me?: string,
): ContentFields {
  const statuses = asOptions(STATUSES);
  const departments = asOptions(contents.map(({ department }) => department));
  const owners = asOptions(contents.map(({ owner }) => owner)).map((option) =>
    option.value === me ? { ...option, label: `${me}（我）` } : option,
  );
  const ranges = rangePresets(today);
  const pick = (options: readonly Option[]) => multiOperators({ options, required: true });
  const all: FilterField[] = [
    { key: "name", label: "名称", operators: textOperators({ required: true }) },
    { key: "id", label: "编号", operators: textOperators({ required: true }) },
    { key: "status", label: "状态", operators: pick(statuses) },
    {
      key: "kind",
      label: "类型",
      operators: pick(asOptions(contents.map(({ kind }) => kind))),
    },
    { key: "owner", label: "负责人", operators: pick(owners) },
    { key: "department", label: "部门", operators: pick(departments) },
    { key: "quantity", label: "数量", operators: numberOperators({ min: 0, required: true }) },
    { key: "amount", label: "金额", operators: numberOperators({ min: 0, required: true }) },
    {
      key: "progress",
      label: "完成度",
      operators: numberOperators({ min: 0, max: 100, required: true }),
    },
    { key: "created", label: "创建时间", operators: dateOperators({ required: true }) },
    { key: "updated", label: "更新时间", operators: dateOperators({ required: true }) },
    { key: "remark", label: "备注", operators: textOperators() },
  ];
  return {
    all,
    basic: [
      { key: "status", label: "状态", options: statuses },
      { key: "department", label: "部门", options: departments },
      { key: "owner", label: "负责人", options: owners },
      { key: "updated", label: "更新时间" },
    ],
    ranges,
    statuses,
    departments,
    describe: (rule) => ({
      field: fieldOf(all, rule)?.label ?? rule.field,
      value: describeRule(rule, { operator: operatorOf(all, rule)?.label ?? "", ranges, me }),
    }),
  };
}
