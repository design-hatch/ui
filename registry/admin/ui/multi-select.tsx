"use client";

import { Select } from "@base-ui/react/select";
import { useRef, useState } from "react";
import { useFocusKeep } from "@/components/ui/focus-return";
import { useFieldDisabled, useFieldError } from "@/components/ui/form-item-context";
import { PanelFooter } from "@/components/ui/panel-footer";
import { keepOpen, PickerBox } from "@/components/ui/picker-box";
import { type SelectGroup, type SelectOption, SelectPanel } from "@/components/ui/select-field";

/** 超过这个数就带搜索 */
const SEARCH_FROM = 10;

export type MultiSelectProps<Value extends string> = {
  options: readonly (SelectOption<Value> | SelectGroup<Value>)[];
  /** 按选上的先后排 */
  value: readonly Value[];
  onValueChange: (value: Value[]) => void;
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
  /** 没有放在表单项里时要写 */
  "aria-label"?: string;
  name?: string;
  /** 只用来排布，例如 w-62 */
  className?: string;
};

/**
 * 多选 MultiSelect：已选的显示为标签，放不下时收成“+N”，悬停或键盘停到时看到全部。
 * 勾选后面板不关。焦点在框上时，按退格去掉最后一个
 */
export function MultiSelect<Value extends string>({
  options,
  value,
  onValueChange,
  placeholder = "请选择",
  clearable = false,
  error,
  disabled: own,
  loading = false,
  searchable,
  name,
  className,
  "aria-label": label,
}: MultiSelectProps<Value>) {
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const disabled = useFieldDisabled(own);
  // 开着时被禁用，就收起来，恢复以后也不会自己弹出来
  if (open && disabled) setOpen(false);
  const invalid = useFieldError(error);
  const all = options.flatMap((item) => ("options" in item ? item.options : [item]));
  const byValue = new Map(all.map((option) => [option.value, option]));
  const picked = value.flatMap((item) => byValue.get(item) ?? []);
  const search = !loading && (searchable ?? all.length > SEARCH_FROM);

  // 禁用的选项已经选上了，就去不掉；选项里找不到的留着，可能是还没读取到
  const clear = () =>
    onValueChange(value.filter((item) => !byValue.has(item) || byValue.get(item)?.disabled));
  const canClear = picked.some((option) => !option.disabled);
  // 选项读完变成带搜索的时，整个框会重新画一遍，焦点要留在上面
  const keep = useFocusKeep(box, () => box.current?.querySelector("button"));

  const root = (
    <Select.Root<Value, true>
      multiple
      items={all}
      value={value as Value[]}
      onValueChange={onValueChange}
      open={open}
      onOpenChange={(next, details) => {
        if (!keepOpen(box, next, details)) setOpen(next);
      }}
      disabled={disabled}
      name={name}
    >
      <PickerBox
        ref={box}
        picked={picked.map((option) => ({ ...option, fixed: option.disabled ?? false }))}
        placeholder={placeholder}
        open={open}
        disabled={disabled}
        invalid={invalid}
        onRemove={(removed) => onValueChange(value.filter((item) => item !== removed))}
        onClear={clearable && canClear ? clear : undefined}
        trigger={(props) => (
          <Select.Trigger
            {...props}
            {...keep}
            aria-label={label}
            aria-invalid={invalid || undefined}
          />
        )}
        className={className}
      />
      <SelectPanel
        multiple
        options={options}
        loading={loading}
        search={search}
        footer={
          <PanelFooter
            count={picked.length}
            canClear={canClear}
            onClear={clear}
            onDone={() => setOpen(false)}
          />
        }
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
