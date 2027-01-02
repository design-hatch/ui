"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { ClearButton } from "./clear-button.tsx";
import { fieldAside, fieldBox, type FieldSize } from "./field-box.ts";
import { cx, mergeClasses } from "../common/lib.ts";
import { InBox } from "./in-box.ts";
import { Tag } from "../display/tag.tsx";
import { Tooltip } from "../feedback/tooltip.tsx";

export type PickedTag = {
  value: string;
  label: string;
  /** 不能去掉，例如选上以后被禁用的 */
  fixed?: boolean;
};

export type PickerBoxProps = {
  /** 指向外框。点框里的叉时，用 keepOpen 不让面板关掉 */
  ref: RefObject<HTMLDivElement | null>;
  /** 选了什么：一个的写文字，多个的写标签 */
  picked: string | readonly PickedTag[] | null;
  placeholder: string;
  size?: Exclude<FieldSize, "sm"> | undefined;
  /** 写在值前面，说明选的是什么，例如工具栏里的“状态” */
  label?: string | undefined;
  open: boolean;
  disabled: boolean;
  invalid: boolean;
  /** 去掉一个标签 */
  onRemove?: (value: string) => void;
  /** 传了就能清除 */
  onClear?: (() => void) | undefined;
  /** 点开面板的按钮，要是真的 button，把这几个属性都接上 */
  trigger: (props: {
    className: string;
    onKeyDown: (event: KeyboardEvent) => void;
    children: ReactNode;
  }) => ReactElement;
  className?: string | undefined;
  /** 改看得见的框。className 改的是外面一层，管排布 */
  boxClassName?: string | undefined;
};

/**
 * 多选、级联选择、树选择共用的外框。按钮铺满整个框，标签浮在按钮上面，这样叉不用套在按钮里。
 * 焦点在按钮上时，按退格去掉最后一个标签
 */
export function PickerBox({
  ref,
  picked,
  placeholder,
  size = "md",
  label,
  open,
  disabled,
  invalid,
  onRemove,
  onClear,
  trigger,
  className,
  boxClassName,
}: PickerBoxProps) {
  const written = typeof picked === "string" ? picked : "";
  const tags = typeof picked === "string" || !picked ? [] : picked;
  const { shown, room, measure } = useShown(tags);
  const text = tags.length ? tags.map(({ label }) => label).join("、") : written || placeholder;
  const canClear = onClear !== undefined && !disabled;
  return (
    <Tooltip label={text} wrap disabled={open || shown >= tags.length}>
      <div
        ref={ref}
        className={mergeClasses(
          // 标签不在按钮里，读不到按钮那一层的，在这里说一遍是白底
          "group/select relative ground-ui-surface min-w-0",
          size === "lg" ? "h-ui-control-md" : "h-ui-control-sm",
          className,
        )}
      >
        {trigger({
          className: mergeClasses(
            "group/trigger absolute inset-0 w-full text-left",
            fieldBox({ size, error: invalid, disabled, trigger: true }),
            boxClassName,
          ),
          onKeyDown: (event) => {
            if (event.key !== "Backspace" || event.repeat || disabled) return;
            const last = tags.findLast(({ fixed }) => !fixed);
            if (last) onRemove?.(last.value);
          },
          children: (
            <>
              {label && <span className={fieldAside(disabled)}>{label}</span>}
              <span
                className={cx(
                  "min-w-0 flex-1 truncate",
                  tags.length > 0 && "opacity-0",
                  !picked?.length && !disabled && "text-ui-text-tertiary",
                )}
              >
                {text}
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
            </>
          ),
        })}
        {tags.length > 0 && (
          <span
            ref={room}
            // 点在标签上算点框，只有叉自己接着
            className="pointer-events-none absolute inset-y-0 right-8 left-1 flex items-center gap-1 overflow-hidden [&_button]:pointer-events-auto"
          >
            {tags.slice(0, shown).map((tag) => (
              <span key={tag.value} className="flex min-w-0">
                <FieldTag tag={tag} disabled={disabled} onRemove={onRemove} />
              </span>
            ))}
            {shown < tags.length && <More count={tags.length - shown} disabled={disabled} />}
            <span ref={measure} aria-hidden className="invisible absolute flex w-max gap-1">
              {tags.slice(0, MOST).map((tag) => (
                <FieldTag key={tag.value} tag={tag} disabled={disabled} onRemove={onRemove} />
              ))}
              <More count={tags.length} disabled={disabled} />
            </span>
          </span>
        )}
        {canClear && (
          <ClearButton
            onClear={() => {
              onClear();
              ref.current?.querySelector("button")?.focus();
            }}
            className="absolute! top-1/2 right-3 -translate-y-1/2 pointer-fine:not-group-hover/select:invisible group-has-data-popup-open/select:invisible"
          />
        )}
      </div>
    </Tooltip>
  );
}

type FieldTagProps = {
  tag: PickedTag;
  disabled: boolean;
  onRemove: ((value: string) => void) | undefined;
};

function FieldTag({ tag: { value, label, fixed }, disabled, onRemove }: FieldTagProps) {
  return (
    <InBox value={true}>
      <Tag
        disabled={disabled}
        removeLabel={`移除${label}`}
        onRemove={fixed || !onRemove ? undefined : () => onRemove(value)}
      >
        {label}
      </Tag>
    </InBox>
  );
}

const More = ({ count, disabled }: { count: number; disabled: boolean }) => (
  <span className="flex shrink-0">
    <Tag disabled={disabled}>+{count}</Tag>
  </span>
);

/** 最多量这么多个，一个框里放不下更多 */
const MOST = 30;

/** 按实际宽度算露出几个标签，至少一个，放不下的字截断。画到屏幕上之前就算好，不会闪 */
function useShown(tags: readonly PickedTag[]) {
  const room = useRef<HTMLSpanElement>(null);
  const measure = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(tags.length);
  const count = useRef(tags.length);
  count.current = tags.length;

  const fit = () => {
    const row = measure.current;
    if (!room.current || !row) return;
    const width = room.current.clientWidth;
    // 用 offset 量：放在正在放大出现的对话框里也不会算错。它取了整数，所以多留 1
    const items = [...row.children] as HTMLElement[];
    const more = items.pop();
    if (!more) return;
    const ends = items.map((item) => item.offsetLeft + item.offsetWidth + 1);
    const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 0;
    const all = count.current <= items.length && (ends.at(-1) ?? 0) <= width;
    const rest = ends.filter((end) => end + gap + more.offsetWidth <= width).length;
    setShown(all ? count.current : Math.max(1, Math.min(rest, count.current - 1)));
  };

  const labels = tags.map(({ label, fixed }) => `${label}${fixed ? "" : "×"}`).join("\n");
  useLayoutEffect(fit, [labels]);
  const some = tags.length > 0;
  useLayoutEffect(() => {
    if (!some || !room.current || !measure.current) return;
    const watcher = new ResizeObserver(() => flushSync(fit));
    watcher.observe(room.current);
    // 字体加载好以后，标签的宽度会变
    watcher.observe(measure.current);
    return () => watcher.disconnect();
  }, [some]);
  return { shown, room, measure };
}

/** 点框里的叉、清除，或者焦点回到框里，不算离开，不拦的话面板会关掉。写在 onOpenChange 里，拦下了返回 true */
export function keepOpen(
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
        ? (event as FocusEvent).relatedTarget
        : null;
  if (!(to instanceof Node) || !box.current?.contains(to)) return false;
  cancel();
  return true;
}
