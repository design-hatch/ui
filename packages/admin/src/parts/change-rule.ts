// 高级筛选里换字段、换关系符。只有 FilterBuilder 用，别的算法在 common/filter-rules.ts

import { type FilterField, type FilterRule, operatorOf } from "../common/filter-rules.ts";

type Fields = readonly FilterField[];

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
