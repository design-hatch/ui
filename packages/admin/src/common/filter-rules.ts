import type { ReactNode } from "react";

/** 高级筛选的条件怎么加、怎么改、哪些算填完了。界面在 filter-builder.tsx */

export type FilterInputProps = {
  value: unknown;
  onValueChange: (value: unknown) => void;
  /** 读屏念的名称，例如“部门的值” */
  "aria-label": string;
};

/** 填值的控件 */
export type FilterInput = {
  /** 值是哪一种。换字段或关系符时，同一种的值才留着 */
  kind: string;
  /** 填完了没有。没填完的条件不生效 */
  isFilled: (value: unknown) => boolean;
  /** 拿去查询前，去掉界面上已经看不见的，例如选项里没有了的几个 */
  clean?: (value: unknown) => unknown;
  /** 同一种的值，换到这里还能不能用，例如选项里有没有。不写就都能用 */
  accepts?: (value: unknown) => boolean;
  render: (props: FilterInputProps) => ReactNode;
};

/** 关系符，例如“包含”“早于” */
export type FilterOperator = {
  key: string;
  label: string;
  /** 不用填值的不写，例如“为空” */
  input?: FilterInput;
};

export type FilterField = {
  key: string;
  label: string;
  /** 能用哪些关系符，第一个是默认的。现成的有 textOperators、dateOperators 等，也可以自己写 */
  operators: readonly FilterOperator[];
};

export type FilterRule = {
  id: string;
  field: string;
  operator: string;
  /** 是什么由关系符的控件定。还没填时是 null */
  value: unknown;
};

export type FilterQuery = {
  /** all 是全部满足，any 是任一满足 */
  match: "all" | "any";
  rules: readonly FilterRule[];
};

type Fields = readonly FilterField[];

export const fieldOf = (fields: Fields, rule: FilterRule) =>
  fields.find(({ key }) => key === rule.field);
export const operatorOf = (fields: Fields, rule: FilterRule) =>
  fieldOf(fields, rule)?.operators.find(({ key }) => key === rule.operator);

/** 只留下填完的条件，拿它去查询 */
export function filledRules(fields: Fields, { match, rules }: FilterQuery): FilterQuery {
  return {
    match,
    rules: rules.flatMap((rule) => {
      const operator = operatorOf(fields, rule);
      if (!operator) return [];
      const { input } = operator;
      if (!input) return [rule];
      if (!input.isFilled(rule.value)) return [];
      return [input.clean ? { ...rule, value: input.clean(rule.value) } : rule];
    }),
  };
}

/** 加一条，用第一个字段 */
export function addRule(fields: Fields, rules: readonly FilterRule[]): FilterRule[] {
  const [field] = fields;
  if (!field) return [...rules];
  let id = rules.length + 1;
  while (rules.some((rule) => rule.id === String(id))) id += 1;
  const operator = field.operators[0]?.key ?? "";
  return [...rules, { id: String(id), field: field.key, operator, value: null }];
}

/** 换字段：新字段也有的关系符留着，没有就换成它的第一个 */
export function changeField(fields: Fields, rule: FilterRule, field: string): FilterRule {
  const operators = fields.find(({ key }) => key === field)?.operators ?? [];
  const operator = operators.find(({ key }) => key === rule.operator) ?? operators[0];
  return moveTo(fields, rule, { ...rule, field, operator: operator?.key ?? "" });
}

export const changeOperator = (fields: Fields, rule: FilterRule, operator: string) =>
  moveTo(fields, rule, { ...rule, operator });

/** 原来的值在新的控件里用不了，就清掉 */
function moveTo(fields: Fields, from: FilterRule, to: FilterRule): FilterRule {
  const old = operatorOf(fields, from)?.input;
  const next = operatorOf(fields, to)?.input;
  const keep =
    next && (old === next || (old?.kind === next.kind && (next.accepts?.(from.value) ?? true)));
  return keep ? to : { ...to, value: null };
}
