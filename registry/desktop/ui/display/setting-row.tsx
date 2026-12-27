"use client";

import { ChevronRight } from "lucide-react";
import { type ReactNode, useId, useRef } from "react";
import { ActionTarget, stretched, type Target } from "@/components/ui/action-target";
import { cx, type IconComponent } from "@/components/ui/lib";

/** 交给右边的控件，直接展开：读屏念这一行的标题和说明，这一行禁用时控件也禁用 */
export type SettingControl = {
  "aria-labelledby": string;
  "aria-describedby": string | undefined;
  disabled: boolean;
};

type RowBase = {
  title: string;
  /** 打开后会怎样。要重启才生效的写在这里 */
  description?: ReactNode;
  icon?: IconComponent;
  /** 整行变灰，右边的控件也点不动 */
  disabled?: boolean;
  /** 不能改的原因，例如“由管理员统一设置，不能在这里改”。禁用时写在说明的位置，不跟着变灰 */
  reason?: ReactNode;
  /** 只用来排布 */
  className?: string;
};

type RowRight =
  | {
      /**
       * 右边的控件。开关、选择框这类没有自己名称的，写成函数接住名称：
       * {(control) => <Switch {...control} checked={…} />}。有文字的按钮、
       * 自己带标题的 SelectField（写 labelHidden）直接放
       */
      children: ReactNode | ((control: SettingControl) => ReactNode);
      value?: undefined;
      href?: undefined;
      onClick?: undefined;
    }
  | (Target & {
      children?: undefined;
      /** 只显示的内容，例如版本号。和 href、onClick 一起传时，写在箭头前面 */
      value?: ReactNode;
    });

export type SettingRowProps = RowBase & RowRight;

const CONTROL =
  "[role=switch], [role=checkbox], [role=combobox], input, select, textarea, button, a[href]";
const TYPING = "input, textarea, select, [contenteditable]";

/** 点标题等于点控件：能打字的停进去，别的替人点一下 */
function press(slot: HTMLElement | null) {
  const control = [...(slot?.querySelectorAll<HTMLElement>(CONTROL) ?? [])].find(
    (element) => element.tabIndex >= 0 && !element.matches(":disabled, [aria-disabled=true]"),
  );
  control?.focus();
  if (!control?.matches(TYPING)) control?.click();
}

/**
 * 设置项 SettingRow：左边写清是什么，右边放控件，改动立刻生效。几项放进一个 SettingGroup。
 * 传了 href 或 onClick 时，整行点了进入下一级
 */
export function SettingRow({
  title,
  description,
  icon: Icon,
  disabled = false,
  reason,
  className,
  children,
  value,
  href,
  onClick,
}: SettingRowProps) {
  const id = useId();
  const slot = useRef<HTMLFieldSetElement>(null);
  const why = disabled && reason;
  const note = why || description;
  const names = {
    "aria-labelledby": `${id}title`,
    "aria-describedby": note ? `${id}description` : undefined,
  };
  const opens = href !== undefined || onClick !== undefined;
  // 两个颜色不能一起写，后写的不一定盖得住前面的
  const [primary, secondary] = disabled
    ? ["text-ui-text-disabled", "text-ui-text-disabled"]
    : [
        "text-ui-text-primary in-[fieldset:disabled]:text-ui-text-disabled",
        "text-ui-text-secondary in-[fieldset:disabled]:text-ui-text-disabled",
      ];
  return (
    <div
      {...(!opens && { role: "group", ...names })}
      className={cx(
        "relative isolate flex min-h-14 items-center gap-4 px-4 py-3",
        opens &&
          !disabled &&
          "before:absolute before:inset-x-1 before:inset-y-0 before:-z-1 before:rounded-ui-md before:transition-colors before:duration-ui-fast not-in-[fieldset:disabled]:hover:before:bg-ui-bg-hover not-in-[fieldset:disabled]:active:before:bg-ui-bg-pressed",
        className,
      )}
    >
      {Icon && <Icon size={20} className={cx("shrink-0", secondary)} />}
      <div className="flex min-w-0 flex-1 flex-col items-start">
        {opens ? (
          <RowName disabled={disabled} href={href} onClick={onClick}>
            {title}
          </RowName>
        ) : (
          <span
            id={names["aria-labelledby"]}
            onClick={children === undefined ? undefined : () => press(slot.current)}
            className={cx(
              "text-ui-sm font-medium wrap-anywhere",
              children !== undefined && "cursor-default select-none",
              primary,
            )}
          >
            {title}
          </span>
        )}
        {note && (
          <div
            id={names["aria-describedby"]}
            className={cx("text-ui-xs wrap-anywhere", why ? "text-ui-text-tertiary" : secondary)}
          >
            {note}
          </div>
        )}
      </div>
      {children !== undefined && (
        <fieldset ref={slot} disabled={disabled} className="flex max-w-1/2 min-w-0 shrink-0">
          {typeof children === "function" ? children({ ...names, disabled }) : children}
        </fieldset>
      )}
      {value !== undefined && (
        <div
          className={cx(
            "max-w-1/2 shrink-0 text-right font-ui-number text-ui-sm wrap-anywhere",
            secondary,
          )}
        >
          {value}
        </div>
      )}
      {opens && <ChevronRight size={16} className={cx("shrink-0", secondary)} />}
    </div>
  );
}

const rowName =
  "text-left text-ui-sm font-medium wrap-anywhere text-ui-text-primary disabled:text-ui-text-disabled";

/** 整行能点时的标题：点按范围铺满整行 */
function RowName({
  disabled,
  children,
  ...target
}: Target & { disabled: boolean; children: string }) {
  if (disabled)
    return (
      <button type="button" disabled className={rowName}>
        {children}
      </button>
    );
  return (
    <ActionTarget
      {...target}
      className={cx(
        rowName,
        stretched,
        "cursor-default after:inset-x-1 after:rounded-ui-md focus-visible:after:-outline-offset-2 in-[fieldset:disabled]:pointer-events-none in-[fieldset:disabled]:text-ui-text-disabled",
      )}
    >
      {children}
    </ActionTarget>
  );
}

export type SettingGroupProps = {
  /** 组名，写在卡片上方 */
  title?: string;
  /** 几个 SettingRow */
  children: ReactNode;
  className?: string;
};

/** 设置组 SettingGroup：同类的设置放进一张白卡片，直接放在窗口底色上 */
export function SettingGroup({ title, children, className }: SettingGroupProps) {
  const id = useId();
  return (
    <div
      role="group"
      aria-labelledby={title ? id : undefined}
      className={cx("flex min-w-0 flex-col gap-2", className)}
    >
      {title && (
        <div id={id} className="px-2 text-ui-sm font-semibold wrap-anywhere text-ui-text-secondary">
          {title}
        </div>
      )}
      <div className="flex flex-col rounded-ui-xl bg-ui-bg-surface py-1 shadow-ui-sm forced-colors:border">
        {children}
      </div>
    </div>
  );
}
