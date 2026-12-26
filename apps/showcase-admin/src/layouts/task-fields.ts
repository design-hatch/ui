import { rangePresets } from "@/components/ui/date";
import { dateOperators, multiOperators, textOperators } from "@/components/ui/filter-builder";
import { fieldOf, operatorOf } from "@/components/ui/filter-rules";
import { type ContentFilter, describeRule, matches } from "./content-filter";
import type { ContentFields } from "./filter-fields";
import { KIND_TONES, type Stage, type Task } from "./task";

const asOptions = (labels: Iterable<string>) =>
  [...new Set(labels)].map((label) => ({ value: label, label }));
const [URGENT, USUAL] = ["优先", "普通"] as const;

/** 任务能按哪些字段筛。工具带和内容列表是同一个，所以列叫 status */
export function taskFields(
  tasks: readonly Task[],
  stages: readonly Stage[],
  today: string,
  me: string,
): ContentFields {
  const statuses = stages.map(({ id, title }) => ({ value: id, label: title }));
  const owners = asOptions(tasks.map(({ owner }) => owner)).map((option) =>
    option.value === me ? { ...option, label: `${me}（我）` } : option,
  );
  const ranges = rangePresets(today);
  const pick = (options: readonly { value: string; label: string }[]) =>
    multiOperators({ options, required: true });
  const all = [
    { key: "name", label: "名称", operators: textOperators({ required: true }) },
    { key: "id", label: "编号", operators: textOperators({ required: true }) },
    { key: "status", label: "阶段", operators: pick(statuses) },
    { key: "kind", label: "类别", operators: pick(asOptions(Object.keys(KIND_TONES))) },
    { key: "priority", label: "优先级", operators: pick(asOptions([URGENT, USUAL])) },
    { key: "owner", label: "负责人", operators: pick(owners) },
    { key: "due", label: "截止日期", operators: dateOperators({ required: true }) },
  ];
  const titleOf = (id: string) => stages.find((stage) => stage.id === id)?.title ?? id;
  return {
    all,
    basic: [
      { key: "status", label: "阶段", options: statuses },
      { key: "owner", label: "负责人", options: owners },
    ],
    ranges,
    statuses,
    departments: [],
    describe: (rule) => ({
      field: fieldOf(all, rule)?.label ?? rule.field,
      value: describeRule(
        // 列能改名，条件里记的是它的 id
        rule.field === "status" && Array.isArray(rule.value)
          ? { ...rule, value: (rule.value as string[]).map(titleOf) }
          : rule,
        { operator: operatorOf(all, rule)?.label ?? "", ranges, me },
      ),
    }),
  };
}

export const isShown = (task: Task, filter: ContentFilter) =>
  matches({ ...task, status: task.stage, priority: task.urgent ? URGENT : USUAL }, filter);
