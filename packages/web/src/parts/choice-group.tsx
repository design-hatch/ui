"use client";

// 单选和选项卡片共用的部分

import { Field as BaseField } from "@base-ui/react/field";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import {
  Fragment,
  type ReactNode,
  type Ref,
  type RefObject,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";
import { FieldFrame, type FieldClassNames, type FieldTexts } from "./field-frame.tsx";
import { cx } from "../common/lib.ts";
import { useFieldValue } from "@ui/base-web/field-value";

/** 一组选项都有的参数 */
export type ChoiceGroupProps = FieldTexts & {
  required?: boolean;
  /** 整组都不能选 */
  disabled?: boolean;
  /** 放在表单里时写，提交时带上选中的 value */
  name?: string;
  /** 写在 <form> 外面时，传那个表单的 id */
  form?: string;
  /** 只能用来把焦点移进来，例如提交后停到第一个出错的地方 */
  ref?: Ref<{ focus: () => void }>;
  classNames?: Pick<FieldClassNames, "label" | "note">;
};

export type SingleValueProps<Value extends string> = {
  /** 没有选时是 null */
  value?: NoInfer<Value> | null;
  /** 默认选中最常见的一项。涉及费用或隐私时不写，让访客自己选 */
  defaultValue?: NoInfer<Value> | null;
  onValueChange?: (value: Value) => void;
};

type ChoiceOption<Value extends string> = { value: Value; disabled?: boolean };

/** 每一项的状态，画的时候用 */
export type ChoiceState = {
  checked: boolean;
  disabled: boolean;
  invalid: boolean;
  /** 不写时由 Base UI 决定停在哪一项 */
  tabIndex?: 0 | -1;
  /** 写在文字和说明上，读屏才会念每一项自己的 */
  labelId: string;
  descriptionId: string;
};

export type ChoiceLabelProps = {
  className: string;
  children: ReactNode;
};

/** 每一项外面的 <label>。用 Field.Item 隔开，不然读屏会把每一项都念成整组的标题 */
export const ChoiceLabel = ({ className, children }: ChoiceLabelProps) => (
  <BaseField.Item render={<label className={className} />}>{children}</BaseField.Item>
);

const CAN_FOCUS = ":is([role=radio], [role=checkbox]):not([aria-disabled=true])";

const never = () => () => {};

/** 整组的外框：现在能停的那一项、所在的表单，都从它里面找 */
export function useChoiceRoot(ref: ChoiceGroupProps["ref"]) {
  const root = useRef<HTMLDivElement>(null);
  const control = useMemo<RefObject<HTMLInputElement | null>>(
    () => ({
      get current() {
        return root.current?.querySelector("input") ?? null;
      },
    }),
    [],
  );
  // 整组只有一项能用 Tab 停到，Base UI 会让它是选中的，没有选就是第一个能选的
  const focus = () => {
    const find = (selector: string) => root.current?.querySelector<HTMLElement>(selector);
    (find('[tabindex="0"]') ?? find(CAN_FOCUS))?.focus();
  };
  useImperativeHandle(ref, () => ({ focus }), []);

  // 焦点停在某一项上时，那一项被去掉了：焦点留在组里，不掉回页面开头
  const inside = useRef(false);
  useLayoutEffect(() => {
    if (!inside.current || document.activeElement !== document.body) return;
    inside.current = false;
    focus();
  });
  const track = {
    onFocus: () => {
      inside.current = true;
    },
    onBlur: () => {
      inside.current = false;
    },
  };

  /** 表单重置时，里面的控件回到 is 说的那几个 */
  const setDefault = (is: (value: string) => boolean) => {
    for (const input of root.current?.querySelectorAll("input") ?? []) {
      input.defaultChecked = is(input.value);
    }
  };
  /** <fieldset disabled> 禁用的是里面看不见的控件，管不到外面看得见的这层 */
  const locked = () => Boolean(root.current?.closest("fieldset:disabled"));
  return { root, control, focus, track, setDefault, locked };
}

export type SingleChoiceProps<
  Value extends string,
  Option extends ChoiceOption<Value>,
> = ChoiceGroupProps &
  SingleValueProps<Value> & {
    options: readonly Option[];
    listClassName: string;
    children: (option: Option, state: ChoiceState) => ReactNode;
  };

/** 只能选一个的一组。每一项长什么样由 children 画 */
export function SingleChoice<Value extends string, Option extends ChoiceOption<Value>>({
  label,
  hideLabel,
  description,
  error,
  required,
  disabled = false,
  name,
  form,
  options,
  value,
  defaultValue = null,
  onValueChange,
  className,
  classNames,
  listClassName,
  ref,
  children,
}: SingleChoiceProps<Value, Option>) {
  const id = useId();
  const { root, control, focus, track, setDefault, locked } = useChoiceRoot(ref);
  const [chosen, setChosen] = useFieldValue<Value | null>(value, defaultValue, control, (next) =>
    setDefault((item) => item === next),
  );
  // 选项换掉后，原来选的可能不在里面了，这时算没有选
  const selected = options.some((option) => option.value === chosen) ? chosen : null;
  // 选中的那一项去掉又回来时，Base UI 不会把 Tab 停的地方移回它
  const stop = disabled
    ? undefined
    : options.find((option) => option.value === selected && !option.disabled);
  const change = (next: Value) => {
    setChosen(next);
    onValueChange?.(next);
  };

  // 没写 name 时，脚本接上之前浏览器不知道它们是一组，能同时选中几个。只在那时补一个名字，不会交上去
  const groupName = useSyncExternalStore(
    never,
    () => name,
    () => name ?? id,
  );
  // 脚本接上之前，点文字已经能选中看不见的那个控件，看得见的圈却没变。先放回去，再照访客选的改
  useLayoutEffect(() => {
    const inputs = [...(root.current?.querySelectorAll("input") ?? [])];
    const picked = inputs.findLastIndex((input) => input.checked && !input.defaultChecked);
    const option = options[picked];
    if (!option) return;
    for (const input of inputs) input.checked = input.defaultChecked;
    change(option.value);
  }, []);

  return (
    <FieldFrame
      label={label}
      hideLabel={hideLabel}
      description={description}
      error={error}
      required={required}
      disabled={disabled}
      onLabelClick={focus}
      className={className}
      classNames={classNames}
    >
      <BaseRadioGroup<Value | null>
        ref={root}
        {...track}
        value={selected}
        onValueChange={(next, details) => {
          if (locked()) return details.cancel();
          if (next !== null) change(next);
        }}
        required={required}
        disabled={disabled}
        name={groupName}
        form={form}
        className={listClassName}
      >
        {options.map((option, index) => (
          <Fragment key={option.value}>
            {children(option, {
              checked: option.value === selected,
              disabled: disabled || Boolean(option.disabled),
              invalid: Boolean(error),
              tabIndex: stop && (option === stop ? 0 : -1),
              labelId: `${id}-${index}-label`,
              descriptionId: `${id}-${index}-description`,
            })}
          </Fragment>
        ))}
      </BaseRadioGroup>
    </FieldFrame>
  );
}

export type RadioMarkProps = {
  value: string;
  /** 这一项有没有说明 */
  described?: boolean;
  className?: string;
  state: ChoiceState;
};

/** 单选的圈 */
export function RadioMark({
  value,
  described = false,
  className,
  state: { checked, disabled, invalid, tabIndex, labelId, descriptionId },
}: RadioMarkProps) {
  return (
    <Radio.Root
      value={value}
      disabled={disabled}
      {...(tabIndex !== undefined && { tabIndex })}
      aria-labelledby={labelId}
      // Base UI 会把整组的说明也写到每一项上，读屏每换一项都要再念一遍，只留这一项自己的
      render={(props) => (
        <span {...props} aria-describedby={described ? descriptionId : undefined} />
      )}
      className={cx(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-ui-full inset-ring-2 transition-[background-color,box-shadow] duration-ui-fast forced-colors:border-2",
        disabled
          ? "bg-ui-bg-disabled text-ui-text-disabled inset-ring-ui-border-default"
          : cx(
              "bg-ui-bg-surface text-ui-border-selected",
              invalid
                ? "inset-ring-ui-error-text"
                : checked
                  ? "inset-ring-ui-border-selected"
                  : "inset-ring-ui-border-strong group-hover/check:inset-ring-ui-border-selected",
            ),
        className,
      )}
    >
      <Radio.Indicator className="size-3 rounded-ui-full bg-current forced-colors:bg-[CanvasText]" />
    </Radio.Root>
  );
}
