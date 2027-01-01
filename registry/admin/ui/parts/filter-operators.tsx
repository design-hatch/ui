"use client";

import { DateField } from "@/components/ui/date-field";
import type { DatePanelBase } from "@/components/ui/date-panel";
import { type DateRange, type DateType, within } from "@/components/ui/date";
import type { FilterInput, FilterOperator } from "@/components/ui/filter-rules";
import { MultiSelect } from "@/components/ui/multi-select";
import { NumberField } from "@/components/ui/number-field";
import { SelectField, type SelectOption } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";

// 高级筛选现成的关系符。用在 FilterField 的 operators 里

type Common = {
  /** 这个字段一定有值，不带“为空”“不为空” */
  required?: boolean;
};

const EMPTY: FilterOperator[] = [
  { key: "empty", label: "为空" },
  { key: "notEmpty", label: "不为空" },
];
/** 用同一种控件的几个关系符 */
const using = (input: FilterInput, labels: Record<string, string>): FilterOperator[] =>
  Object.entries(labels).map(([key, label]) => ({ key, label, input }));

/** 文本：包含、不包含、等于、不等于。值是文字 */
export function textOperators({
  placeholder = "请输入",
  required = false,
}: Common & { placeholder?: string } = {}): FilterOperator[] {
  const input: FilterInput = {
    kind: "text",
    isFilled: (value) => typeof value === "string" && value.trim() !== "",
    render: ({ value, onValueChange, ...rest }) => (
      <TextField
        {...rest}
        placeholder={placeholder}
        value={typeof value === "string" ? value : ""}
        onValueChange={onValueChange}
      />
    ),
  };
  return [
    ...using(input, {
      contains: "包含",
      notContains: "不包含",
      equals: "等于",
      notEquals: "不等于",
    }),
    ...(required ? [] : EMPTY),
  ];
}

/** 填了一头时，另一头是 null */
export type NumberRange = { from: number | null; to: number | null };
const NO_RANGE: NumberRange = { from: null, to: null };

export type NumberOperatorsParams = Common & {
  /** 超出范围的不生效 */
  min?: number;
  max?: number;
  step?: number;
  decimals?: number;
};

/** 数字：等于、大于、介于等。值是数字，“介于”是 { from, to } */
export function numberOperators({
  required = false,
  ...limits
}: NumberOperatorsParams = {}): FilterOperator[] {
  const { min = -Infinity, max = Infinity } = limits;
  const isInside = (value: unknown): value is number =>
    typeof value === "number" && value >= min && value <= max;
  const one: FilterInput = {
    kind: "number",
    isFilled: isInside,
    render: ({ value, onValueChange, ...rest }) => (
      <NumberField
        {...rest}
        {...limits}
        placeholder="请输入"
        value={typeof value === "number" ? value : null}
        onValueChange={onValueChange}
      />
    ),
  };
  const both: FilterInput = {
    kind: "numberRange",
    isFilled: (value) => {
      const { from, to } = (value as NumberRange | null) ?? NO_RANGE;
      return isInside(from) && isInside(to) && from <= to;
    },
    render: ({ value, onValueChange, "aria-label": label }) => {
      const range = (value as NumberRange | null) ?? NO_RANGE;
      const { from, to } = range;
      const end = (key: keyof NumberRange, name: string) => (
        <NumberField
          {...limits}
          aria-label={`${label}，${name}`}
          placeholder={name}
          // 写反了，这个条件不生效
          error={from !== null && to !== null && from > to}
          value={range[key]}
          onValueChange={(next) => onValueChange({ ...range, [key]: next })}
          className="flex-1"
        />
      );
      return (
        <div className="flex items-center gap-2">
          {end("from", "最小")}
          <span className="text-ui-sm text-ui-text-tertiary">至</span>
          {end("to", "最大")}
        </div>
      );
    },
  };
  return [
    ...using(one, {
      equals: "等于",
      notEquals: "不等于",
      greater: "大于",
      greaterOrEqual: "大于等于",
      less: "小于",
      lessOrEqual: "小于等于",
    }),
    { key: "between", label: "介于", input: both },
    ...(required ? [] : EMPTY),
  ];
}

type Options = Common & {
  options: readonly SelectOption[];
  /** 选项还在读取 */
  loading?: boolean;
};

/** 选一个：等于、不等于。值是选项的 value，选项里没有了的不生效 */
export function selectOperators({ options, loading, required = false }: Options): FilterOperator[] {
  const isKnown = (value: unknown) => options.some((option) => option.value === value);
  const input: FilterInput = {
    kind: "select",
    // 选项还没读取到时，不能说它没有
    isFilled: (value) => typeof value === "string" && (loading || isKnown(value)),
    accepts: isKnown,
    render: ({ value, onValueChange, ...rest }) => (
      <SelectField
        {...rest}
        options={options}
        loading={loading}
        value={typeof value === "string" ? value : null}
        onValueChange={onValueChange}
      />
    ),
  };
  return [...using(input, { equals: "等于", notEquals: "不等于" }), ...(required ? [] : EMPTY)];
}

const listOf = (value: unknown) => (Array.isArray(value) ? (value as string[]) : []);

/** 选几个：属于、不属于。值是选项 value 的数组，选项里没有了的不生效 */
export function multiOperators({ options, loading, required = false }: Options): FilterOperator[] {
  const known = (value: unknown) =>
    loading
      ? listOf(value)
      : listOf(value).filter((item) => options.some((option) => option.value === item));
  const input: FilterInput = {
    kind: "multi",
    isFilled: (value) => known(value).length > 0,
    clean: known,
    accepts: (value) => known(value).length === listOf(value).length,
    render: ({ value, onValueChange, ...rest }) => (
      <MultiSelect
        {...rest}
        options={options}
        loading={loading}
        value={known(value)}
        onValueChange={onValueChange}
      />
    ),
  };
  return [...using(input, { in: "属于", notIn: "不属于" }), ...(required ? [] : EMPTY)];
}

/** 日期：早于、晚于、等于、介于等。值和 DateField 的一样，“介于”是 { from, to } */
export function dateOperators({
  type = "date",
  required = false,
  ...limits
}: Common & DatePanelBase & { type?: DateType } = {}): FilterOperator[] {
  const isAllowed = (value: string) =>
    within(value, limits) && (type === "time" || !limits.isDateDisabled?.(value.slice(0, 10)));
  const one: FilterInput = {
    kind: type,
    isFilled: (value) => typeof value === "string",
    accepts: (value) => typeof value === "string" && isAllowed(value),
    render: ({ value, onValueChange, ...rest }) => (
      <DateField
        {...rest}
        {...limits}
        type={type}
        value={typeof value === "string" ? value : null}
        onValueChange={onValueChange}
      />
    ),
  };
  const range: FilterInput = {
    kind: "dateRange",
    isFilled: (value) => value !== null,
    accepts: (value) => {
      const picked = value as DateRange | null;
      return picked !== null && isAllowed(picked.from) && isAllowed(picked.to);
    },
    render: ({ value, onValueChange, ...rest }) => (
      <DateField
        {...rest}
        {...limits}
        type="range"
        value={value as DateRange | null}
        onValueChange={onValueChange}
      />
    ),
  };
  return [
    ...using(one, {
      before: "早于",
      after: "晚于",
      equals: "等于",
      notAfter: "不晚于",
      notBefore: "不早于",
    }),
    // 选一段只能选到日
    ...(type === "date" ? [{ key: "between", label: "介于", input: range }] : []),
    ...(required ? [] : EMPTY),
  ];
}
