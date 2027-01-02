"use client";

import { type ComponentProps, type ReactNode, useEffect, useRef } from "react";
import { Button } from "@ui/web/button";
import { cx } from "@ui/web/lib";
import { StatusIcon } from "@ui/web/status-icon";
import { TextField, type TextFieldProps } from "@ui/web/text-field";

type FormProps = Pick<ComponentProps<"form">, "action" | "method" | "onSubmit" | "noValidate">;

export type SubscribeFieldProps = Omit<
  TextFieldProps,
  | keyof FormProps
  | "label"
  | "hideLabel"
  | "type"
  | "icon"
  | "leading"
  | "trailing"
  | "clearable"
  | "classNames"
> &
  FormProps & {
    submitLabel?: string;
    /** 提交中：按钮转圈，不能再点，也不能再改 */
    loading?: boolean;
    /** 成功后的结果，写了就原地换掉输入框，例如“订阅成功，下一期会发到你的邮箱” */
    success?: ReactNode;
  };

/**
 * 订阅框 SubscribeField：只收一个邮箱，自己就是一个 <form>，不要再放进别的表单里。
 * action、onSubmit 照原生的 <form> 传，其他的传给输入框，邮箱的字段名默认是 email。
 * 没填、少了 @ 由浏览器提示；要自己检查就传 noValidate，把错误写在 error 里。action 传函数时，
 * React 跑完会清空输入框，出错时要用 value 或 defaultValue 把填过的邮箱放回去
 */
export function SubscribeField({
  description,
  error,
  submitLabel = "订阅",
  loading = false,
  success,
  action,
  method,
  onSubmit,
  noValidate,
  placeholder = "你的邮箱",
  disabled,
  readOnly,
  className,
  ...rest
}: SubscribeFieldProps) {
  const result = useRef<HTMLDivElement>(null);
  const done = Boolean(success);
  const wasDone = useRef(done);
  useEffect(() => {
    // 刚才点的按钮没了，把焦点放到结果上，不然键盘会回到页面开头；访客已经去了别处就不动
    if (done && !wasDone.current && document.activeElement === document.body)
      result.current?.focus({ preventScroll: true });
    wasDone.current = done;
  }, [done]);

  const submit = (place: string) => (
    <Button type="submit" loading={loading} disabled={disabled} className={place}>
      {submitLabel}
    </Button>
  );
  return (
    <form
      action={action}
      method={method}
      noValidate={noValidate}
      onSubmit={(event) => {
        // 提交中按回车也不会再交一次
        if (loading) event.preventDefault();
        else onSubmit?.(event);
      }}
      className={cx("@container w-full min-w-0", className)}
    >
      {/* 一直在页面里，成功后再放字，读屏才会念 */}
      <div
        ref={result}
        role="status"
        tabIndex={done ? -1 : undefined}
        className={cx(
          done &&
            "flex min-h-14 items-center gap-2 rounded-ui-full bg-ui-success-muted px-5 py-2 text-ui-md font-ui-medium text-ui-success-text outline-none forced-colors:border",
        )}
      >
        {done && (
          <>
            <StatusIcon tone="success" />
            <span className="min-w-0 wrap-anywhere">{success}</span>
          </>
        )}
      </div>
      {done ? (
        description && (
          <div className="mt-2 text-ui-sm wrap-anywhere text-ui-text-secondary">{description}</div>
        )
      ) : (
        <>
          <TextField
            name="email"
            autoComplete="email"
            required
            {...rest}
            type="email"
            label={placeholder}
            hideLabel
            placeholder={placeholder}
            description={description}
            error={error}
            disabled={disabled}
            readOnly={readOnly || loading}
            clearable={false}
            trailing={submit("-mr-3 @max-[17.5rem]:hidden")}
            classNames={{
              box: cx(
                "h-14 rounded-ui-full",
                // 提交中只是不能改，照样是平时的样子
                loading &&
                  !readOnly &&
                  "inset-ring-0 bg-(--ui-field-bg) shadow-(--ui-field-shadow)",
              ),
              input: "pl-5",
              note: "mt-2",
            }}
          />
          {/* 窄得放不下时，按钮换到下一行 */}
          {submit("mt-2 w-full @min-[17.5rem]:hidden")}
        </>
      )}
    </form>
  );
}
