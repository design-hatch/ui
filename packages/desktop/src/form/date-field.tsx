"use client";

import { Input } from "@base-ui/react/input";
import { Popover } from "@base-ui/react/popover";
import { isComposing } from "@ui/base-web/composing";
import { Calendar as CalendarIcon, CalendarClock, CalendarRange, Clock3 } from "lucide-react";
import {
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
  type RefObject,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { Calendar } from "./calendar.tsx";
import {
  type CalendarBase,
  type DateRange,
  type DateType,
  parseDateText,
  type RangePreset,
  within,
} from "../parts/date.ts";
import { cx, mergeClasses } from "../common/lib.ts";
import { TALLEST } from "../parts/calendar-month.tsx";
import { readPart, whyNotDate } from "../parts/date-text.ts";
import { type FieldPanelClassNames, FieldFrame, type FieldTexts } from "../parts/field-frame.tsx";
import {
  fieldIcon,
  fieldBox,
  fieldInput,
  type FieldSize,
  focusFieldInput,
} from "../parts/field-box.ts";
import { floatingBox, floatingLayer, floatingMark } from "../parts/floating.ts";
import { useFieldValue } from "@ui/base-web/field-value";
import { useLeaveOnPress } from "../parts/use-leave-on-press.ts";
import { usePlatform, usePopupContainer } from "../common/platform.tsx";

export type { DateRange, RangePreset } from "../parts/date.ts";

export type DateFieldProps = CalendarBase &
  Omit<FieldTexts, "labelTrailing"> & {
    size?: FieldSize;
    disabled?: boolean;
    /**
     * 写错时给出原因，例如“没有这个日期”，改对了给 null。原因已经写在框下面，
     * 只在还要做别的时才接，例如不让提交。写错的时候值是 null，写的字留在框里
     */
    onInvalid?: (message: string | null) => void;
    /** 一段日期用同一个名称提交开始、结束两份 */
    name?: string;
    /** 里面的输入框；一段日期是写开始的那个 */
    ref?: Ref<HTMLInputElement>;
    classNames?: FieldPanelClassNames;
  } & (
    | {
        type?: DateType;
        /**
         * date 写 2026-12-26，datetime 写 2026-12-26 14:30，time 写 14:30，没有时是 null。
         * 写错的时候值也是 null，所以换一条记录、从外面清空时要连 key 一起换，不然写错的字还留在框里
         */
        value?: string | null;
        defaultValue?: string | null;
        /** 清空或者写错时是 null */
        onValueChange?: (value: string | null) => void;
        placeholder?: string;
      }
    | {
        /** 一段日期，开始、结束各写各的 */
        type: "range";
        /** 没有时是 null。换一条记录、从外面清空时要连 key 一起换，和上面一样 */
        value?: DateRange | null;
        defaultValue?: DateRange | null;
        /** 清空、写错或者只写了一头时是 null */
        onValueChange?: (value: DateRange | null) => void;
        /** 两个输入框空着时各写什么 */
        placeholder?: string;
        endPlaceholder?: string;
        /** 左侧的常用范围，不传就是今天、最近 7 天这些，传空的就没有 */
        presets?: readonly RangePreset[];
      }
  );

const KINDS = {
  date: { icon: CalendarIcon, placeholder: "年-月-日", open: "打开日历" },
  range: { icon: CalendarRange, placeholder: "开始", open: "打开日历" },
  time: { icon: Clock3, placeholder: "时:分", open: "打开时间列表" },
  datetime: { icon: CalendarClock, placeholder: "年-月-日 时:分", open: "打开日历" },
} as const;

/** 写了一半的字：of 是写之前的值，外面换了值就不要了 */
type Typed = { of: string; texts: string[] | null; wrong: string | null };

/**
 * 日期框 DateField：可以直接写，也可以在日历里点。2026-12-26、2026/12/26、20261226 都认，
 * 写错或者超出范围时，离开以后写出原因，不会改成别的日子。按 ↓ 进到日历里，回车或 Esc 收起。
 * 切到别的应用时日历留着，方便去抄日期
 */
export function DateField(props: DateFieldProps) {
  const {
    label,
    hideLabel,
    description,
    error,
    required,
    className,
    classNames,
    size = "md",
    disabled = false,
    onInvalid,
    name,
    ref,
    isDateDisabled,
    minuteStep,
    customLabel,
    hourLabel,
    minuteLabel,
    ...rest
  } = props;
  const kind = rest.type ?? "date";
  const ranged = kind === "range";
  const type = ranged ? "date" : kind;
  // 限制写成别的样子时换成统一的，才比得出先后。认不出来就当没有
  const limit = (text: string | undefined) =>
    (text && readPart(type, text, parseDateText)) || undefined;
  const min = limit(rest.min);
  const max = limit(rest.max);
  const { icon: Icon, open: openLabel } = KINDS[kind];
  const placeholder = rest.placeholder || KINDS[kind].placeholder;

  const first = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => first.current as HTMLInputElement, []);
  const [value, setValue] = useFieldValue<string | DateRange | null>(
    rest.value,
    rest.defaultValue ?? null,
    first,
  );
  const given =
    typeof value === "string" ? [value] : ranged ? [value?.from ?? "", value?.to ?? ""] : [""];

  const box = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  /** 最后停在哪个输入框，日历收起后回到它 */
  const at = useRef<HTMLInputElement>(null);
  /** 焦点已经去了别处，日历收起时不要拿回来。按画布时焦点哪儿也不在，看不出来，所以记着 */
  const left = useRef(false);
  /** 打开后，焦点要不要进到日历里 */
  const enter = useRef(false);
  const popupId = useId();
  const messageId = useId();
  const mac = usePlatform() === "mac";
  const [open, setOpen] = useState(false);
  // 开着时被禁用，就收起来，恢复以后也不会自己弹出来
  if (open && disabled) setOpen(false);

  const key = JSON.stringify(given);
  const [typed, setTyped] = useState<Typed>({ of: key, texts: null, wrong: null });
  // 外面换了一个值，就不要写到一半的了。变成空的不算，写错时值就是空的
  if (typed.of !== key)
    setTyped(given.some(Boolean) ? { of: key, texts: null, wrong: null } : { ...typed, of: key });
  const { texts } = typed;
  const wrong = disabled ? null : typed.wrong;
  const shown = texts ?? given;
  useFormReset(first, () => setTyped((now) => ({ ...now, texts: null, wrong: null })));

  /** 告诉过外面的原因。改对了、外面换了值，都要再说一声 */
  const told = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (told.current === wrong) return;
    told.current = wrong;
    onInvalid?.(wrong);
  });
  // 写错时值是 null，和没填一样。告诉浏览器，提交表单才拦得住
  useLayoutEffect(() => first.current?.setCustomValidity(wrong ?? ""), [wrong]);

  const change = (next: string[] | null) => {
    const [from, to] = next ?? [];
    if (rest.type === "range") {
      const range = from && to ? { from, to } : null;
      setValue(range);
      rest.onValueChange?.(range);
    } else {
      setValue(from ?? null);
      rest.onValueChange?.(from ?? null);
    }
  };
  const accept = (next: string[] | null) => {
    setTyped({ of: key, texts: null, wrong: null });
    if (JSON.stringify(next ?? given.map(() => "")) !== key) change(next);
  };
  const write = (index: number, text: string) => {
    const next = shown.map((old, position) => (position === index ? text : old));
    setTyped({ of: key, texts: next, wrong: null });
  };

  /** 认出写的是什么。写错了给出原因 */
  const read = (written: readonly string[]): { values: string[] | null } | { message: string } => {
    if (written.every((text) => !text.trim())) return { values: null };
    if (written.some((text) => !text.trim())) return { message: "开始和结束都要写" };
    const values: string[] = [];
    for (const text of written) {
      const own = parseDateText(type, text);
      if (own === null) return { message: whyNotDate(type, text, parseDateText) };
      if (min !== undefined && !within(own, { min })) return { message: `不能早于 ${min}` };
      if (max !== undefined && !within(own, { max })) return { message: `不能晚于 ${max}` };
      const day = own.slice(0, 10);
      if (type !== "time" && isDateDisabled?.(day)) return { message: `${day} 不能选` };
      values.push(own);
    }
    const [from = "", to = from] = values;
    return from > to ? { message: "结束要晚于开始" } : { values };
  };
  /** 写完了：对的就生效，错的写出原因，字留着给人改 */
  const commit = () => {
    if (texts === null) return;
    const result = read(texts);
    if ("values" in result) return accept(result.values);
    setTyped({ of: key, texts, wrong: result.message });
    if (given.some(Boolean)) change(null);
  };
  // 能选的范围变了，写错的可能就对了，再认一遍。例如“结束”早了，后来把“开始”改早
  useEffect(() => {
    if (wrong === null || texts === null) return;
    const result = read(texts);
    if ("values" in result || result.message !== wrong) commit();
  });
  useLeaveOnPress(box);

  const inside = (target: EventTarget | null) =>
    target instanceof Node &&
    (Boolean(box.current?.contains(target)) || Boolean(popup.current?.contains(target)));
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    // 切到别的应用再回来，焦点还在这里，不算离开
    if (event.target === document.activeElement || !document.hasFocus()) return;
    if (!inside(event.relatedTarget)) {
      left.current = true;
      commit();
      setOpen(false);
      return;
    }
    // 从开始挪到结束：认得出就换成统一的写法
    if (texts && event.currentTarget === box.current) {
      const neat = texts.map((text) => parseDateText(type, text) ?? text);
      if (neat.some((text, index) => text !== texts[index])) setTyped({ ...typed, texts: neat });
    }
  };
  /** 日历里先停在哪：选中的，没有就是上次停过的、今天、现在 */
  const entry = () => {
    const panel = popup.current;
    const arrow = (step: -1 | 1) =>
      panel?.querySelector<HTMLElement>(`[data-go="${step}"]:not([data-disabled])`);
    return (
      panel?.querySelector<HTMLElement>(
        "[role=gridcell][aria-selected=true]:not([data-outside]) button:enabled",
      ) ??
      // 焦点不在里面时，浮层把里面的 tabindex 收了起来
      panel?.querySelector<HTMLElement>(
        "[role=gridcell] button:is([tabindex='0'], [data-tabindex='0'])",
      ) ??
      // 这个月一天都不能选，先停在箭头上，好翻到别的月份
      arrow(1) ??
      arrow(-1) ??
      panel?.querySelector<HTMLElement>("[role=option][data-start]")
    );
  };
  /** 按了 ⌘S、Ctrl+S 这样的快捷键：先把写好的交出去，它存下的才是新的。编辑文字的几个不算 */
  const commitFirst = ({ metaKey, ctrlKey, key }: KeyboardEvent) => {
    if ((mac ? metaKey : ctrlKey) && /^[^\sacvxyz]$/i.test(key)) commit();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (isComposing(event)) return;
    commitFirst(event);
    const plain = !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey;
    if (event.key === "Escape" && open) {
      // 自己接住，只收日历。不然外面的对话框会一起关掉
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    } else if (event.key === "ArrowDown" && plain) {
      event.preventDefault();
      if (open) return entry()?.focus();
      enter.current = true;
      setOpen(true);
    } else if (event.key === "Enter" && (open || texts !== null)) {
      // 这次回车只确认写的日期，不提交外面的表单
      event.preventDefault();
      commit();
      setOpen(false);
    } else if (event.key === "Tab" && open) {
      // 往外走时先收起，不然会被图标旁边看不见的守卫拦下来。进日历用 ↓
      const inputs = [...(box.current?.querySelectorAll("[role=combobox]") ?? [])];
      const edge = event.shiftKey ? inputs[0] : inputs.at(-1);
      if (event.currentTarget === edge) flushSync(() => setOpen(false));
    }
  };
  /** 带时间的点了不收起，在日子、时间上按回车才收起。左右箭头这些按钮照常 */
  const onPanelKeyDown = (event: KeyboardEvent) => {
    commitFirst(event);
    if (event.key !== "Enter" || isComposing(event)) return;
    if (type === "date") return;
    const target = event.target as Element;
    if (!target.closest("[role=gridcell], [role=option]")) return;
    // 停着还没选的先选上：按下回车以后，按钮和选项会自己触发点击，等它做完再收
    setTimeout(() => setOpen(false));
  };
  const openPanel = (event: MouseEvent) => {
    if (disabled || open || (event.target as Element).closest("button")) return;
    enter.current = false;
    setOpen(true);
  };

  const input = (index: number) =>
    ({
      disabled,
      required,
      value: shown[index] ?? "",
      autoComplete: "off",
      spellCheck: false,
      role: "combobox",
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      "aria-controls": open ? popupId : undefined,
      onChange: (event: { currentTarget: HTMLInputElement }) =>
        write(index, event.currentTarget.value),
      onFocus: (event: FocusEvent<HTMLInputElement>) => {
        at.current = event.currentTarget;
        left.current = false;
      },
      onKeyDown,
      className: cx(
        fieldInput,
        // 开始那一个不占满，“–”紧跟在它后面
        ranged && index === 0 && (shown[0] ? "max-w-17.5" : "max-w-7"),
        shown[index] && "font-ui-number",
      ),
    }) as const;

  // 正在写的认得出时，日历跟着翻到那一天。日期和时间只写好一半的、一段只写好一头的，
  // 也先给日历，在里面点另一半时写好的才留得住
  const live = texts?.map((text) => readPart(type, text, parseDateText) ?? "") ?? given;
  const both = live.every(Boolean);
  const begun = ranged && !both ? live.find(Boolean) : undefined;
  const limits = {
    min,
    max,
    isDateDisabled,
    minuteStep,
    customLabel,
    hourLabel,
    minuteLabel,
  };
  return (
    <FieldFrame
      label={label}
      hideLabel={hideLabel}
      description={description}
      error={wrong ?? error}
      required={required}
      disabled={disabled}
      messageId={messageId}
      className={className}
      classNames={classNames}
    >
      <Popover.Root
        open={open}
        onOpenChange={(next, details) => {
          if (staysOpen(box, next, details)) return;
          // 读屏、键盘点的图标，焦点进到日历里；鼠标点的，留在输入框里接着写
          if (next) enter.current = "detail" in details.event && details.event.detail === 0;
          if (next) left.current = false;
          setOpen(next);
        }}
      >
        <div
          ref={box}
          role={ranged ? "group" : undefined}
          aria-label={ranged && typeof label === "string" ? label : undefined}
          onMouseDown={focusFieldInput}
          onClick={openPanel}
          onBlur={onBlur}
          className={mergeClasses(
            fieldBox({ size, error: Boolean(wrong ?? error), disabled, active: open }),
            "gap-2 pr-2",
            classNames?.box,
          )}
        >
          <span className="flex min-w-0 flex-1 items-center gap-1 self-stretch">
            <Input
              {...input(0)}
              name={name}
              ref={first}
              placeholder={placeholder}
              render={({ name: field, ...own }: ComponentProps<"input">) => (
                <>
                  <input {...own} />
                  {field &&
                    !disabled &&
                    given.map(
                      (item, index) =>
                        item && <input key={index} type="hidden" name={field} value={item} />,
                    )}
                </>
              )}
            />
            {ranged && (
              <>
                <span aria-hidden className={cx(fieldIcon(disabled), "select-none")}>
                  –
                </span>
                <input
                  {...input(1)}
                  placeholder={(rest.type === "range" && rest.endPlaceholder) || "结束"}
                  aria-label="结束"
                  aria-invalid={Boolean(wrong ?? error) || undefined}
                  aria-describedby={(wrong ?? error ?? description) ? messageId : undefined}
                />
              </>
            )}
          </span>
          <Popover.Trigger
            disabled={disabled}
            tabIndex={-1}
            aria-label={openLabel}
            // 点图标时焦点留在输入框里，好接着写
            onMouseDown={(event) => {
              event.preventDefault();
              (at.current ?? first.current)?.focus();
            }}
            className={cx(
              "relative cursor-default outline-none after:absolute after:-inset-2",
              fieldIcon(disabled),
            )}
          >
            <Icon size={16} />
          </Popover.Trigger>
        </div>
        <Popover.Portal container={usePopupContainer()}>
          <Popover.Positioner
            anchor={box}
            align="start"
            sideOffset={4}
            collisionPadding={8}
            className={floatingLayer}
          >
            <Popover.Popup
              {...floatingMark}
              ref={popup}
              id={popupId}
              aria-label={type === "time" ? "选择时间" : "选择日期"}
              initialFocus={() => (enter.current && entry()) || false}
              finalFocus={() => {
                if (left.current) return false;
                const now = document.activeElement;
                const lost = !now || now === document.body || popup.current?.contains(now);
                return lost ? (at.current ?? first.current) : false;
              }}
              onBlur={onBlur}
              onKeyDown={onPanelKeyDown}
              render={(own, { side }) => <Panel {...own} side={side} />}
              className={mergeClasses(
                floatingBox,
                "relative max-h-(--available-height) max-w-(--available-width) overflow-auto p-3 data-ending-style:pointer-events-none",
                classNames?.panel,
              )}
            >
              {rest.type === "range" ? (
                <Calendar
                  {...limits}
                  mode="range"
                  presets={rest.presets}
                  begun={begun}
                  value={both ? liveRange(live) : begun ? null : asRange(value)}
                  onValueChange={({ from, to }) => {
                    accept([from, to]);
                    setOpen(false);
                  }}
                />
              ) : (
                <Calendar
                  {...limits}
                  mode={type === "date" ? "single" : type}
                  value={live[0] || given[0] || null}
                  onValueChange={(next: string) => {
                    accept([next]);
                    // 只选一天的点了就收起；带时间的还要接着调
                    if (type === "date") setOpen(false);
                  }}
                />
              )}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </FieldFrame>
  );
}

/** 日历的面板。在输入框上方出现过，就一直留够最高的那个月，翻月时箭头不会从鼠标下面跑掉 */
function Panel({ side, style, ...rest }: ComponentProps<"div"> & { side: string }) {
  const [above, setAbove] = useState(false);
  if (side === "top" && !above) setAbove(true);
  return <div {...rest} style={above ? { ...style, ...TALLEST } : style} />;
}

const asRange = (value: string | DateRange | null): DateRange | null =>
  typeof value === "string" ? null : value;

/** 写反了时，日历里先不画 */
const liveRange = ([from = "", to = ""]: readonly string[]): DateRange | null =>
  from <= to ? { from, to } : null;

/** 所在的表单重置后，写到一半的字和原因也清掉 */
function useFormReset(control: RefObject<HTMLInputElement | null>, clear: () => void) {
  const latest = useRef(clear);
  useEffect(() => {
    latest.current = clear;
  });
  useEffect(() => {
    const reset = (event: Event) => {
      if (event.defaultPrevented || control.current?.form !== event.target) return;
      setTimeout(() => latest.current());
    };
    document.addEventListener("reset", reset);
    return () => document.removeEventListener("reset", reset);
  }, [control]);
}

/** 点框里的字，或者焦点回到框里，不算离开，不拦的话日历会关掉。拦下了返回 true */
function staysOpen(
  box: RefObject<HTMLElement | null>,
  open: boolean,
  { reason, event, cancel }: { reason: string; event: Event; cancel: () => void },
): boolean {
  if (open) return false;
  // 用 Tab 离开时，是按钮旁边看不见的守卫来关的，要让它关
  if (event.target instanceof Element && event.target.hasAttribute("data-base-ui-focus-guard"))
    return false;
  const to =
    reason === "outside-press"
      ? event.target
      : reason === "focus-out"
        ? (event as globalThis.FocusEvent).relatedTarget
        : null;
  if (!(to instanceof Node) || !box.current?.contains(to)) return false;
  cancel();
  return true;
}
