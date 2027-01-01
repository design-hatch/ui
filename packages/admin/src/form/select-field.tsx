"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronDown, ChevronUp, Search } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { CheckMark } from "../parts/check-mark.tsx";
import { ClearButton } from "../parts/clear-button.tsx";
import { fieldAside, fieldBox, fieldInput, type FieldSize } from "../parts/field-box.ts";
import { floatingBox, floatingLayer, groupLine, groupTitle, optionRow } from "../parts/floating.ts";
import { useDisabled } from "../parts/disabled.ts";
import { useFieldError } from "../parts/field-context.ts";
import { cx, type IconComponent, mergeClasses } from "../common/lib.ts";
import { PanelLoading, PanelNoMatch } from "../parts/panel-notice.tsx";

export type SelectOption<Value extends string = string> = {
  value: Value;
  label: string;
  description?: string;
  icon?: IconComponent;
  disabled?: boolean;
};

export type SelectGroup<Value extends string = string> = {
  label: string;
  options: readonly SelectOption<Value>[];
};

/** 超过这个数就带搜索 */
const SEARCH_FROM = 10;

export type SelectFieldProps<Value extends string> = {
  options: readonly (SelectOption<Value> | SelectGroup<Value>)[];
  /** 没有选时是 null */
  value: Value | null;
  placeholder?: string;
  /** 写在值前面，说明选的是什么，例如工具栏里的“状态”。没有放在表单项里时，读屏也念它 */
  label?: string;
  icon?: IconComponent;
  size?: FieldSize;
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
  /** 既没有放在表单项里，又没有 label 时要写 */
  "aria-label"?: string;
  name?: string;
  /** 改外框的排布，例如 w-34 */
  className?: string;
  /** box 是看得见的框，panel 是点开的面板 */
  classNames?: { box?: string; panel?: string };
} & (
  | { clearable?: false; onValueChange: (value: Value) => void }
  | { /** 选了以后能清除 */ clearable: true; onValueChange: (value: Value | null) => void }
);

/**
 * 下拉选择 SelectField，点开的面板 SelectPanel 也在这里：选项超过 5 个时用它代替单选。
 * 面板和选择框同宽，选项的字更长时会加宽；最多露出 8 行，再多就滚动
 */
export function SelectField<Value extends string>({
  options,
  value,
  onValueChange,
  placeholder = "请选择",
  label,
  icon: Icon,
  size = "md",
  error,
  disabled: own,
  loading = false,
  clearable = false,
  searchable,
  searchPlaceholder,
  emptyText,
  name,
  className,
  classNames,
  "aria-label": ariaLabel,
}: SelectFieldProps<Value>) {
  const trigger = useRef<HTMLButtonElement>(null);
  const disabled = useDisabled(own);
  const invalid = useFieldError(error);
  const all = options.flatMap((item) => ("options" in item ? item.options : [item]));
  const selected = all.find((option) => option.value === value);
  const canClear = clearable && selected !== undefined && !disabled;
  const search = !loading && (searchable ?? all.length > SEARCH_FROM);
  const change = onValueChange as (next: Value | null) => void;

  const root = (
    <Select.Root<Value>
      items={all}
      value={value}
      onValueChange={change}
      disabled={disabled}
      name={name}
    >
      <Select.Trigger
        ref={trigger}
        aria-label={ariaLabel ?? label}
        aria-invalid={invalid || undefined}
        className={mergeClasses(
          "group/trigger w-full text-left",
          fieldBox({ size, error: invalid, disabled, trigger: true }),
          classNames?.box,
        )}
      >
        {Icon && <Icon size={16} className={fieldAside(disabled)} />}
        {label && <span className={fieldAside(disabled)}>{label}</span>}
        <span
          className={cx(
            "min-w-0 flex-1 truncate",
            !selected && !disabled && "text-ui-text-tertiary",
          )}
        >
          {selected?.label ?? placeholder}
        </span>
        <span
          className={cx(
            fieldAside(disabled),
            canClear &&
              "group-hover/select:invisible group-data-popup-open/trigger:visible pointer-coarse:not-group-data-popup-open/trigger:invisible",
          )}
        >
          <ChevronDown size={16} className="group-data-popup-open/trigger:hidden" />
          <ChevronUp size={16} className="hidden group-data-popup-open/trigger:block" />
        </span>
      </Select.Trigger>
      <SelectPanel
        options={options}
        loading={loading}
        search={search}
        searchPlaceholder={searchPlaceholder}
        emptyText={emptyText}
        className={classNames?.panel}
      />
    </Select.Root>
  );

  return (
    <div className={mergeClasses("group/select relative min-w-0", className)}>
      {search ? <Select.FilterProvider autoHighlight>{root}</Select.FilterProvider> : root}
      {canClear && (
        <ClearButton
          onClear={() => {
            change(null);
            trigger.current?.focus();
          }}
          className={cx(
            // 平时让位给箭头，鼠标移上来才换成清除；触屏没有悬停，一直是清除
            "absolute! top-1/2 -translate-y-1/2 pointer-fine:not-group-hover/select:invisible group-has-data-popup-open/select:invisible",
            size === "sm" ? "right-2" : "right-3",
          )}
        />
      )}
    </div>
  );
}

/** 8 行：每行 33，行间 2。放不下时跟着变矮，留出搜索和底部的位置 */
const MAX_ROWS = "max-h-[min(278px,calc(var(--available-height)-56px))]";
const MAX_ROWS_WITH_FOOTER = "max-h-[min(278px,calc(var(--available-height)-100px))]";

export type SelectPanelProps<Value extends string> = {
  options: readonly (SelectOption<Value> | SelectGroup<Value>)[];
  loading: boolean;
  /** 带搜索。外面要包一层 Select.FilterProvider */
  search: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  /** 选项前面带勾选 */
  multiple?: boolean;
  footer?: ReactNode;
  className?: string;
};

/** 选择面板 SelectPanel：放在 Select.Root 里。多选 MultiSelect 用的也是它 */
export function SelectPanel<Value extends string>({
  options,
  loading,
  search,
  searchPlaceholder = "搜索",
  emptyText,
  multiple = false,
  footer,
  className,
}: SelectPanelProps<Value>) {
  const empty = options.every((item) => "options" in item && item.options.length === 0);
  const row = (option: SelectOption<Value>) => (
    <Option key={option.value} {...option} multiple={multiple} />
  );
  return (
    <Select.Portal>
      <Select.Positioner
        alignItemWithTrigger={false}
        align="start"
        sideOffset={4}
        collisionPadding={8}
        className={floatingLayer}
      >
        <Select.Popup
          className={mergeClasses(
            floatingBox,
            "flex max-w-80 flex-col p-1",
            // 底部有按钮的不能太窄
            footer ? "min-w-[max(var(--anchor-width),--spacing(60))]" : "min-w-(--anchor-width)",
            className,
          )}
        >
          {loading ? (
            <PanelLoading />
          ) : (
            <>
              {search && (
                <div className="p-1">
                  <div className={fieldBox({ size: "md" })}>
                    <Search size={16} className={fieldAside()} />
                    <Select.Input
                      aria-label="搜索选项"
                      placeholder={searchPlaceholder}
                      className={fieldInput}
                    />
                  </div>
                </div>
              )}
              {search ? (
                <Select.Empty>
                  <PanelNoMatch>{emptyText}</PanelNoMatch>
                </Select.Empty>
              ) : (
                empty && <PanelNoMatch>{emptyText}</PanelNoMatch>
              )}
              <Select.List
                className={cx(
                  "relative flex flex-col gap-0.5 overflow-y-auto",
                  footer ? MAX_ROWS_WITH_FOOTER : MAX_ROWS,
                )}
              >
                {options.map((item, index) =>
                  "options" in item ? (
                    <Select.Group
                      key={item.label}
                      className="flex flex-col gap-0.5 [[hidden]]:hidden"
                    >
                      {index > 0 && <Select.Separator className={cx(groupLine, ONLY_BETWEEN)} />}
                      <Select.GroupLabel className={groupTitle}>{item.label}</Select.GroupLabel>
                      {item.options.map(row)}
                    </Select.Group>
                  ) : (
                    row(item)
                  ),
                )}
              </Select.List>
              {footer}
            </>
          )}
        </Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  );
}

/** 搜索时前面的组可能都被筛掉了，这时不画线 */
const ONLY_BETWEEN = "hidden [:not([hidden])~*>&]:block";

function Option({
  value,
  label,
  description,
  icon: Icon,
  disabled,
  multiple,
}: SelectOption & { multiple: boolean }) {
  return (
    <Select.Item
      value={value}
      label={label}
      disabled={disabled}
      className={cx(
        optionRow,
        "group/option shrink-0 text-ui-text-primary",
        !multiple &&
          "data-selected:bg-ui-brand-muted data-selected:font-ui-medium data-selected:text-ui-brand-text",
      )}
    >
      {multiple && (
        <Select.ItemIndicator
          keepMounted
          render={(_, { selected }) => <CheckMark checked={selected} disabled={disabled} />}
        />
      )}
      {Icon && (
        <Icon
          size={16}
          className="shrink-0 text-ui-text-secondary group-data-disabled/option:text-ui-text-disabled"
        />
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <Select.ItemText className="truncate">{label}</Select.ItemText>
        {description && (
          <span className="text-ui-xs font-ui-regular text-ui-text-secondary">{description}</span>
        )}
      </span>
      {!multiple && (
        <Select.ItemIndicator>
          <Check size={16} />
        </Select.ItemIndicator>
      )}
    </Select.Item>
  );
}
