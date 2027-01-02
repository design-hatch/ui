"use client";

import { Input } from "@base-ui/react/input";
import { Popover } from "@base-ui/react/popover";
import { Calendar, Clock3 } from "lucide-react";
import {
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { ClearButton } from "../parts/clear-button.tsx";
import {
  type DateRange,
  type DateType,
  parseDateText,
  type RangePreset,
  within,
} from "../common/date.ts";
import { DatePanel, type DatePanelBase } from "./date-panel.tsx";
import { fieldAside, fieldBox, fieldInput, type FieldSize } from "../parts/field-box.ts";
import { floatingBox, floatingLayer } from "../parts/floating.ts";
import { useDisabled } from "../parts/disabled.ts";
import { useFieldError } from "../parts/field-context.ts";
import { cx, isComposing, mergeClasses } from "../common/lib.ts";
import { keepOpen } from "../parts/picker-box.tsx";

export type { DateRange, RangePreset } from "../common/date.ts";

export type DateFieldProps = DatePanelBase & {
  /** 手机上的表单用 lg（40） */
  size?: Exclude<FieldSize, "sm">;
  /** 有内容时，悬停会出现清除图标。不传也能把字删掉来清空 */
  clearable?: boolean;
  /**
   * 写错时给出原因，例如“结束日期不能早于开始日期”，接着改时给 null。
   * 放在表单项里时把它写进 error。写错的时候值是 null，写的字留在框里；
   * 重置表单要连这些字一起清掉时，给 DateField 换一个 key
   */
  onInvalid?: (message: string | null) => void;
  /** 放在表单项里不用传，跟着表单项的错误走。写错时总是红的 */
  error?: boolean;
  disabled?: boolean;
  /** 没有放在表单项里时要写 */
  "aria-label"?: string;
  /** 一段日期用同一个名称提交开始、结束两份 */
  name?: string;
  /** 只用来排布。刚好放得下：date、time 用 w-44，datetime 用 w-52，range 用 w-63 */
  className?: string;
  /** panel 是点开的面板 */
  classNames?: { panel?: string };
} & (
    | {
        type?: DateType;
        /** date 写 2026-12-26，datetime 写 2026-12-26 14:30，month 写 2026-12，time 写 14:30 */
        value: string | null;
        /** 清空或者写错时是 null */
        onValueChange: (value: string | null) => void;
        placeholder?: string;
      }
    | {
        /** 一段日期，开始、结束各写各的 */
        type: "range";
        value: DateRange | null;
        /** 清空、写错或者只写了一头时是 null */
        onValueChange: (value: DateRange | null) => void;
        placeholders?: readonly [from: string, to: string];
        /** 快捷项，不传就是今天、近 7 天这些，传空的就没有 */
        presets?: readonly RangePreset[];
      }
  );

const TEXTS: Record<DateType, { placeholder: string; example: string }> = {
  date: { placeholder: "选择日期", example: "请写成 2026-12-26 这样的日期" },
  datetime: { placeholder: "选择日期和时间", example: "请写成 2026-12-26 14:30 这样的日期和时间" },
  month: { placeholder: "选择月份", example: "请写成 2026-12 这样的月份" },
  time: { placeholder: "选择时间", example: "请写成 14:30 这样的时间" },
};

/**
 * 日期框 DateField：可以直接输入，也可以点开面板选。2026-12-26、2026/12/26、20261226 都认，
 * 写错或者超出范围时，离开以后变红，不会改成别的日子。按 ↓ 进到面板里，按 Esc 收起
 */
export function DateField(props: DateFieldProps) {
  const {
    size = "md",
    clearable = false,
    onInvalid,
    error,
    disabled: own,
    name,
    className,
    classNames,
    "aria-label": label,
    ...rest
  } = props;
  const { min, max, isDateDisabled, minuteStep, todayLabel, cancelLabel, confirmLabel } = rest;
  const ranged = rest.type === "range";
  const type = ranged ? "date" : (rest.type ?? "date");
  const given = ranged
    ? [rest.value?.from ?? "", rest.value?.to ?? ""]
    : [(rest.value as string | null) ?? ""];
  const Icon = type === "time" ? Clock3 : Calendar;

  const disabled = useDisabled(own);
  const outer = useFieldError(error);
  const box = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  /** 最后停在哪个输入框，面板收起后回到它 */
  const at = useRef<HTMLInputElement>(null);
  /** 打开后，焦点要不要进到面板里 */
  const enter = useRef(false);
  const popupId = useId();
  const [open, setOpen] = useState(false);
  // 开着时被禁用，就收起来，恢复以后也不会自己弹出来
  if (open && disabled) setOpen(false);
  /** 用手指点时不弹出键盘，免得挡住面板 */
  const [touch, setTouch] = useState(false);

  // 正在写、还没确认的字。没有在写时是 null，显示现在的值
  const key = JSON.stringify(given);
  const [typed, setTyped] = useState<{ of: string; texts: string[] | null; wrong: string | null }>({
    of: key,
    texts: null,
    wrong: null,
  });
  // 外面换了一个值，就不要写到一半的了。变成空的不算，写错时值就是空的
  if (typed.of !== key) {
    setTyped(given.some(Boolean) ? { of: key, texts: null, wrong: null } : { ...typed, of: key });
  }
  const { texts, wrong } = typed;
  const shown = texts ?? given;
  const invalid = outer || wrong !== null;
  /** 告诉过外面的原因。改对了、外面换了值，都要再说一声 */
  const told = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (told.current === wrong) return;
    told.current = wrong;
    onInvalid?.(wrong);
  });

  const change = (next: string[] | null) => {
    if (rest.type !== "range") return rest.onValueChange(next?.[0] ?? null);
    const [from, to] = next ?? [];
    rest.onValueChange(from && to ? { from, to } : null);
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
    if (written.some((text) => !text.trim())) return { message: "请把开始和结束日期都写上" };
    const values: string[] = [];
    for (const text of written) {
      const value = parseDateText(type, text);
      if (value === null) return { message: TEXTS[type].example };
      if (min !== undefined && !within(value, { min })) return { message: `不能早于 ${min}` };
      if (max !== undefined && !within(value, { max })) return { message: `不能晚于 ${max}` };
      const day = type === "datetime" ? value.slice(0, 10) : value;
      if (type !== "time" && isDateDisabled?.(day))
        return { message: `${day} 不能选，请换一${type === "month" ? "个月" : "天"}` };
      values.push(value);
    }
    const [from = "", to = from] = values;
    return from > to ? { message: "结束日期不能早于开始日期" } : { values };
  };
  /** 写完了：对的就生效，错的标红，字留着给人改 */
  const commit = () => {
    if (texts === null) return;
    const result = read(texts);
    if ("values" in result) return accept(result.values);
    setTyped({ of: key, texts, wrong: result.message });
    if (given.some(Boolean)) change(null);
  };

  const inside = (target: EventTarget | null) =>
    target instanceof Node &&
    (Boolean(box.current?.contains(target)) || Boolean(popup.current?.contains(target)));
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    // 切到别的窗口再回来，焦点还在这里
    if (event.target === document.activeElement) return;
    if (!inside(event.relatedTarget)) {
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
  const enterPanel = () =>
    popup.current?.querySelector<HTMLElement>(
      // 焦点不在面板里时，浮层把里面的 tabindex 收了起来
      ":is([role=gridcell] button, [role=option]):is([tabindex='0'], [data-tabindex='0'])",
    );
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (isComposing(event)) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (open) return enterPanel()?.focus();
      enter.current = true;
      setOpen(true);
    } else if (event.key === "Enter" && (open || texts !== null)) {
      // 这次回车只确认写的日期，不提交外面的表单
      event.preventDefault();
      commit();
      setOpen(false);
    } else if (event.key === "Tab" && event.shiftKey && open) {
      // 先收起再离开，不然会被图标旁边看不见的守卫送进面板里
      if (event.currentTarget === box.current?.querySelector("input"))
        flushSync(() => setOpen(false));
    }
  };
  const openPanel = (event: MouseEvent) => {
    if (disabled || open || (event.target as Element).closest("button")) return;
    enter.current = false;
    setOpen(true);
  };

  const input = (index: number) =>
    ({
      disabled,
      value: shown[index],
      autoComplete: "off",
      inputMode: touch ? "none" : undefined,
      role: "combobox",
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      "aria-controls": open ? popupId : undefined,
      "aria-invalid": invalid || undefined,
      onChange: (event: { currentTarget: HTMLInputElement }) =>
        write(index, event.currentTarget.value),
      onFocus: (event: FocusEvent<HTMLInputElement>) => {
        at.current = event.currentTarget;
      },
      onKeyDown,
      className: cx(
        // 开始日期不占满，“至”紧跟在它后面
        ranged && index === 0 ? cx(fieldInput, "max-w-20") : fieldInput,
        shown[index] && "font-ui-number",
      ),
    }) as const;

  // 正在写的认得出时，面板跟着翻到那一天
  const live = texts?.map((text) => parseDateText(type, text) ?? "");
  const panel = {
    min,
    max,
    isDateDisabled,
    minuteStep,
    todayLabel,
    cancelLabel,
    confirmLabel,
    onCancel: () => setOpen(false),
  };
  const pick = (next: string[]) => {
    accept(next);
    setOpen(false);
  };
  return (
    <Popover.Root
      open={open}
      onOpenChange={(next, details) => {
        if (keepOpen(box, next, details)) return;
        // 读屏、键盘点的图标，焦点进到面板里；鼠标点的，留在输入框里接着写
        if (next) enter.current = "detail" in details.event && details.event.detail === 0;
        setOpen(next);
      }}
    >
      <div
        ref={box}
        role={ranged ? "group" : undefined}
        aria-label={ranged ? label : undefined}
        title={wrong ?? undefined}
        onPointerDown={(event) => setTouch(event.pointerType === "touch")}
        onMouseDown={(event) => {
          const target = event.target as Element;
          if (target.closest("input")) return;
          // 点到图标和留白，也算点输入框
          event.preventDefault();
          if (!box.current?.contains(document.activeElement))
            box.current?.querySelector("input")?.focus();
        }}
        onClick={openPanel}
        onBlur={onBlur}
        className={mergeClasses(
          "group/field relative cursor-text",
          fieldBox({ size, error: invalid, disabled }),
          open &&
            "inset-ring-2 inset-ring-ui-border-focus! forced-colors:outline-2 forced-colors:-outline-offset-2",
          className,
        )}
      >
        <Popover.Trigger
          disabled={disabled}
          tabIndex={-1}
          aria-label={type === "time" ? "打开时间面板" : "打开日历"}
          className={cx("relative after:absolute after:-inset-1.5", fieldAside(disabled))}
        >
          <Icon size={16} />
        </Popover.Trigger>
        <Input
          {...input(0)}
          name={name}
          placeholder={
            rest.type === "range"
              ? (rest.placeholders?.[0] ?? "开始日期")
              : (rest.placeholder ?? TEXTS[type].placeholder)
          }
          aria-label={ranged && label ? `${label}，开始日期` : label}
          render={({ name: field, ...own }: ComponentProps<"input">) => (
            <>
              <input {...own} />
              {field &&
                !disabled &&
                given.map(
                  (value, index) =>
                    value && <input key={index} type="hidden" name={field} value={value} />,
                )}
            </>
          )}
        />
        {rest.type === "range" && (
          <>
            <span className={disabled ? "text-ui-text-disabled" : "text-ui-text-tertiary"}>至</span>
            <input
              {...input(1)}
              placeholder={rest.placeholders?.[1] ?? "结束日期"}
              aria-label="结束日期"
            />
          </>
        )}
        {clearable && !disabled && shown.some(Boolean) && (
          <ClearButton
            onClear={() => {
              accept(null);
              box.current?.querySelector("input")?.focus();
            }}
            className="not-group-hover/field:not-group-focus-within/field:invisible"
          />
        )}
        <span role="status" className="sr-only">
          {wrong}
        </span>
      </div>
      <Popover.Portal>
        <Popover.Positioner
          anchor={box}
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className={floatingLayer}
        >
          <Popover.Popup
            ref={popup}
            id={popupId}
            aria-label={type === "time" ? "选择时间" : "选择日期"}
            initialFocus={() => (enter.current && enterPanel()) || false}
            finalFocus={() => {
              const now = document.activeElement;
              const lost = !now || now === document.body || popup.current?.contains(now);
              return lost ? (at.current ?? box.current?.querySelector("input")) : false;
            }}
            onBlur={onBlur}
            className={mergeClasses(
              floatingBox,
              "relative max-h-(--available-height) max-w-(--available-width) overflow-auto",
              classNames?.panel,
            )}
          >
            {rest.type === "range" ? (
              <DatePanel
                {...panel}
                type="range"
                presets={rest.presets}
                value={live?.every(Boolean) ? liveRange(live) : rest.value}
                onValueChange={({ from, to }) => pick([from, to])}
              />
            ) : (
              <DatePanel
                {...panel}
                type={type}
                value={live?.[0] || rest.value}
                onValueChange={(next) => pick([next])}
              />
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** 写反了时，面板里先不画 */
const liveRange = ([from = "", to = ""]: readonly string[]): DateRange | null =>
  from <= to ? { from, to } : null;
