"use client";

import { ChevronRight } from "lucide-react";
import { type ReactNode, type RefObject, useEffect, useId, useRef } from "react";
import { stretched, type Target } from "../common/action-target.tsx";
import { cx, type IconComponent, mergeClasses } from "../common/lib.ts";
import { NavLink } from "../common/nav-link.tsx";
import { useLocked } from "../parts/use-locked.ts";

/** 交给右边的控件，直接展开：读屏念这一行的标题和说明，这一行禁用时控件也禁用 */
export type RowControl = {
  "aria-labelledby": string;
  "aria-describedby": string | undefined;
  disabled: boolean;
};

export type ControlRowClassNames = {
  /** 标题和说明那一块 */
  content?: string;
};

type RowBase = {
  title: ReactNode;
  /**
   * 打开后会怎样，要重启才生效的也写在这里。禁用时跟着变灰；换成不能改的原因时不该变灰，
   * 自己包一层写颜色：<span className="text-ui-text-tertiary">由管理员统一设置</span>
   */
  description?: ReactNode;
  icon?: IconComponent;
  /** 整行变灰，右边的控件也点不动 */
  disabled?: boolean;
  className?: string;
  classNames?: ControlRowClassNames;
};

type RowRight =
  | {
      /**
       * 右边的控件。开关、选择框这类没有自己名称的，写成函数接住名称：
       * {(control) => <Switch {...control} checked={…} />}。有文字的按钮、
       * 自己带标题的 SelectField（写 hideLabel）直接放
       */
      children: ReactNode | ((control: RowControl) => ReactNode);
      trailing?: undefined;
      href?: undefined;
      onClick?: undefined;
    }
  | (Target & {
      children?: undefined;
      /** 右边只给人看的内容，例如版本号。和 href、onClick 一起传时，写在箭头前面 */
      trailing?: ReactNode;
    });

export type ControlRowProps = RowBase & RowRight;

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
 * 控件行 ControlRow：左边写清是什么，右边放控件，改动立刻生效。点标题等于点控件。几行放进一个 ControlGroup。
 * 传了 href 或 onClick 时，整行点了进入下一级
 */
export function ControlRow({
  title,
  description,
  icon: Icon,
  disabled = false,
  className,
  classNames = {},
  children,
  trailing,
  href,
  onClick,
}: ControlRowProps) {
  const id = useId();
  const row = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLFieldSetElement>(null);
  const wasOpen = useWasOpen(slot);
  // 链接放在 <fieldset disabled> 里，浏览器不会禁用它
  const locked = useLocked(row);
  const names = {
    "aria-labelledby": `${id}title`,
    "aria-describedby": description ? `${id}description` : undefined,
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
      <div className={mergeClasses("flex min-w-0 flex-1 flex-col items-start", classNames.content)}>
        {opens ? (
          <RowName
            disabled={disabled || locked}
            href={href}
            onClick={onClick}
            // 名称只有标题，现在的值和说明另外念
            describedBy={
              [trailing !== undefined && `${id}trailing`, names["aria-describedby"]]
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
        {description && (
          <div id={names["aria-describedby"]} className={cx("text-ui-xs wrap-anywhere", secondary)}>
            {description}
          </div>
        )}
      </div>
      {children !== undefined && (
        <fieldset ref={slot} disabled={disabled} className="flex max-w-3/5 min-w-0 shrink-0">
          {typeof children === "function" ? children({ ...names, disabled }) : children}
        </fieldset>
      )}
      {trailing !== undefined && (
        <div
          id={`${id}trailing`}
          className={cx(
            "max-w-1/2 shrink-0 text-right font-ui-number text-ui-sm wrap-anywhere",
            secondary,
          )}
        >
          {trailing}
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
}: Target & { disabled: boolean; describedBy: string | undefined; children: ReactNode }) {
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

export type ControlGroupProps = {
  /** 组名，写在卡片上方 */
  title?: ReactNode;
  /** 几个 ControlRow */
  children: ReactNode;
  className?: string;
  classNames?: {
    title?: string;
    /** 放着几行的白卡片 */
    content?: string;
  };
};

/** 一组控件行 ControlGroup：同类的几行放进一张白卡片，直接放在窗口底色上 */
export function ControlGroup({ title, children, className, classNames = {} }: ControlGroupProps) {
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
          className={mergeClasses(
            "px-2 text-ui-sm font-ui-semibold wrap-anywhere text-ui-text-secondary",
            classNames.title,
          )}
        >
          {title}
        </div>
      )}
      <div
        className={mergeClasses(
          "flex flex-col rounded-ui-xl bg-ui-bg-surface ground-ui-surface py-1 shadow-ui-sm forced-colors:border",
          classNames.content,
        )}
      >
        {children}
      </div>
    </div>
  );
}
