"use client";

import { Field } from "@base-ui/react/field";
import { ListboxPreview as Listbox } from "@base-ui/react/listbox";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ComponentProps, memo, type ReactNode, useId, useMemo, useState } from "react";
import { CheckMark } from "../parts/check-mark.tsx";
import { Checkbox } from "./checkbox.tsx";
import { listRow } from "../parts/floating.ts";
import { useDisabled } from "../parts/disabled.ts";
import { FieldError, InField, useFieldError } from "../parts/field-context.ts";
import { IconButton } from "../basic/icon-button.tsx";
import { cx, isComposing, mergeClasses } from "../common/lib.ts";
import { PanelNoMatch, PanelNotice } from "../parts/panel-notice.tsx";
import { SearchField } from "./search-field.tsx";
import { useFilterText } from "../parts/use-filter-text.ts";

export type TransferOption = {
  value: string;
  label: string;
  /** 写在名称下面，例如部门。也能搜到 */
  description?: string;
  /** 不能勾选，也就不能移动 */
  disabled?: boolean;
};

export type TransferProps = {
  options: readonly TransferOption[];
  /** 右边的，按移过去的先后排 */
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  /** 左右两栏的标题 */
  titles?: readonly [from: string, to: string];
  /** 例如“搜索成员” */
  searchPlaceholder?: string;
  /** 两栏空着时各写什么 */
  emptyTexts?: readonly [from: string, to: string];
  /** 放在表单项里不用传，跟着表单项的错误走 */
  error?: boolean;
  disabled?: boolean;
  /** 没有放在表单项里时要写 */
  "aria-label"?: string;
  /** 右边的每一项提交一份 */
  name?: string;
  /** 只用来排布 */
  className?: string;
};

/**
 * 穿梭框 Transfer：从一大批里挑出一部分，并且要随时看到已选的全部时用，例如给角色分配成员。
 * 选项少于 20 个时用多选就够。放不下两栏时，改成上下排
 */
export function Transfer({
  options,
  value,
  onValueChange,
  titles = ["可选", "已选"],
  searchPlaceholder = "搜索",
  emptyTexts = ["没有可选的了", "还没有选择"],
  error,
  disabled: own,
  name,
  className,
  "aria-label": label,
}: TransferProps) {
  const disabled = useDisabled(own);
  const invalid = useFieldError(error);
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());
  /** 读屏念的，例如“已移到已选 3 项” */
  const [news, setNews] = useState("");

  const { from, to } = useMemo(() => {
    const byValue = new Map(options.map((option) => [option.value, option]));
    const right = new Set(value);
    return {
      from: options.filter((option) => !right.has(option.value)),
      to: value.flatMap((item) => byValue.get(item) ?? []),
    };
  }, [options, value]);
  const movable = (side: readonly TransferOption[]) =>
    side.filter((option) => checked.has(option.value) && !option.disabled);
  const toRight = movable(from);
  const toLeft = movable(to);

  /** 一栏里勾了哪些，另一栏的不动 */
  const check = (side: readonly TransferOption[], next: readonly string[]) => {
    const here = new Set(side.map((option) => option.value));
    setChecked(new Set([...[...checked].filter((item) => !here.has(item)), ...next]));
  };
  const move = (moved: readonly TransferOption[], right: boolean) => {
    const values = moved.map((option) => option.value);
    const gone = new Set(values);
    onValueChange(right ? [...value, ...values] : value.filter((item) => !gone.has(item)));
    setChecked(new Set([...checked].filter((item) => !gone.has(item))));
    setNews(`已移到${titles[right ? 1 : 0]} ${values.length} 项`);
  };

  const side = { checked, disabled, invalid, searchPlaceholder };
  return (
    <Field.Control
      disabled={disabled}
      name={name}
      value={value.join("\n")}
      render={({
        id,
        name: field,
        "aria-labelledby": labelledBy,
        "aria-describedby": describedBy,
      }: ComponentProps<"input">) => (
        <div
          id={id}
          role="group"
          aria-label={label}
          aria-labelledby={label ? undefined : labelledBy}
          aria-describedby={describedBy}
          className={mergeClasses("@container relative w-full min-w-0", className)}
        >
          {/* 整个穿梭框才是表单项里的控件，里面的搜索框、全选都不是 */}
          <Apart>
            <div className="flex flex-col items-center gap-4 @xl:flex-row">
              <Side
                {...side}
                title={titles[0]}
                options={from}
                empty={emptyTexts[0]}
                onCheckedChange={(next) => check(from, next)}
              />
              <div className="flex gap-2 @xl:flex-col">
                {/* 移完以后没有勾选的了，按钮变成禁用，但焦点还留在上面 */}
                <IconButton
                  variant="primary"
                  icon={ChevronRight}
                  label={`移到${titles[1]}`}
                  tooltip={false}
                  disabled={disabled || toRight.length === 0}
                  focusableWhenDisabled
                  onClick={() => move(toRight, true)}
                  className="rotate-90 @xl:rotate-0"
                />
                <IconButton
                  variant="outline"
                  icon={ChevronLeft}
                  label={`移到${titles[0]}`}
                  tooltip={false}
                  disabled={disabled || toLeft.length === 0}
                  focusableWhenDisabled
                  onClick={() => move(toLeft, false)}
                  className="rotate-90 @xl:rotate-0"
                />
              </div>
              <Side
                {...side}
                title={titles[1]}
                options={to}
                empty={emptyTexts[1]}
                onCheckedChange={(next) => check(to, next)}
              />
            </div>
          </Apart>
          <span role="status" className="sr-only">
            {news}
          </span>
          {field &&
            !disabled &&
            value.map((item) => <input key={item} type="hidden" name={field} value={item} />)}
        </div>
      )}
    />
  );
}

/** 里面的控件和外面的表单项隔开，不跟着变红，也不被念成表单项的标签 */
const Apart = ({ children }: { children: ReactNode }) => (
  <InField.Provider value={false}>
    <FieldError.Provider value={false}>
      <Field.Root className="contents">{children}</Field.Root>
    </FieldError.Provider>
  </InField.Provider>
);

type SideProps = {
  title: string;
  options: readonly TransferOption[];
  checked: ReadonlySet<string>;
  onCheckedChange: (values: string[]) => void;
  searchPlaceholder: string;
  empty: string;
  disabled: boolean;
  invalid: boolean;
};

function Side({
  title,
  options,
  checked,
  onCheckedChange,
  searchPlaceholder,
  empty,
  disabled,
  invalid,
}: SideProps) {
  const listId = useId();
  const filter = useFilterText();
  const text = filter.query.trim().toLowerCase();
  const shown = useMemo(
    () =>
      text
        ? options.filter(({ label, description = "" }) =>
            `${label}\n${description}`.toLowerCase().includes(text),
          )
        : options,
    [options, text],
  );
  const picked = options.filter(({ value }) => checked.has(value)).map(({ value }) => value);
  // 全选只管现在看得到的
  const free = shown.filter((option) => !option.disabled);
  const on = free.filter(({ value }) => checked.has(value)).length;
  const toggleAll = () => {
    const here = new Set(free.map(({ value }) => value));
    const others = picked.filter((value) => !here.has(value));
    onCheckedChange(on === free.length ? others : [...others, ...here]);
  };
  return (
    <div
      className={cx(
        "relative flex h-80 w-full min-w-0 flex-col overflow-hidden rounded-ui-md bg-ui-bg-surface ground-ui-surface inset-ring @xl:max-w-70 forced-colors:border",
        invalid ? "inset-ring-ui-error-solid" : "inset-ring-ui-border-default",
      )}
    >
      <div className="flex h-10 shrink-0 items-center gap-2 px-3">
        <Checkbox
          checked={free.length > 0 && on === free.length}
          indeterminate={on > 0 && on < free.length}
          disabled={disabled || free.length === 0}
          onCheckedChange={toggleAll}
          className="min-w-0 flex-1"
        >
          <span className="font-ui-medium">
            <span className="sr-only">全选</span>
            {title}
          </span>
        </Checkbox>
        <span className="shrink-0 font-ui-number text-ui-xs text-ui-text-secondary">
          <span className="sr-only">已勾选 </span>
          {picked.length}/{options.length}
        </span>
      </div>
      <div className="shrink-0 border-t border-ui-border-subtle p-2">
        <SearchField
          {...filter.field}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || isComposing(event)) return;
            // 不提交外面的表单
            event.preventDefault();
            filter.settle();
          }}
          placeholder={searchPlaceholder}
          aria-label={`${title}：${searchPlaceholder}`}
          aria-controls={listId}
          disabled={disabled}
        />
      </div>
      {shown.length === 0 &&
        (options.length ? <PanelNoMatch /> : <PanelNotice>{empty}</PanelNotice>)}
      <Listbox.Root
        multiple
        value={picked}
        onValueChange={(next) => {
          // 按 ⌘A 时只给露出来的，被搜索藏起来的勾要留着
          const here = new Set(shown.map(({ value }) => value));
          onCheckedChange([
            ...picked.filter((value) => !here.has(value)),
            ...next.filter((value) => here.has(value)),
          ]);
        }}
        disabled={disabled}
      >
        <Listbox.List
          id={listId}
          aria-label={title}
          className="relative flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-1 pb-1 outline-none"
        >
          {shown.map((option) => (
            <Option
              key={option.value}
              option={option}
              checked={checked.has(option.value)}
              disabled={disabled}
            />
          ))}
        </Listbox.List>
      </Listbox.Root>
    </div>
  );
}

type OptionProps = {
  option: TransferOption;
  checked: boolean;
  disabled: boolean;
};

/** 有几百项时，勾一项只重画这一项，滚出去的不画 */
const Option = memo(function Option({
  option: { value, label, description, disabled: own = false },
  checked,
  disabled: all,
}: OptionProps) {
  const disabled = own || all;
  return (
    <Listbox.Item
      value={value}
      label={label}
      disabled={own}
      className={cx(
        listRow,
        "[contain-intrinsic-block-size:auto_32px] [content-visibility:auto]",
        disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
      )}
    >
      <CheckMark checked={checked} disabled={disabled} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span title={label} className="truncate">
          {label}
        </span>
        {description && (
          <span className={cx("truncate text-ui-xs", !disabled && "text-ui-text-secondary")}>
            {description}
          </span>
        )}
      </span>
    </Listbox.Item>
  );
});
