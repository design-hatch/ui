"use client";

import { Combobox } from "@base-ui/react/combobox";
import { isComposing } from "@ui/base-web/composing";
import { ChevronDown, X } from "lucide-react";
import {
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cx, focusEdge, mergeClasses, thinScroll } from "../common/lib.ts";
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
import { fieldIcon, fieldBox, fieldInput } from "../parts/field-box.ts";
import { floatingLayer } from "../parts/floating.ts";
import { exactOption, matchesOption, mergeChosen } from "../parts/option-match.ts";
import { initials } from "../parts/typeahead.ts";
import { useAfterPress } from "../parts/use-after-press.ts";
import { useCloseOnLock } from "../parts/use-close-on-lock.ts";
import { useFieldValue } from "@ui/base-web/field-value";
import { useLeaveOnPress } from "../parts/use-leave-on-press.ts";
import { useCloseOnBlur, usePopupContainer } from "../common/platform.tsx";

type Common<Value extends string> = FieldTexts & {
  /** 选项，要分组就写成 { label, options }。中文能按拼音首字母找，写上 keywords 还能用全拼 */
  options: readonly OptionEntry<Value>[];
  placeholder?: string;
  /** 筛完一项都没有时，面板里写的字 */
  emptyText?: string;
  disabled?: boolean;
  name?: string;
  ref?: Ref<HTMLInputElement>;
  classNames?: FieldPanelClassNames;
};

type SingleProps<Value extends string> = Common<Value> & {
  multiple?: false;
  /**
   * 没有选时是 null。换了选中的对象、从外面清空时，给组合框换一个 key：
   * 值前后一样的话它分不出换过，写错标红的字会留着
   */
  value?: Value | null;
  defaultValue?: Value | null;
  /** 清空，或者写的字对不上时是 null */
  onValueChange?: (value: Value | null) => void;
  /** 选中的值不在选项里时显示的字。不写就当成没有选，也不提交 */
  missingLabel?: string;
  /** 写的字对不上时标红，下面写的话，例如“没有这个城市，请从列表里选” */
  mismatchText?: string;
};

type MultipleProps<Value extends string> = Common<Value> & {
  /** 能选几个，选中的变成标签 */
  multiple: true;
  value?: readonly Value[];
  defaultValue?: readonly Value[];
  onValueChange?: (value: Value[]) => void;
  /** 选中的值不在选项里时，标签上写的字。不写就不显示这一个，也不提交 */
  missingLabel?: (value: Value) => string;
};

export type ComboBoxProps<Value extends string> = SingleProps<Value> | MultipleProps<Value>;

/**
 * 组合框 ComboBox：选项超过 10 个时用，边打字边筛选。只能从列表里选，写的字对不上时留着字、标红，不当成新的一项。
 * 传 multiple 能选几个，放不下就换行长高，超过三行在框里滚
 */
export function ComboBox<Value extends string>(props: ComboBoxProps<Value>) {
  return props.multiple ? <Multiple {...props} /> : <Single {...props} />;
}

type Item = Option;
type ItemGroup = { label?: string; items: Item[] };

/** 拼音首字母也算一种写法 */
const withInitials = (option: Option): Item => ({
  ...option,
  keywords: `${option.keywords ?? ""} ${initials(option.label).replaceAll(/\s/g, "")}`,
});

/** Base UI 要么全是组，要么都不是。混着写时，散着的几项自成一组，没有标题 */
function toItems(entries: readonly OptionEntry[]): readonly Item[] | readonly ItemGroup[] {
  if (!entries.some(isOptionGroup)) return flatOptions(entries).map(withInitials);
  const groups: ItemGroup[] = [];
  for (const entry of entries) {
    if (isOptionGroup(entry))
      groups.push({ label: entry.label, items: entry.options.map(withInitials) });
    else {
      const last = groups.at(-1);
      if (last && last.label === undefined) last.items.push(withInitials(entry));
      else groups.push({ items: [withInitials(entry)] });
    }
  }
  return groups;
}

/** 传给 Base UI 的，和去掉分组排成一列的 */
function useItems(entries: readonly OptionEntry[]) {
  return useMemo(() => {
    const items = toItems(entries);
    return { items, all: items.flatMap((entry) => ("items" in entry ? entry.items : [entry])) };
  }, [entries]);
}

const sameItem = (a: Item, b: Item) => a.value === b.value;

/** 单选、多选传给 Combobox.Root 的一样的部分 */
const RULES = {
  isItemEqualToValue: sameItem,
  itemToStringLabel: (item: Item) => item.label,
  itemToStringValue: (item: Item) => item.value,
  filter: (item: Item, text: string) => matchesOption(item, text),
  autoHighlight: true,
} as const;

/** 拼音还没选完，回车、方向键、Esc 和退格都归输入法 */
function leaveToIme(event: KeyboardEvent & { preventBaseUIHandler?: () => void }) {
  if (!isComposing(event)) return false;
  event.preventBaseUIHandler?.();
  return true;
}

type IsClosedEscapeParams = {
  reason: string;
  cancel: () => void;
  allowPropagation: () => void;
};

/** 面板已经收起了再按 Esc，Base UI 会把选好的清掉。不清，让给外面的对话框 */
const isClosedEscape = (details: IsClosedEscapeParams) => {
  if (details.reason !== "escape-key") return false;
  details.cancel();
  details.allowPropagation();
  return true;
};

/** 外框、弹出来的面板和标题的 id，单选、多选都要 */
function useParts() {
  const box = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  return { box, panel, title: useId() };
}

const holds = (part: RefObject<HTMLElement | null>, target: EventTarget | null) =>
  target instanceof Node && Boolean(part.current?.contains(target));

/** 正在写、还没选上的字。wrong 是写完了，对不上 */
type Typing = { text: string; wrong?: boolean };

function Single<Value extends string>({
  options,
  value,
  defaultValue = null,
  onValueChange,
  missingLabel,
  mismatchText = "列表里没有这一项，请从列表里选",
  placeholder = "输入或选择",
  emptyText,
  name,
  ref,
  ...frame
}: SingleProps<Value>) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);
  const { box, panel, title } = useParts();
  const [open, setOpen] = useState(false);
  // 开着时被禁用就收起，之后恢复了也不自己弹出来
  if (open && frame.disabled) setOpen(false);
  useCloseOnLock(open, input, () => setOpen(false));
  useCloseOnBlur(open, () => setOpen(false));

  const [chosen, setChosen] = useFieldValue<Value | null>(value, defaultValue, input);
  const { items, all } = useItems(options);
  const selected: Item | null =
    all.find((option) => option.value === chosen) ??
    (chosen !== null && missingLabel !== undefined ? { value: chosen, label: missingLabel } : null);

  /** 没有在写时是 undefined，跟着选中的走 */
  const [typing, setTyping] = useState<Typing>();
  /** 和 typing 一样，不用等重新画完就是最新的 */
  const work = useRef(typing);
  const put = (next: Typing | undefined) => {
    work.current = next;
    setTyping(next);
  };
  // 外面换了选中的，或者没有接受刚才选的，就不留着写的字
  const [seen, setSeen] = useState(chosen);
  if (seen !== chosen) {
    setSeen(chosen);
    setTyping(undefined);
  }
  useLayoutEffect(() => {
    work.current = typing;
  }, [typing]);
  // 表单重置后，写了一半的字也不留
  useEffect(() => {
    const reset = (event: Event) => {
      if (!event.defaultPrevented && input.current?.form === event.target) put(undefined);
    };
    document.addEventListener("reset", reset);
    return () => document.removeEventListener("reset", reset);
  }, []);

  const choose = (next: Value | null) => {
    if (next === chosen) return;
    setSeen(next);
    setChosen(next);
    onValueChange?.(next);
  };
  const afterPress = useAfterPress();
  useLeaveOnPress(box);
  /** 正好是某一项就选上，空的就清掉。返回认不认得出来 */
  const take = ({ text }: Typing) => {
    const found = exactOption(all, text, selected);
    if (!found && text.trim() !== "") return false;
    put(undefined);
    choose((found?.value as Value | undefined) ?? null);
    return true;
  };
  /** 写完了：对不上就留着字、标红。返回能不能用 */
  const settle = () => {
    const now = work.current;
    if (!now || take(now)) return true;
    choose(null);
    if (!now.wrong)
      afterPress(() => {
        // 等的这一会儿里又接着写、换了选中的，就不标了
        if (work.current === now) put({ ...now, wrong: true });
      });
    return false;
  };
  const latest = useRef(take);
  useEffect(() => {
    latest.current = take;
  });
  // 选项后来才到，标红的字可能就在里面
  useEffect(() => {
    if (work.current?.wrong) latest.current(work.current);
  }, [all]);
  // 还没离开就整个被拿掉的，例如收起浮层：认得出来就算数；认不出来就不动原来的，这时标红也没人看得到
  useEffect(
    () => () => {
      if (work.current && !work.current.wrong) latest.current(work.current);
    },
    [],
  );
  const leave = (to: EventTarget | null) => {
    // 切到别的应用、点了自己的面板，都不算写完
    if (document.hasFocus() && !holds(panel, to)) settle();
  };

  return (
    <Combobox.Root<Item>
      {...RULES}
      items={items}
      value={selected}
      onValueChange={(next, details) => {
        if (isClosedEscape(details)) return;
        put(undefined);
        choose((next?.value as Value | undefined) ?? null);
      }}
      inputValue={typing?.text ?? selected?.label ?? ""}
      onInputValueChange={(next, details) => {
        // 收起面板时 Base UI 会把字改回选中的那一项，写错的字就看不到了，所以只认自己打的
        if (details.reason !== "input-change") return;
        put({ text: next });
      }}
      open={open}
      onOpenChange={(next) => setOpen(next)}
      disabled={frame.disabled}
      required={frame.required}
      name={name}
    >
      <Frame
        {...frame}
        box={box}
        labelId={title}
        error={typing?.wrong ? mismatchText : frame.error}
      >
        <Combobox.Input
          ref={input}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          onKeyDown={(event) => {
            if (leaveToIme(event) || event.key !== "Enter") return;
            // 有停着的一项时，回车是选它
            const picking = open && event.currentTarget.hasAttribute("aria-activedescendant");
            // 写错了就不提交表单
            if (!picking && !settle()) event.preventDefault();
          }}
          onBlur={(event) => leave(event.relatedTarget)}
          className={cx(fieldInput, "min-h-ui-control-sm pl-3")}
        />
      </Frame>
      <Panel
        ref={panel}
        labelId={title}
        emptyText={emptyText}
        className={frame.classNames?.panel}
        onBlur={(event) => {
          // 拖完滚动条，焦点可能停在面板上，从这里离开也算
          if (!holds(box, event.relatedTarget)) leave(event.relatedTarget);
        }}
      />
    </Combobox.Root>
  );
}

function Multiple<Value extends string>({
  options,
  value,
  defaultValue,
  onValueChange,
  missingLabel,
  placeholder = "输入或选择",
  emptyText,
  name,
  ref,
  multiple,
  ...frame
}: MultipleProps<Value>) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);
  const { box, panel, title } = useParts();
  const [open, setOpen] = useState(false);
  // 开着时被禁用就收起，之后恢复了也不自己弹出来
  if (open && frame.disabled) setOpen(false);
  useCloseOnLock(open, input, () => setOpen(false));
  const [text, setText] = useState("");
  /** 切到别的应用才收起的，筛选的字留着，回来接着找 */
  const away = useRef(false);
  useCloseOnBlur(open, () => {
    away.current = true;
    setOpen(false);
  });

  const [chosen, setChosen] = useFieldValue<readonly Value[]>(value, defaultValue ?? [], input);
  const { items, all } = useItems(options);
  const selected = [...new Set(chosen)].flatMap((own): Item[] => {
    const found = all.find((option) => option.value === own);
    if (found) return [found];
    return missingLabel ? [{ value: own, label: missingLabel(own) }] : [];
  });

  // 多选了一个，或者写了字输入框变宽，换行以后光标可能被挤到看不见的地方
  const chips = useRef<HTMLDivElement>(null);
  const count = selected.length;
  const last = useRef(count);
  /** 点叉之前滚到哪里。点完焦点回到输入框，会跟着滚到底，要换回来 */
  const before = useRef<number>(undefined);
  useLayoutEffect(() => {
    const list = chips.current;
    const fewer = count < last.current;
    last.current = count;
    if (!list || document.activeElement !== input.current) return;
    list.scrollTop = fewer && before.current !== undefined ? before.current : list.scrollHeight;
    before.current = undefined;
  }, [count, text]);

  return (
    <Combobox.Root<Item, true>
      {...RULES}
      multiple={multiple}
      items={items}
      value={selected}
      onValueChange={(next, details) => {
        if (isClosedEscape(details)) return;
        // 选完把筛选的字清掉，接着找下一个
        if (details.reason === "item-press") setText("");
        const values = mergeChosen(
          chosen,
          selected.map((item) => item.value as Value),
          next.map((item) => item.value as Value),
        );
        setChosen(values);
        onValueChange?.(values);
      }}
      inputValue={text}
      onInputValueChange={(next, details) => {
        if (isClosedEscape(details)) return;
        if (away.current && details.reason === "input-clear") return;
        away.current = false;
        setText(next);
      }}
      open={open}
      onOpenChange={(next, details) => {
        // 筛选时点一项，默认会收起。留着，才能连着选几个
        if (!next && details.reason === "item-press") details.cancel();
        else {
          away.current = false;
          setOpen(next);
        }
      }}
      disabled={frame.disabled}
      required={frame.required}
      name={name}
    >
      <Frame {...frame} box={box} labelId={title}>
        <Combobox.Chips
          ref={chips}
          className={cx(
            // 最多露三行：20 高的标签，行距 4，上下各 6。其中 2 在滚动的外面，滚过去的标签才不会盖住描边
            "relative my-0.5 flex max-h-19 min-w-0 flex-1 scroll-py-1 flex-wrap items-center gap-1 overflow-y-auto overscroll-contain py-1 pl-1.5",
            thinScroll,
          )}
        >
          {selected.map((item) => (
            <Combobox.Chip
              key={item.value}
              aria-label={item.label}
              className={cx(
                "flex h-5 max-w-full cursor-default items-center gap-0.5 rounded-ui-sm pr-1 pl-1.5 text-ui-xs select-none focus-visible:-outline-offset-2",
                // 框是白的时候，白底的标签看不见，换成凹陷色。聚焦时框也变白
                "bg-(--ui-kbd-bg) group-has-[input:focus]/combo:bg-ui-bg-sunken group-data-popup-open/combo:bg-ui-bg-sunken forced-colors:border",
                frame.disabled
                  ? "text-ui-text-disabled"
                  : "text-ui-text-primary in-[fieldset:disabled]:text-ui-text-disabled",
                focusEdge,
              )}
            >
              <span className="min-w-0 truncate">{item.label}</span>
              <Combobox.ChipRemove
                aria-label={`去掉${item.label}`}
                onClick={() => {
                  before.current = chips.current?.scrollTop;
                }}
                className={cx(
                  "relative before:absolute before:-inset-1",
                  fieldIcon(frame.disabled),
                  !frame.disabled && "hover:text-ui-text-primary",
                )}
              >
                <X size={12} className="block" />
              </Combobox.ChipRemove>
            </Combobox.Chip>
          ))}
          <Combobox.Input
            ref={input}
            placeholder={count === 0 ? placeholder : undefined}
            autoComplete="off"
            spellCheck={false}
            onKeyDown={(event) => {
              if (leaveToIme(event)) return;
              // 写着筛选的字时，回车不提交表单
              if (event.key === "Enter" && text.trim() !== "") event.preventDefault();
              // 按住退格删筛选的字，删完就停，不接着删标签
              if (event.key === "Backspace" && event.repeat && text === "")
                event.preventBaseUIHandler();
            }}
            onBlur={({ relatedTarget: to }) => {
              // 收起以后还留着的筛选的字，真的离开了才清
              if (document.hasFocus() && !holds(box, to) && !holds(panel, to)) setText("");
            }}
            className={cx(
              fieldInput,
              // 没写字时只要放得下光标，不为它空出一行
              text === "" ? "min-w-4" : "min-w-12",
              "h-5",
              count === 0 && "pl-1.5",
            )}
          />
        </Combobox.Chips>
      </Frame>
      <Panel
        ref={panel}
        labelId={title}
        emptyText={emptyText}
        className={frame.classNames?.panel}
      />
    </Combobox.Root>
  );
}

type FrameProps = FieldTexts & {
  classNames?: FieldPanelClassNames;
  disabled?: boolean;
  box: Ref<HTMLDivElement>;
  labelId: string;
  children: ReactNode;
};

/** 标题、外框和右边的箭头 */
function Frame({ box, children, ...field }: FrameProps) {
  const { error, disabled, classNames } = field;
  return (
    <FieldFrame {...field}>
      <Combobox.InputGroup
        ref={box}
        className={mergeClasses(
          fieldBox({ error: Boolean(error), disabled }),
          "group/combo min-h-ui-control-sm w-full rounded-ui-md",
          classNames?.box,
        )}
      >
        {children}
        <Combobox.Trigger
          aria-label="展开选项"
          // 不然会跟着输入框念标题
          aria-labelledby={undefined}
          className={cx(
            "flex h-ui-control-sm cursor-default items-center self-start px-2",
            fieldIcon(disabled),
          )}
        >
          <ChevronDown size={16} />
        </Combobox.Trigger>
      </Combobox.InputGroup>
    </FieldFrame>
  );
}

type PanelProps = {
  ref: Ref<HTMLDivElement>;
  labelId: string;
  emptyText?: string;
  className?: string;
  onBlur?: (event: FocusEvent) => void;
};

function Panel({ ref, labelId, emptyText, className, onBlur }: PanelProps) {
  return (
    <Combobox.Portal container={usePopupContainer()}>
      <Combobox.Positioner
        align="start"
        sideOffset={4}
        collisionPadding={8}
        className={floatingLayer}
      >
        <Combobox.Popup
          ref={ref}
          onBlur={onBlur}
          render={
            <OptionPanel className={mergeClasses("max-w-80 min-w-(--anchor-width)", className)} />
          }
        >
          <Combobox.Empty>
            <OptionEmpty>{emptyText}</OptionEmpty>
          </Combobox.Empty>
          <Combobox.List aria-labelledby={labelId} className={optionList}>
            {(entry: Item | ItemGroup, index: number) =>
              "items" in entry ? (
                <Combobox.Group key={entry.label ?? `loose ${index}`} items={entry.items}>
                  {index > 0 && <OptionDivider aria-hidden />}
                  {entry.label !== undefined && (
                    <Combobox.GroupLabel render={<OptionTitle />}>
                      {entry.label}
                    </Combobox.GroupLabel>
                  )}
                  <Combobox.Collection>{row}</Combobox.Collection>
                </Combobox.Group>
              ) : (
                row(entry)
              )
            }
          </Combobox.List>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  );
}

const row = (item: Item) => (
  <Combobox.Item
    key={item.value}
    value={item}
    disabled={item.disabled}
    render={<OptionItem icon={item.icon} description={item.description} />}
  >
    {item.label}
  </Combobox.Item>
);
