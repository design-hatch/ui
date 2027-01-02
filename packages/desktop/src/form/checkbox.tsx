"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { cx, focusOuter, layer, mergeClasses } from "../common/lib.ts";
import { checkBox, CheckGlyph } from "../parts/check-mark.tsx";
import { ChoiceItem } from "../parts/choice-item.tsx";
import { ErrorText, FieldFrame, type FieldTexts } from "../parts/field-frame.tsx";
import { useFieldValue } from "@ui/base-web/field-value";

const GroupContext = createContext({ disabled: false, invalid: false });

export type CheckboxProps = Omit<
  ComponentProps<typeof BaseCheckbox.Root>,
  | "className"
  | "style"
  | "render"
  | "nativeButton"
  | "children"
  | "parent"
  | "checked"
  | "onCheckedChange"
> & {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** 只选了一部分：表头的全选，或者选中的几个对象有的开、有的关 */
  indeterminate?: boolean;
  /** 写在文字下面的说明 */
  description?: ReactNode;
  /** 只要变红时传 true；写成文字时，下面会写出来，替换说明 */
  error?: ReactNode;
  /** 只用来排布，例如 mt-2 */
  className?: string;
} & (
    | {
        /** 选项文字，点它也能切换。可以带链接；要换颜色时自己包一层，例如做完的一条变浅 */
        children: ReactNode;
      }
    | { children?: undefined; /** 不写文字时一定要写，读屏念它 */ "aria-label": string }
    | { children?: undefined; /** 文字写在别处时，传它的 id */ "aria-labelledby": string }
  );

/**
 * 复选 Checkbox：可以选几个，或者单独表示“同意”。改了马上生效的设置用开关。
 * 可以受控，也可以只写 name 放进 <form>。几个一组、要有标题时，外面套 CheckboxGroup
 */
export function Checkbox({
  checked: controlled,
  defaultChecked = false,
  onCheckedChange,
  indeterminate = false,
  disabled: own = false,
  description,
  error,
  children,
  inputRef,
  className,
  "aria-describedby": describedBy,
  ...rest
}: CheckboxProps) {
  const id = useId();
  const group = useContext(GroupContext);
  // 看不见的复选框，表单认的是它
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(inputRef, () => input.current as HTMLInputElement, []);
  const [checked, setChecked] = useFieldValue(controlled, defaultChecked, input, (on) => {
    if (input.current) input.current.defaultChecked = on;
  });
  const on = checked || indeterminate;
  const disabled = own || group.disabled;
  const invalid = Boolean(error) || group.invalid;
  const errorText = error === true ? undefined : error;
  const messageId = children && (errorText || description) ? `${id}-message` : undefined;

  const box = (
    <BaseCheckbox.Root
      {...rest}
      {...(children !== undefined && { "aria-labelledby": `${id}-label` })}
      aria-invalid={invalid || undefined}
      inputRef={input}
      checked={checked}
      indeterminate={indeterminate}
      disabled={disabled}
      onCheckedChange={(next) => {
        setChecked(next);
        onCheckedChange?.(next);
      }}
      // 用真的按钮：放在 <fieldset disabled> 里时，浏览器会一起禁用
      nativeButton
      render={(props) => (
        // 放在一组里时，Base UI 会让每一项都重复念整组的说明，这里只留这一项自己的
        <button
          {...props}
          type="button"
          aria-describedby={[describedBy, messageId].filter(Boolean).join(" ") || undefined}
        />
      )}
      className={cx(
        // 方框只有 16，点按的范围往外扩 8
        "cursor-default before:absolute before:-inset-2",
        layer,
        focusOuter,
        checkBox(on, disabled, invalid),
        !disabled &&
          (on
            ? "group-hover/check:bg-ui-brand-solid-hover"
            : "group-hover/check:after:bg-ui-bg-hover group-active/check:after:bg-ui-bg-pressed"),
      )}
    >
      {on && <CheckGlyph indeterminate={indeterminate} />}
    </BaseCheckbox.Root>
  );
  const frame = "group/check relative w-fit in-[fieldset:disabled]:pointer-events-none";
  if (children === undefined)
    return <span className={mergeClasses("flex", frame, className)}>{box}</span>;
  return (
    <ChoiceItem
      render={
        <label
          className={mergeClasses(
            "flex max-w-full cursor-default items-start gap-2 text-ui-sm select-none",
            frame,
            className,
          )}
        />
      }
    >
      {/* 高一行，文字换行时方框也和第一行对齐 */}
      <span className="flex h-lh items-center">{box}</span>
      <span className="flex min-w-0 flex-col">
        <span
          id={`${id}-label`}
          className={cx(
            "wrap-anywhere",
            disabled
              ? "text-ui-text-disabled"
              : cx(
                  invalid ? "text-ui-error-text" : "text-ui-text-primary",
                  "in-[fieldset:disabled]:text-ui-text-disabled",
                ),
          )}
        >
          {children}
        </span>
        {/* 一直在页面里，错误放进来时读屏才会念 */}
        <span aria-live="polite">
          {errorText && (
            <span id={messageId}>
              <ErrorText>{errorText}</ErrorText>
            </span>
          )}
        </span>
        {!errorText && description && (
          <span
            id={messageId}
            className={cx(
              "text-ui-xs wrap-anywhere",
              disabled
                ? "text-ui-text-disabled"
                : "text-ui-text-secondary in-[fieldset:disabled]:text-ui-text-disabled",
            )}
          >
            {description}
          </span>
        )}
      </span>
    </ChoiceItem>
  );
}

export type CheckboxGroupProps = Omit<FieldTexts, "labelTrailing"> & {
  /** 整组都不能选 */
  disabled?: boolean;
  /** 几个 Checkbox */
  children: ReactNode;
};

/** 一组复选：标题写在上面，说明写在下面。出错时说明换成错误，没选的方框和文字都变红 */
export function CheckboxGroup({
  label,
  description,
  error,
  required,
  disabled = false,
  children,
  ...rest
}: CheckboxGroupProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const invalid = Boolean(error);
  const state = useMemo(() => ({ disabled, invalid }), [disabled, invalid]);
  return (
    <FieldFrame
      {...rest}
      label={
        <>
          {label}
          {/* 一组没有“必填”这个属性，写成字读屏才念得到 */}
          {required && <span className="sr-only">（必填）</span>}
        </>
      }
      description={description}
      error={error}
      required={required}
      disabled={disabled}
      gap={8}
      labelId={`${id}-label`}
      messageId={`${id}-message`}
      onLabelClick={() =>
        box.current?.querySelector<HTMLElement>("[role=checkbox]:not(:disabled)")?.focus()
      }
    >
      <div
        ref={box}
        role="group"
        aria-labelledby={`${id}-label`}
        aria-describedby={error || description ? `${id}-message` : undefined}
        className="flex flex-col items-start gap-2"
      >
        <GroupContext value={state}>{children}</GroupContext>
      </div>
    </FieldFrame>
  );
}
