"use client";

import { Toolbar } from "@base-ui/react/toolbar";
import {
  Children,
  type ComponentProps,
  createContext,
  Fragment,
  isValidElement,
  type KeyboardEvent,
  type ReactNode,
  use,
  useId,
  useLayoutEffect,
  useRef,
} from "react";
import { Checkbox } from "./checkbox.tsx";
import {
  type ChoiceGroupProps,
  ChoiceLabel,
  type ChoiceState,
  RadioMark,
  SingleChoice,
  type SingleValueProps,
  useChoiceRoot,
} from "../parts/choice-group.tsx";
import { FieldFrame } from "../parts/field-frame.tsx";
import { cx, mergeClasses } from "../common/lib.ts";
import { useFieldValue } from "@ui/base-web/field-value";

export type ChoiceCardProps<Value extends string = string> = {
  value: Value;
  /** 左边，例如 <FeatureIcon size="sm" />、支付方式的标志。同一组里要么都有，要么都没有 */
  leading?: ReactNode;
  /** 读屏念的名称 */
  title: ReactNode;
  /** 一句话说明选它会怎样 */
  description?: ReactNode;
  /** 写在说明下面，例如价格。点它等于点这张卡片 */
  children?: ReactNode;
  disabled?: boolean;
  /** 改这一张，例如 p-4 */
  className?: string;
  classNames?: {
    /** 中间那一块：几行字之间的间隔 */
    content?: string;
  };
};

type Common = ChoiceGroupProps & {
  /** 几个 ChoiceCard，直接放在里面。自己包一层的组件，value、disabled 也要写在它上面 */
  children: ReactNode;
  /** 宽的地方排成几列，手机上都是一列 */
  columns?: keyof typeof COLUMNS;
};

type MultipleProps<Value extends string> = Common & {
  /** 可以选几个 */
  multiple: true;
  value?: readonly NoInfer<Value>[];
  defaultValue?: readonly NoInfer<Value>[];
  /** 按卡片的先后排 */
  onValueChange?: (value: Value[]) => void;
};

export type ChoiceCardsProps<Value extends string> =
  (Common & SingleValueProps<Value> & { multiple?: false }) | MultipleProps<Value>;

const COLUMNS = {
  1: "",
  2: "ui-tablet:grid-cols-2",
  3: "ui-tablet:grid-cols-2 ui-desktop:grid-cols-3",
} as const;

/** 离标题和下面的说明各 12，Field 已经留了 6 */
const listClass = (columns: keyof typeof COLUMNS) =>
  cx("grid grid-cols-1 gap-3 py-1.5", COLUMNS[columns]);

/** 一组里有哪几项，从放进来的 ChoiceCard 上读：选中的还在不在、焦点停在哪，第一次画就要知道 */
type Option<Value extends string> = { value: Value; disabled?: boolean; card: ReactNode };

const optionsOf = <Value extends string>(children: ReactNode): Option<Value>[] =>
  Children.toArray(children).flatMap((card) => {
    if (!isValidElement<ChoiceCardProps<Value>>(card)) return [];
    if (card.type === Fragment) return optionsOf<Value>(card.props.children);
    return { value: card.props.value, disabled: card.props.disabled, card };
  });

type CardState = ChoiceState & {
  /** 右上角的圈或方框。described 是这一张有没有说明 */
  mark: (described: boolean) => ReactNode;
};

const CardContext = createContext<CardState | undefined>(undefined);

/**
 * 一组选项卡片 ChoiceCards：选项要解释时用，例如选方案、选身份、选支付方式，整张卡片都能点。放在页面底色上。
 * 整组只停一次 Tab：单选时方向键换到哪个就选中哪个，多选时方向键只移动，空格勾选。
 * 可以受控，也可以只写 name 放进 <form>
 */
export function ChoiceCards<Value extends string>(props: ChoiceCardsProps<Value>) {
  if (props.multiple) return <MultipleCards {...props} />;
  const { columns = 1, multiple: _, children, ...rest } = props;
  return (
    <SingleChoice {...rest} options={optionsOf<Value>(children)} listClassName={listClass(columns)}>
      {({ value, card }: Option<Value>, state) => (
        <CardContext
          value={{
            ...state,
            mark: (described) => (
              // 焦点描在整张卡片上
              <RadioMark
                value={value}
                state={state}
                described={described}
                className="outline-none"
              />
            ),
          }}
        >
          {card}
        </CardContext>
      )}
    </SingleChoice>
  );
}

/** 不和别的键一起按时，左右键当成上下键：卡片可能排成几列，Base UI 只认一个方向 */
function turnArrow(event: KeyboardEvent) {
  const key = { ArrowRight: "ArrowDown", ArrowLeft: "ArrowUp" }[event.key];
  if (!key || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  event.target.dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true }));
}

function MultipleCards<Value extends string>({
  label,
  hideLabel,
  description,
  error,
  required,
  disabled = false,
  name,
  form,
  children,
  columns = 1,
  value,
  defaultValue = [],
  onValueChange,
  className,
  classNames,
  ref,
}: MultipleProps<Value>) {
  const options = optionsOf<Value>(children);
  const id = useId();
  const labelId = `${id}-label`;
  const messageId = `${id}-message`;
  const { root, control, focus, track, setDefault, locked } = useChoiceRoot(ref);
  const [chosen, setChosen] = useFieldValue<readonly Value[]>(
    value,
    defaultValue,
    control,
    (next) => setDefault((item) => next.some((kept) => kept === item)),
  );
  // 脚本刚接上时，访客之前勾的几个会一次补上，不能都从旧的算
  const latest = useRef(chosen);
  useLayoutEffect(() => {
    latest.current = chosen;
  });
  const toggle = (changed: Value, on: boolean) => {
    // 选项换掉后，不在里面的顺便去掉
    const next = options
      .map((option) => option.value)
      .filter((item) => (item === changed ? on : latest.current.includes(item)));
    latest.current = next;
    setChosen(next);
    onValueChange?.(next);
  };
  // 浏览器没有“至少勾一个”的检查，写在第一个能勾的上面，提交时提示也指着它
  const missing = required && !options.some((option) => chosen.includes(option.value));
  useLayoutEffect(() => {
    let message = missing ? "请至少选一项" : "";
    for (const box of root.current?.querySelectorAll("input") ?? []) {
      box.setCustomValidity(box.disabled ? "" : message);
      if (!box.disabled) message = "";
    }
  });
  return (
    <FieldFrame
      label={
        <>
          {label}
          {required && <span className="sr-only">（必填，至少选一项）</span>}
        </>
      }
      hideLabel={hideLabel}
      description={description}
      error={error}
      required={required}
      disabled={disabled}
      labelId={labelId}
      messageId={messageId}
      onLabelClick={focus}
      className={className}
      classNames={classNames}
    >
      <Toolbar.Root
        ref={root}
        {...track}
        role="group"
        orientation="vertical"
        aria-orientation={undefined}
        aria-labelledby={labelId}
        aria-describedby={error || description ? messageId : undefined}
        onKeyDown={turnArrow}
        className={listClass(columns)}
      >
        {options.map((option, index) => {
          const state = {
            checked: chosen.includes(option.value),
            disabled: disabled || Boolean(option.disabled),
            invalid: Boolean(error),
            labelId: `${id}-${index}-label`,
            descriptionId: `${id}-${index}-description`,
          };
          const mark = (described: boolean) => (
            <Toolbar.Button
              nativeButton={false}
              disabled={state.disabled}
              focusableWhenDisabled={false}
              render={(props) => (
                <Checkbox
                  {...(props as ComponentProps<typeof Checkbox>)}
                  // 回车是提交表单，空格才是勾选。Base UI 的工具栏把回车也当成点按
                  onKeyDown={(event) => {
                    if (event.key !== "Enter") props.onKeyDown?.(event);
                  }}
                  role="checkbox"
                  checked={state.checked}
                  onCheckedChange={(on, details) => {
                    if (locked()) return details.cancel();
                    toggle(option.value, on);
                  }}
                  error={state.invalid}
                  name={name}
                  form={form}
                  value={option.value}
                  aria-labelledby={state.labelId}
                  aria-describedby={described ? state.descriptionId : undefined}
                />
              )}
            />
          );
          return (
            <CardContext key={option.value} value={{ ...state, mark }}>
              {option.card}
            </CardContext>
          );
        })}
      </Toolbar.Root>
    </FieldFrame>
  );
}

/** 一张选项卡片，直接放在 ChoiceCards 里 */
export function ChoiceCard<Value extends string>({
  leading,
  title,
  description,
  children,
  className,
  classNames,
}: ChoiceCardProps<Value>) {
  const state = use(CardContext);
  if (!state) throw new Error("ChoiceCard 要放在 ChoiceCards 里");
  const { checked, disabled, labelId, descriptionId, mark } = state;
  const described = Boolean(description);
  return (
    <ChoiceLabel
      className={mergeClasses(
        "relative flex min-w-0 gap-4 rounded-ui-2xl p-5 transition-[background-color,box-shadow] duration-ui-fast forced-colors:border",
        // 只有一行标题时，和图标、圈对齐中线
        description || children ? "items-start" : "items-center",
        "has-focus-visible:outline-2 has-focus-visible:outline-ui-border-focus [&_[role=checkbox]]:outline-none!",
        // 高对比度下选中的描粗一点，焦点离开一点画，两样同时有也分得出来
        "forced-colors:has-focus-visible:outline-offset-2",
        disabled
          ? "bg-ui-bg-disabled text-ui-text-disabled [--ui-feature-icon-bg:var(--color-ui-bg-sunken)] [--ui-feature-icon-text:var(--text-color-ui-text-secondary)]"
          : cx(
              "cursor-pointer ground-ui-surface bg-ui-bg-surface text-ui-text-secondary shadow-ui-sm hover:shadow-ui-md",
              checked &&
                "inset-ring-2 inset-ring-ui-border-selected forced-colors:not-has-focus-visible:outline-2 forced-colors:not-has-focus-visible:-outline-offset-2",
            ),
        className,
      )}
    >
      {leading}
      <div
        className={mergeClasses(
          "flex min-w-0 flex-1 flex-col gap-1 text-ui-md wrap-anywhere",
          classNames?.content,
        )}
      >
        <div
          id={labelId}
          className={cx("text-ui-lg font-ui-semibold", !disabled && "text-ui-text-primary")}
        >
          {title}
        </div>
        {description && <div id={descriptionId}>{description}</div>}
        {children}
      </div>
      {mark(described)}
    </ChoiceLabel>
  );
}
