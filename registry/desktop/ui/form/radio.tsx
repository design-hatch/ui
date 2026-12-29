"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import {
  type ReactNode,
  type Ref,
  type RefObject,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { cx, focusOuter, layer } from "@/components/ui/lib";
import { ChoiceItem } from "@/components/ui/parts/choice-item";
import { Field, type FieldTexts } from "@/components/ui/parts/field";
import { useFieldValue } from "@/components/ui/parts/use-field-value";

export type RadioOption<Value extends string = string> = {
  value: Value;
  /** 选项文字，可以带链接 */
  label: ReactNode;
  /** 写在文字下面的说明 */
  description?: ReactNode;
  /** 画在选项上面的图，例如外观的缩略图，点图也能选。一组里都写，几项平分宽度 */
  picture?: ReactNode;
  disabled?: boolean;
};

export type RadioGroupProps<Value extends string> = Omit<FieldTexts, "labelEnd" | "on"> & {
  /** 2 到 5 个，再多用选择框 */
  options: readonly RadioOption<Value>[];
  /** 没有选时是 null */
  value?: NoInfer<Value> | null;
  /** 默认选中最常见的一项 */
  defaultValue?: NoInfer<Value> | null;
  onValueChange?: (value: Value) => void;
  /** 横着排，选项的字很短时用 */
  horizontal?: boolean;
  /** 整组都不能选 */
  disabled?: boolean;
  /** 放在表单里时写，提交时带上选中的 value */
  name?: string;
  /** 用来把焦点移进来，例如提交后停到第一个出错的地方 */
  ref?: Ref<{ focus: () => void }>;
};

/**
 * 单选 Radio：选项 2 到 5 个时，全部列出来选一个。标题写在上面，说明写在下面，出错时说明换成错误。
 * 整组只停一次 Tab，方向键换到哪个就选中哪个。可以受控，也可以只写 name 放进 <form>
 */
export function RadioGroup<Value extends string>({
  label,
  description,
  error,
  required,
  disabled = false,
  options,
  value,
  defaultValue = null,
  onValueChange,
  horizontal = false,
  name,
  ref,
  ...rest
}: RadioGroupProps<Value>) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  // 从里面看不见的控件找到所在的表单
  const control = useMemo<RefObject<HTMLInputElement | null>>(
    () => ({
      get current() {
        return root.current?.querySelector("input") ?? null;
      },
    }),
    [],
  );
  const [chosen, setChosen] = useFieldValue<Value | null>(value, defaultValue, control, (next) => {
    for (const input of root.current?.querySelectorAll("input") ?? [])
      input.defaultChecked = input.value === next;
  });
  // 选项换掉后，原来选的可能不在里面了，这时算没有选，也不会交上去
  const selected = options.some((option) => option.value === chosen) ? chosen : null;
  const pictured = options.some(({ picture }) => picture !== undefined);
  // 选中的那一项去掉又回来时，Base UI 不会把 Tab 停的地方移回它
  const stop = disabled
    ? undefined
    : options.find((option) => option.value === selected && !option.disabled);

  // 整组只有一项能用 Tab 停到：选中的，没有选就是第一个能选的
  const focus = () => {
    const find = (selector: string) => root.current?.querySelector<HTMLElement>(selector);
    (
      find('[role=radio][tabindex="0"]:not(:disabled)') ?? find("[role=radio]:not(:disabled)")
    )?.focus();
  };
  useImperativeHandle(ref, () => ({ focus }), []);

  // 焦点停在某一项上时，那一项被去掉了，或者整组禁用一会儿等保存：焦点留在组里，恢复时放回来
  const inside = useRef(false);
  useLayoutEffect(() => {
    const { activeElement: active, body } = document;
    if (!inside.current || root.current?.contains(active)) return;
    if (active === body) focus();
    else inside.current = false;
  });

  return (
    <Field
      {...rest}
      label={label}
      description={description}
      error={error}
      required={required}
      disabled={disabled}
      gap={8}
      onLabelClick={focus}
    >
      <BaseRadioGroup<Value | null>
        ref={root}
        onFocus={() => {
          inside.current = true;
        }}
        onBlur={({ target }) => {
          // 切到别的应用时焦点其实还在原处；因为被禁用才丢的，也不算离开
          if (document.hasFocus() && !target.matches(":disabled")) inside.current = false;
        }}
        value={selected}
        onValueChange={(next) => {
          if (next === null) return;
          setChosen(next);
          onValueChange?.(next);
        }}
        required={required}
        disabled={disabled}
        name={name}
        className={
          pictured
            ? "grid auto-cols-fr grid-flow-col gap-5"
            : horizontal
              ? "flex flex-wrap items-start gap-x-4 gap-y-2"
              : "flex flex-col items-start gap-2"
        }
      >
        {options.map((option, index) => {
          const off = disabled || Boolean(option.disabled);
          const itemId = `${id}-${index}`;
          return (
            <ChoiceItem
              key={option.value}
              render={
                <label
                  className={cx(
                    "group/radio relative flex cursor-default gap-2 text-ui-sm select-none in-[fieldset:disabled]:pointer-events-none",
                    pictured ? "min-w-0 flex-col items-center" : "w-fit max-w-full items-start",
                  )}
                />
              }
            >
              {pictured && (
                <span
                  className={cx(
                    "block w-full overflow-clip rounded-ui-lg",
                    option.value === selected
                      ? "outline-2 outline-ui-border-selected"
                      : // 描边画在小图自己身上：固定成浅色、深色的小图，描边也跟着固定
                        "*:rounded-ui-lg *:outline *:-outline-offset-1 *:outline-ui-border-default forced-colors:outline forced-colors:-outline-offset-1",
                    off && "opacity-50",
                  )}
                >
                  {option.picture}
                </span>
              )}
              <span className={pictured ? "flex max-w-full items-start gap-2" : "contents"}>
                {/* 高一行，文字换行时圆圈也和第一行对齐 */}
                <span className="flex h-lh items-center">
                  <Radio.Root
                    value={option.value}
                    disabled={off}
                    {...(stop && { tabIndex: option === stop ? 0 : -1 })}
                    aria-labelledby={`${itemId}-label`}
                    // 用真的按钮：放在 <fieldset disabled> 里时，浏览器会一起禁用
                    nativeButton
                    render={(props) => (
                      // Base UI 会把整组的说明也写到每一项上，读屏每换一项都要再念一遍，只留这一项自己的
                      <button
                        {...props}
                        type="button"
                        aria-describedby={option.description ? `${itemId}-text` : undefined}
                      />
                    )}
                    className={cx(
                      // 圆圈只有 16，点按的范围往外扩 8
                      "cursor-default before:absolute before:-inset-2",
                      layer,
                      focusOuter,
                      circle(option.value === selected, off, Boolean(error)),
                    )}
                  >
                    <Radio.Indicator className="size-1.5 rounded-ui-full bg-current forced-colors:bg-[CanvasText]" />
                  </Radio.Root>
                </span>
                <span className="flex min-w-0 flex-col">
                  <span
                    id={`${itemId}-label`}
                    className={cx(
                      "wrap-anywhere",
                      off
                        ? "text-ui-text-disabled"
                        : cx(
                            error ? "text-ui-error-text" : "text-ui-text-primary",
                            "in-[fieldset:disabled]:text-ui-text-disabled",
                          ),
                    )}
                  >
                    {option.label}
                  </span>
                  {option.description && (
                    <span
                      id={`${itemId}-text`}
                      className={cx(
                        "text-ui-xs wrap-anywhere",
                        off
                          ? "text-ui-text-disabled"
                          : "text-ui-text-secondary in-[fieldset:disabled]:text-ui-text-disabled",
                      )}
                    >
                      {option.description}
                    </span>
                  )}
                </span>
              </span>
            </ChoiceItem>
          );
        })}
      </BaseRadioGroup>
    </Field>
  );
}

/** 单选的圆圈。描边用真的 border：选中时看不见，Windows 高对比度下仍然有一圈 */
const circle = (on: boolean, disabled: boolean, invalid: boolean) =>
  cx(
    "inline-flex size-4 shrink-0 items-center justify-center rounded-ui-full transition-[background-color,border-color] duration-ui-fast",
    disabled
      ? cx(
          "border bg-ui-bg-disabled text-ui-text-disabled",
          on ? "border-transparent" : "border-ui-border-default",
        )
      : cx(
          on
            ? "border border-transparent bg-ui-brand-solid text-ui-brand-on-solid group-hover/radio:bg-ui-brand-solid-hover"
            : cx(
                "bg-ui-bg-surface group-hover/radio:after:bg-ui-bg-hover group-active/radio:after:bg-ui-bg-pressed in-[fieldset:disabled]:border-ui-border-default",
                invalid ? "border-[1.5px] border-ui-error-text" : "border border-ui-border-strong",
              ),
          // 外面套了 <fieldset disabled> 时收不到 disabled，也换成禁用的样子
          "in-[fieldset:disabled]:bg-ui-bg-disabled in-[fieldset:disabled]:text-ui-text-disabled",
        ),
  );
