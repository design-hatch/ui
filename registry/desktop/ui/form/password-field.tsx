"use client";

import { PasswordFieldPreview as BasePasswordField } from "@base-ui/react/password-field";
import { Eye, EyeOff } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cx, focusOuter, layer, layerHover } from "@/components/ui/lib";
import { Field, type FieldTexts } from "@/components/ui/parts/field";
import {
  fieldBox,
  fieldIcon,
  fieldInput,
  type FieldSize,
  focusFieldInput,
  type Surface,
} from "@/components/ui/parts/field-box";
import { StatusIcon } from "@/components/ui/status-icon";
import { Tooltip } from "@/components/ui/tooltip";

export type PasswordFieldProps = Omit<
  ComponentProps<typeof BasePasswordField.Input>,
  keyof FieldTexts | "size" | "style" | "render"
> &
  FieldTexts & {
    disabled?: boolean;
    /** md 高 32；lg 高 40 */
    size?: FieldSize;
    /** 直接放在窗口底色上时用 page */
    on?: Surface;
  };

/**
 * 密码框 PasswordField：默认隐藏，点右边的眼睛切换，提交表单时自动变回隐藏。大写锁定开着时会提醒。
 * ref 是里面的 <input>。设新密码时传 autoComplete="new-password"，密码管理器才不会填进旧的
 */
export function PasswordField({
  label,
  labelHidden,
  labelEnd,
  description,
  error,
  required,
  className,
  size = "md",
  on,
  disabled,
  readOnly,
  ref,
  onKeyDown,
  onKeyUp,
  onMouseDown,
  onBlur,
  ...rest
}: PasswordFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);
  const [revealed, setRevealed] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  // 按键和点按时才读得到大写锁定开没开。只按了大写锁定键也会收到
  const watch = (event: KeyboardEvent | MouseEvent) =>
    setCapsLock(event.getModifierState("CapsLock"));

  // 换了类型以后浏览器会把光标挪走，放回原来的地方
  const caret = useRef<[number, number, "forward" | "backward" | "none"] | null>(null);
  useLayoutEffect(() => {
    if (caret.current) input.current?.setSelectionRange(...caret.current);
    caret.current = null;
  }, [revealed]);

  return (
    <div className={cx("flex min-w-0 flex-col", className)}>
      <Field
        label={label}
        labelHidden={labelHidden}
        labelEnd={labelEnd}
        // 提醒写在说明的位置上；有错误时两行都写，错误在上
        description={capsLock ? undefined : description}
        error={error}
        required={required}
        disabled={disabled}
      >
        <BasePasswordField.Root
          disabled={disabled}
          revealed={revealed}
          onRevealedChange={(next) => {
            const { selectionStart, selectionEnd, selectionDirection } = input.current ?? {};
            if (selectionStart != null && selectionEnd != null)
              caret.current = [selectionStart, selectionEnd, selectionDirection ?? "none"];
            setRevealed(next);
          }}
        >
          <div
            onMouseDown={focusFieldInput}
            className={cx(
              "gap-2",
              fieldBox({ size, on, error: Boolean(error), disabled, readOnly }),
              size === "md" ? "pr-1" : "pr-2",
            )}
          >
            <BasePasswordField.Input
              {...rest}
              ref={input}
              required={required}
              readOnly={readOnly}
              onKeyDown={(event) => {
                watch(event);
                onKeyDown?.(event);
              }}
              onKeyUp={(event) => {
                watch(event);
                onKeyUp?.(event);
              }}
              onMouseDown={(event) => {
                watch(event);
                onMouseDown?.(event);
              }}
              onBlur={(event) => {
                setCapsLock(false);
                onBlur?.(event);
              }}
              className={fieldInput()}
            />
            <Tooltip label={revealed ? "隐藏密码" : "显示密码"} placement="bottom">
              <BasePasswordField.Toggle
                // 开没开由“已按下”告诉读屏，名称不跟着换
                aria-label="显示密码"
                className={cx(
                  "flex size-6 shrink-0 cursor-default items-center justify-center rounded-ui-md in-[fieldset:disabled]:pointer-events-none",
                  fieldIcon(disabled),
                  focusOuter,
                  !disabled && cx(layer, layerHover),
                )}
              >
                {revealed ? <Eye size={16} /> : <EyeOff size={16} />}
              </BasePasswordField.Toggle>
            </Tooltip>
          </div>
        </BasePasswordField.Root>
      </Field>
      {/* 一直在页面里，读屏才会念 */}
      <div role="status">
        {capsLock && (
          <div
            className={cx(
              "flex items-center gap-1 text-ui-xs text-ui-warning-text",
              error ? "mt-1" : "mt-1.5",
            )}
          >
            <StatusIcon tone="warning" size={16} />
            大写锁定已打开
          </div>
        )}
      </div>
    </div>
  );
}
