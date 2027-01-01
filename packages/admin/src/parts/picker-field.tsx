"use client";

import { Field } from "@base-ui/react/field";
import { Popover } from "@base-ui/react/popover";
import { type ComponentProps, type ReactNode, useRef, useState } from "react";
import { floatingBox, floatingLayer } from "./floating.ts";
import { useDisabled } from "./disabled.ts";
import { useFieldError } from "./field-context.ts";
import { mergeClasses } from "../common/lib.ts";
import { PanelLoading } from "./panel-notice.tsx";
import { keepOpen, PickerBox, type PickerBoxProps } from "./picker-box.tsx";

/** 用自己的面板来选的几种选择框都有的 */
export type PickerFieldBase = {
  placeholder?: string;
  /** 选了以后能清除 */
  clearable?: boolean;
  /** 放在表单项里不用传，跟着表单项的错误走 */
  error?: boolean;
  disabled?: boolean;
  /** 选项还在读取 */
  loading?: boolean;
  /** 没有放在表单项里时要写 */
  "aria-label"?: string;
  name?: string;
  /** 改外框的排布，例如 w-60 */
  className?: string;
  /** box 是看得见的框，panel 是点开的面板 */
  classNames?: { box?: string; panel?: string };
};

export type PickerFieldProps = Omit<PickerFieldBase, "clearable"> &
  Pick<PickerBoxProps, "picked" | "onRemove" | "onClear"> & {
    /** 提交表单时给出的值 */
    values: readonly string[];
    /** 打开时焦点放在面板里的哪里，选择器。前面的找不到再找后面的 */
    focusOn: readonly string[];
    children: (close: () => void) => ReactNode;
  };

/**
 * 级联选择、树选择的框和浮层：框的样子和下拉选择、多选一样，浮层里放各自的面板。
 * 读屏把它当成一个下拉框，会念现在选的是什么
 */
export function PickerField({
  picked,
  values,
  placeholder = "请选择",
  onRemove,
  onClear,
  error,
  disabled: own,
  loading = false,
  name,
  focusOn,
  className,
  classNames,
  "aria-label": label,
  children,
}: PickerFieldProps) {
  const box = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const disabled = useDisabled(own);
  // 开着时被禁用，就收起来，恢复以后也不会自己弹出来
  if (open && disabled) setOpen(false);
  const invalid = useFieldError(error);
  return (
    <Popover.Root
      open={open}
      onOpenChange={(next, details) => {
        if (!keepOpen(box, next, details)) setOpen(next);
      }}
    >
      <PickerBox
        ref={box}
        picked={picked}
        placeholder={placeholder}
        open={open}
        disabled={disabled}
        invalid={invalid}
        onRemove={onRemove}
        onClear={onClear}
        className={className}
        boxClassName={classNames?.box}
        trigger={(trigger) => (
          <Field.Control
            disabled={disabled}
            name={name}
            value={values.join("\n")}
            render={({
              name: field,
              value: _,
              defaultValue: __,
              ...props
            }: ComponentProps<"input">) => (
              <>
                <Popover.Trigger
                  {...(props as ComponentProps<"button">)}
                  {...trigger}
                  onKeyDown={(event) => {
                    trigger.onKeyDown(event);
                    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                    event.preventDefault();
                    setOpen(true);
                  }}
                  role="combobox"
                  aria-haspopup="dialog"
                  aria-label={label}
                  aria-invalid={invalid || undefined}
                />
                {field &&
                  !disabled &&
                  values.map((value) => (
                    <input key={value} type="hidden" name={field} value={value} />
                  ))}
              </>
            )}
          />
        )}
      />
      <Popover.Portal>
        <Popover.Positioner
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className={floatingLayer}
        >
          <Popover.Popup
            ref={popup}
            aria-label={label ?? placeholder}
            initialFocus={(type) => {
              // 用手指点开时不进搜索框，免得键盘弹出来挡住
              if (type === "touch") return popup.current ?? true;
              for (const selector of focusOn) {
                const found = popup.current?.querySelector<HTMLElement>(selector);
                if (found) return found;
              }
              return true;
            }}
            className={mergeClasses(
              floatingBox,
              "flex max-h-(--available-height) max-w-(--available-width) min-w-(--anchor-width) flex-col",
              classNames?.panel,
            )}
          >
            {loading ? <PanelLoading /> : children(() => setOpen(false))}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
