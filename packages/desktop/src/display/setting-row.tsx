"use client";

import { ChevronRight } from "lucide-react";
import { type ReactNode, type RefObject, useEffect, useId, useRef } from "react";
import { stretched, type Target } from "../common/action-target.tsx";
import { cx, type IconComponent, mergeClasses } from "../common/lib.ts";
import { NavLink } from "../common/nav-link.tsx";
import { useLocked } from "../parts/use-locked.ts";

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

/** 这次按下鼠标时，控件的选项是不是开着。选项在按下时就收起来了，要赶在它前面看 */
function useWasOpen(slot: RefObject<HTMLElement | null>) {
  const open = useRef(false);
  useEffect(() => {
    const onPointerDown = () => {
      open.current = Boolean(slot.current?.querySelector("[aria-expanded=true]"));
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => window.removeEventListener("pointerdown", onPointerDown, true);
  }, [slot]);
  return open;
}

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
  const row = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLFieldSetElement>(null);
  const wasOpen = useWasOpen(slot);
  // 链接放在 <fieldset disabled> 里，浏览器不会禁用它
  const locked = useLocked(row);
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
      ref={row}
      {...(!opens && { role: "group", ...names })}
      className={mergeClasses(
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
          <RowName
            disabled={disabled || locked}
            href={href}
            onClick={onClick}
            // 名称只有标题，现在的值和说明另外念
            describedBy={
              [value !== undefined && `${id}value`, names["aria-describedby"]]
                .filter(Boolean)
                .join(" ") || undefined
            }
          >
            {title}
          </RowName>
        ) : (
          <span
            id={names["aria-labelledby"]}
            onClick={
              children === undefined
                ? undefined
                : () => {
                    // 按下时选项正开着：这一下是来收起它的，不再替人点一次
                    if (!wasOpen.current) press(slot.current);
                  }
            }
            className={cx(
              "text-ui-sm font-ui-medium wrap-anywhere",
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
        <fieldset ref={slot} disabled={disabled} className="flex max-w-3/5 min-w-0 shrink-0">
          {typeof children === "function" ? children({ ...names, disabled }) : children}
        </fieldset>
      )}
      {value !== undefined && (
        <div
          id={`${id}value`}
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

/** 整行能点时的标题：点按范围铺满整行 */
function RowName({
  disabled,
  href,
  onClick,
  describedBy,
  children,
}: Target & { disabled: boolean; describedBy: string | undefined; children: string }) {
  const look = {
    "aria-describedby": describedBy,
    className: cx(
      "cursor-default text-left text-ui-sm font-ui-medium wrap-anywhere",
      disabled
        ? "text-ui-text-disabled"
        : cx(
            "text-ui-text-primary",
            stretched,
            "after:inset-x-1 after:rounded-ui-md focus-visible:after:-outline-offset-2",
          ),
    ),
  };
  if (href !== undefined && !disabled)
    return (
      <NavLink {...look} href={href} onClick={onClick}>
        {children}
      </NavLink>
    );
  return (
    <button {...look} type="button" disabled={disabled} onClick={onClick}>
      {children}
    </button>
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
      className={mergeClasses("flex min-w-0 flex-col gap-2", className)}
    >
      {title && (
        <div
          id={id}
          className="px-2 text-ui-sm font-ui-semibold wrap-anywhere text-ui-text-secondary"
        >
          {title}
        </div>
      )}
      <div className="flex flex-col rounded-ui-xl bg-ui-bg-surface ground-ui-surface py-1 shadow-ui-sm forced-colors:border">
        {children}
      </div>
    </div>
  );
}
