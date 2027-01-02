"use client";

import { Select } from "@base-ui/react/select";
import { useRef, useState } from "react";
import type { FieldSize } from "../parts/field-box.ts";
import { useFocusKeep } from "@ui/base-web/focus-return";
import { useDisabled } from "../parts/disabled.ts";
import { useFieldError } from "../parts/field-context.ts";
import { PanelFooter } from "../parts/panel-footer.tsx";
import { keepOpen, PickerBox } from "../parts/picker-box.tsx";
import { type SelectGroup, type SelectOption, SelectPanel } from "./select-field.tsx";

/** 超过这个数就带搜索 */
const SEARCH_FROM = 10;

export type MultiSelectProps<Value extends string> = {
  options: readonly (SelectOption<Value> | SelectGroup<Value>)[];
  /** 按选上的先后排 */
  value: readonly Value[];
  onValueChange: (value: Value[]) => void;
  /**
   * tags 是表单里用的，已选的显示为标签，勾选马上生效；
   * filter 是筛选用的，已选的写成文字，没选时是“全部”，勾选以后点“确定”才生效，按 Esc、点别处就当没改过
   */
  variant?: "tags" | "filter";
  /** 写在值前面，说明筛的是什么，例如“状态”，读屏也念它。只有 filter 有，上面已经写着名称时不传 */
  label?: string;
  /** 手机上的表单用 lg（40） */
  size?: Exclude<FieldSize, "sm">;
  /** 没有选时写什么，默认“请选择”，筛选时默认“全部” */
  placeholder?: string;
  /** 选了以后，框上能一次清除。面板里一直有“清空” */
  clearable?: boolean;
  /** 放在表单项里不用传，跟着表单项的错误走 */
  error?: boolean;
  disabled?: boolean;
  /** 选项还在读取 */
  loading?: boolean;
  /** 面板里带搜索。不传时，选项超过 10 个就带 */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** 一个选项都没有，或者没搜到时 */
  emptyText?: string;
  /** 面板底部的两个按钮 */
  clearLabel?: string;
  confirmLabel?: string;
  /** 一出现就展开着 */
  defaultOpen?: boolean;
  /** 既没有放在表单项里，又没有 label 时要写 */
  "aria-label"?: string;
  name?: string;
  /** 改外框的排布，例如 w-62 */
  className?: string;
  /** box 是看得见的框，panel 是点开的面板 */
  classNames?: { box?: string; panel?: string };
};

/**
 * 多选 MultiSelect：已选的显示为标签，放不下时收成“+N”，悬停或键盘停到时看到全部。
 * 勾选后面板不关。焦点在框上时，按退格去掉最后一个。用来筛选时传 variant="filter"
 */
export function MultiSelect<Value extends string>({
  options,
  value: committed,
  onValueChange,
  variant = "tags",
  label,
  size,
  placeholder = variant === "filter" ? "全部" : "请选择",
  clearable = false,
  error,
  disabled: own,
  loading = false,
  searchable,
  searchPlaceholder,
  emptyText,
  clearLabel,
  confirmLabel,
  defaultOpen = false,
  name,
  className,
  classNames,
  "aria-label": ariaLabel,
}: MultiSelectProps<Value>) {
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const disabled = useDisabled(own);
  /** 要点“确定”才生效的，先记在这里。没有动过时是 null，跟着外面的走 */
  const [draft, setDraft] = useState<readonly Value[] | null>(null);
  const confirms = variant === "filter";
  const value = (open && draft) || committed;
  const change = confirms ? setDraft : onValueChange;
  if (!open && draft) setDraft(null);
  // 开着时被禁用，就收起来，恢复以后也不会自己弹出来
  if (open && disabled) setOpen(false);
  const invalid = useFieldError(error);
  const all = options.flatMap((item) => ("options" in item ? item.options : [item]));
  const byValue = new Map(all.map((option) => [option.value, option]));
  const namesOf = (values: readonly Value[]) => values.flatMap((item) => byValue.get(item) ?? []);
  const picked = namesOf(value);
  const search = !loading && (searchable ?? all.length > SEARCH_FROM);

  // 禁用的选项已经选上了，就去不掉；选项里找不到的留着，可能是还没读取到
  const cleared = value.filter((item) => !byValue.has(item) || byValue.get(item)?.disabled);
  const canClear = picked.some((option) => !option.disabled);
  // 选项读完变成带搜索的时，整个框会重新画一遍，焦点要留在上面
  const keep = useFocusKeep(box, () => box.current?.querySelector("button"));

  const root = (
    <Select.Root<Value, true>
      multiple
      items={all}
      value={value as Value[]}
      onValueChange={change}
      open={open}
      onOpenChange={(next, details) => {
        if (!keepOpen(box, next, details)) setOpen(next);
      }}
      disabled={disabled}
      name={name}
    >
      <PickerBox
        ref={box}
        picked={
          confirms
            ? summary(namesOf(committed), committed.length) || (label ? placeholder : null)
            : picked.map((option) => ({ ...option, fixed: option.disabled ?? false }))
        }
        placeholder={placeholder}
        size={size}
        label={label}
        open={open}
        disabled={disabled}
        invalid={invalid}
        onRemove={(removed) => onValueChange(value.filter((item) => item !== removed))}
        onClear={clearable && canClear ? () => onValueChange(cleared) : undefined}
        trigger={(props) => (
          <Select.Trigger
            {...props}
            {...keep}
            aria-label={ariaLabel ?? label}
            aria-invalid={invalid || undefined}
          />
        )}
        className={className}
        boxClassName={classNames?.box}
      />
      <SelectPanel
        multiple
        options={options}
        loading={loading}
        search={search}
        searchPlaceholder={searchPlaceholder}
        emptyText={emptyText}
        footer={
          <PanelFooter
            count={picked.length}
            canClear={canClear}
            onClear={() => change(cleared)}
            onDone={() => {
              if (draft) onValueChange([...draft]);
              setOpen(false);
            }}
            confirm={confirms}
            clearLabel={clearLabel}
            confirmLabel={confirmLabel}
          />
        }
        className={classNames?.panel}
      />
    </Select.Root>
  );
  if (!search) return root;
  return (
    <Select.FilterProvider
      autoHighlight
      // 勾上一个以后搜索的字留着，好接着勾
      onValueChange={(_, details) => {
        if (details.isItemPress) details.cancel();
      }}
    >
      {root}
    </Select.FilterProvider>
  );
}

/** 筛选时写在框里：两个以内都写出来，再多、或者名称还没读取到时写几个 */
const summary = (options: readonly SelectOption[], count: number) =>
  count > 2 || options.length < count
    ? `${count} 个`
    : options.map(({ label }) => label).join("、");
