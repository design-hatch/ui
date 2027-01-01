"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { Popover } from "@base-ui/react/popover";
import { type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { ColorPanel, type ColorPanelProps } from "./color-panel.tsx";
import { isWholeCode, swatchEdge, WRONG_CODE } from "../parts/color-code.ts";
import { cx, focusOuter, mergeClasses, thinScroll } from "../common/lib.ts";
import { clampPercent, parseColor } from "@ui/base-web/color";
import { type FieldPanelClassNames, FieldFrame, type FieldTexts } from "../parts/field-frame.tsx";
import { fieldBox, fieldIcon, fieldInput, focusFieldInput } from "../parts/field-box.ts";
import { floatingBox, floatingLayer, floatingMark } from "../parts/floating.ts";
import { useCloseOnLock } from "../parts/use-close-on-lock.ts";
import { useDraft } from "../parts/use-draft.ts";
import { useFieldValue } from "@ui/base-web/field-value";
import { usePopupContainer } from "../common/platform.tsx";

export type ColorFieldProps = FieldTexts &
  Omit<ColorPanelProps, "value" | "onValueChange" | "aria-label"> & {
    /**
     * 写成 #RRGGBB。没有颜色，或者选中的几个对象颜色、不透明度不一样时传 null。
     * 换了选中的对象、从外面清空时，给颜色框换一个 key：值前后一样的话它分不出换过，写错标红的字会留着
     */
    value?: string | null;
    defaultValue?: string | null;
    onValueChange?: (value: string) => void;
    /** 没有颜色时写什么。选中的几个不一样时写“多个值” */
    placeholder?: string;
    disabled?: boolean;
    /** 表单里带上的是 #RRGGBB，没有颜色时是空的 */
    name?: string;
    /** 写色值的那个输入框 */
    ref?: Ref<HTMLInputElement>;
    classNames?: FieldPanelClassNames;
  };

/**
 * 颜色框 ColorField：点色块打开色板，色值也能直接写、直接粘贴。写错时标红，色块留着上一次的颜色。
 * 切到别的应用时色板留着，方便去取颜色
 */
export function ColorField({
  label,
  hideLabel,
  labelTrailing,
  description,
  error,
  required,
  className,
  classNames,
  value,
  defaultValue = null,
  onValueChange,
  onValueCommitted,
  opacity,
  placeholder = "未设置",
  disabled = false,
  name,
  ref,
  ...panel
}: ColorFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  // 开着时被禁用就收起，之后恢复了也不自己弹出来
  if (open && disabled) setOpen(false);
  useCloseOnLock(open, input, () => setOpen(false));
  const [chosen, setChosen] = useFieldValue<string | null>(value, defaultValue, input);
  const hex = chosen === null ? null : parseColor(chosen);
  const change = (next: string) => {
    setChosen(next);
    onValueChange?.(next);
  };
  const code = useDraft({
    box,
    value: hex,
    text: hex ?? "",
    read: parseColor,
    complete: isWholeCode,
    keepWrong: true,
    onChange: change,
    onCommit: onValueCommitted,
  });
  // 写错的字不会改变颜色，重置时要另外清掉
  const { drop } = code;
  const latestDrop = useRef(drop);
  useEffect(() => {
    latestDrop.current = drop;
  });
  useEffect(() => {
    const reset = (event: Event) => {
      if (!event.defaultPrevented && input.current?.form === event.target) latestDrop.current();
    };
    document.addEventListener("reset", reset);
    return () => document.removeEventListener("reset", reset);
  }, []);
  const wrong = error || (code.wrong && WRONG_CODE);
  const title = typeof label === "string" ? label : "颜色";
  return (
    <FieldFrame
      label={label}
      hideLabel={hideLabel}
      labelTrailing={labelTrailing}
      description={description}
      error={wrong}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
    >
      <Popover.Root open={open} onOpenChange={(next) => setOpen(next)}>
        <div
          ref={box}
          onMouseDown={focusFieldInput}
          className={mergeClasses(
            fieldBox({ error: Boolean(wrong), disabled, active: open }),
            "min-h-ui-control-sm gap-2 rounded-ui-md pr-2 pl-1.5",
            classNames?.box,
          )}
        >
          <Popover.Trigger
            disabled={disabled}
            aria-label={`${title}，打开色板`}
            style={{ backgroundColor: hex ?? undefined }}
            className={cx(
              "relative size-5 shrink-0 cursor-default before:absolute before:-inset-1.5",
              hex === null ? "rounded-ui-sm inset-ring inset-ring-ui-border-strong" : swatchEdge,
              focusOuter,
              disabled ? "opacity-40" : "in-[fieldset:disabled]:opacity-40",
            )}
          />
          <BaseField.Control
            {...code.input}
            ref={input}
            required={required}
            disabled={disabled}
            placeholder={placeholder}
            autoComplete="off"
            spellCheck={false}
            className={cx("placeholder:font-ui-sans font-ui-number", fieldInput)}
          />
          {hex !== null && opacity !== undefined && (
            <span className={cx("font-ui-number text-ui-xs", fieldIcon(disabled))}>
              {clampPercent(Math.round(opacity))}%
            </span>
          )}
        </div>
        {name && <input type="hidden" name={name} value={hex ?? ""} disabled={disabled} />}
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
              aria-label={title}
              className={mergeClasses(
                floatingBox,
                "relative max-h-(--available-height) max-w-(--available-width) overflow-y-auto overscroll-contain data-ending-style:pointer-events-none",
                thinScroll,
                classNames?.panel,
              )}
            >
              <ColorPanel
                {...panel}
                value={hex}
                onValueChange={change}
                onValueCommitted={onValueCommitted}
                opacity={opacity}
                aria-label={title}
              />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </FieldFrame>
  );
}
