"use client";

import { Select } from "@base-ui/react/select";
import { ChevronsUpDown } from "lucide-react";
import {
  Fragment,
  type ReactNode,
  type Ref,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { type IconComponent, mergeClasses } from "../common/lib.ts";
import {
  type Option,
  OptionDivider,
  OptionEmpty,
  type OptionEntry,
  OptionItem,
  OptionPanel,
  OptionTitle,
} from "./option-panel.tsx";
import { flatOptions, isOptionGroup, optionList } from "../parts/options.ts";
import { type FieldPanelClassNames, FieldFrame, type FieldTexts } from "../parts/field-frame.tsx";
import { fieldBox, fieldIcon } from "../parts/field-box.ts";
import { floatingLayer } from "../parts/floating.ts";
import { initials } from "../parts/typeahead.ts";
import { useCloseOnLock } from "../parts/use-close-on-lock.ts";
import { useFieldValue } from "@ui/base-web/field-value";
import { useCloseOnBlur, usePopupContainer } from "../common/platform.tsx";

export type SelectFieldProps<Value extends string> = FieldTexts & {
  /** 选项，要分组就写成 { label, options } */
  options: readonly OptionEntry<Value>[];
  /** 没有选时是 null */
  value?: Value | null;
  defaultValue?: Value | null;
  onValueChange?: (value: Value) => void;
  /** 选中的值不在选项里时显示的字，例如已经卸载的字体。不写就当成没有选，也不提交 */
  missingLabel?: string;
  /** 没有选时显示。选了几个对象、值又不一样时写“多个值” */
  placeholder?: string;
  /** 一个选项都没有时，写在面板里 */
  emptyText?: ReactNode;
  /** 框里最前面的图标。不写就用选中那一项的 */
  icon?: IconComponent;
  disabled?: boolean;
  name?: string;
  /** 能用它把焦点移进来 */
  ref?: Ref<HTMLButtonElement>;
  classNames?: FieldPanelClassNames;
};

/**
 * 选择框 SelectField：选项超过 5 个或位置紧张时用，超过 10 个改用组合框。
 * 停在上面直接打字就跳到对应的一项，中文按拼音首字母。可以受控，也可以只写 name 放进 <form>
 */
export function SelectField<Value extends string>({
  label,
  hideLabel,
  labelTrailing,
  description,
  error,
  required,
  options,
  value,
  defaultValue = null,
  onValueChange,
  missingLabel,
  placeholder = "请选择",
  emptyText = "没有可以选的",
  icon,
  disabled,
  name,
  className,
  classNames,
  ref,
}: SelectFieldProps<Value>) {
  const title = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => trigger.current as HTMLButtonElement, []);
  const [open, setOpen] = useState(false);
  // 开着时被禁用就收起，之后恢复了也不自己弹出来
  if (open && disabled) setOpen(false);
  useCloseOnLock(open, trigger, () => setOpen(false));
  useCloseOnBlur(open, () => setOpen(false));
  const [chosen, setChosen] = useFieldValue<Value | null>(value, defaultValue, trigger);
  const all = flatOptions(options);
  const selected = all.find((option) => option.value === chosen);
  // 选项换掉以后，原来选的可能不在里面了
  const text = selected?.label ?? (chosen === null ? undefined : missingLabel);
  const Icon = icon ?? selected?.icon;

  return (
    <FieldFrame
      label={label}
      labelId={title}
      hideLabel={hideLabel}
      labelTrailing={labelTrailing}
      description={description}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
    >
      <Select.Root<Value>
        items={all}
        value={text === undefined ? null : chosen}
        onValueChange={(next) => {
          if (next === null || next === chosen) return;
          setChosen(next);
          onValueChange?.(next);
        }}
        open={open}
        onOpenChange={(next) => setOpen(next)}
        modal={false}
        required={required}
        disabled={disabled}
        name={name}
      >
        <Select.Trigger
          ref={trigger}
          className={mergeClasses(
            fieldBox({
              size: "md",
              error: Boolean(error),
              disabled,
              empty: text === undefined,
              focus: "trigger",
            }),
            "w-full gap-2 pr-2 text-left select-none",
            classNames?.box,
          )}
        >
          {Icon && <Icon size={16} className={fieldIcon(disabled)} />}
          <span className="min-w-0 flex-1 truncate">{text ?? placeholder}</span>
          <ChevronsUpDown size={16} className={fieldIcon(disabled)} />
        </Select.Trigger>
        <Select.Portal container={usePopupContainer()}>
          <Select.Positioner
            alignItemWithTrigger={false}
            align="start"
            sideOffset={4}
            collisionPadding={8}
            className={floatingLayer}
          >
            <Select.Popup
              render={
                <OptionPanel
                  className={mergeClasses("max-w-80 min-w-(--anchor-width)", classNames?.panel)}
                />
              }
            >
              {all.length === 0 && <OptionEmpty>{emptyText}</OptionEmpty>}
              <Select.List aria-labelledby={title} className={optionList}>
                {options.map((entry, index) =>
                  isOptionGroup(entry) ? (
                    <Fragment key={`group ${entry.label}`}>
                      {index > 0 && <Select.Separator render={<OptionDivider />} />}
                      <Select.Group>
                        <Select.GroupLabel render={<OptionTitle />}>
                          {entry.label}
                        </Select.GroupLabel>
                        {entry.options.map(row)}
                      </Select.Group>
                    </Fragment>
                  ) : (
                    row(entry)
                  ),
                )}
                {/* 选中的已经不在选项里：藏一项占着它，不然 Base UI 会悄悄换成最初的值 */}
                {!selected && text !== undefined && <Select.Item value={chosen} disabled hidden />}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </FieldFrame>
  );
}

const row = ({ value, label, icon, description, keywords, disabled }: Option) => (
  <Select.Item
    key={value}
    value={value}
    // 打字时按它跳
    label={keywords?.trim().split(/\s+/)[0] || initials(label)}
    disabled={disabled}
    render={<OptionItem icon={icon} description={description} />}
  >
    {label}
  </Select.Item>
);
