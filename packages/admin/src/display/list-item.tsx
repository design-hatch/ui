"use client";

import { type ComponentProps, type ReactNode, useRef } from "react";
import { ActionTarget, stretched, type Target } from "../common/action-target.tsx";
import { useFocusKeep } from "@ui/base-web/focus-return";
import { cx, type IconComponent, mergeClasses } from "../common/lib.ts";
import { Disabled, useDisabled } from "../parts/disabled.ts";
import { Avatar } from "./avatar.tsx";

export type ListGroupProps = Omit<ComponentProps<"ul">, "aria-label" | "style"> & {
  /** 读屏念的名称，例如“待审批” */
  label: string;
};

/**
 * 悬停和按下的底色画在点的那一处，铺满整行：停在行里的按钮上时整行还亮着，按那个按钮时整行不跟着按下。
 * 圆角一层层从这一行接下来，className 里改了圆角也对得上
 */
const live = cx(
  stretched,
  "rounded-[inherit] after:rounded-[inherit] focus-visible:after:-outline-offset-2",
  "before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:transition-colors before:duration-ui-fast group-hover/row:before:bg-ui-bg-hover active:before:bg-ui-bg-pressed",
);

/**
 * 整行能点时，左边和右边浮在点按范围上面：里面的按钮、开关各点各的，点在图片和文字上仍算点整行。
 * 里面什么也没有时不占位置
 */
const side = (clickable: boolean) =>
  cx(
    "flex h-fit gap-3 empty:hidden",
    clickable &&
      "pointer-events-none relative z-1 [&_:is(a,button,input,label,[tabindex])]:pointer-events-auto",
  );

/** 列表项的外框，里面放 ListRow 或 ListItem */
export function ListGroup({ label, className, ...rest }: ListGroupProps) {
  return (
    <ul {...rest} aria-label={label} className={mergeClasses("flex flex-col gap-0.5", className)} />
  );
}

export type ListRowProps = Target & {
  /** 左边，例如头像、图标、勾选。和第一行字的上边对齐，要居中时给 className 写 items-center */
  leading?: ReactNode;
  /** 中间，占满剩下的宽度，几样从上往下排。整行能点时，读屏念的名称就是它，里面不放按钮 */
  children: ReactNode;
  /** 文字下面的一排，例如处理这一条的按钮。点它不算点整行 */
  footer?: ReactNode;
  /** 右边，和第一行字对齐。里面的按钮、开关各点各的，点在文字上算点整行 */
  trailing?: ReactNode;
  /** 主从分栏里，右边正在看的那一条 */
  selected?: boolean;
  /** 不能点，没有另外写颜色的字跟着变淡，里面的按钮、开关这些都跟着禁用 */
  disabled?: boolean;
  className?: string;
  classNames?: { content?: string; footer?: string };
};

/**
 * 列表行 ListRow：左、中、右三块自己放内容的一行，放进 ListGroup，自己没有底色。
 * 只有图标和文字时用简写 ListItem。里面的按钮点完不见了，焦点留在这一行上
 */
export function ListRow({
  leading,
  children,
  footer,
  trailing,
  selected = false,
  disabled: own,
  className,
  classNames,
  ...target
}: ListRowProps) {
  const disabled = useDisabled(own);
  const clickable = !disabled && (target.href !== undefined || !!target.onClick);
  const box = useRef<HTMLLIElement>(null);
  const main = useRef<HTMLElement>(null);
  const focus = useFocusKeep(box, () => (clickable ? main.current : box.current));
  const content = mergeClasses("flex min-w-0 flex-col gap-0.5", classNames?.content);
  return (
    <li
      ref={box}
      {...focus}
      tabIndex={clickable ? undefined : -1}
      aria-disabled={disabled || undefined}
      className={mergeClasses(
        "group/row relative isolate flex gap-3 rounded-ui-md p-3 text-ui-md outline-none",
        disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
        selected &&
          "bg-ui-brand-muted [--ui-avatar-bg:var(--color-ui-bg-surface)] [--ui-ground:var(--color-ui-brand-muted)] forced-colors:outline forced-colors:-outline-offset-1 forced-colors:outline-solid",
        className,
      )}
    >
      <Disabled value={disabled}>
        {leading && <div className={side(clickable)}>{leading}</div>}
        <div className="flex min-w-0 flex-1 flex-col rounded-[inherit]">
          {clickable ? (
            <ActionTarget {...target} ref={main} current={selected} className={cx(live, content)}>
              {children}
            </ActionTarget>
          ) : (
            <div className={content}>{children}</div>
          )}
          {footer && (
            <div className={mergeClasses("relative z-1 flex w-fit gap-2 pt-2", classNames?.footer)}>
              {footer}
            </div>
          )}
        </div>
        {trailing && (
          <div className={cx(side(clickable), "min-h-5.5 items-center")}>{trailing}</div>
        )}
      </Disabled>
    </li>
  );
}

export type ListItemProps = Omit<ListRowProps, "leading" | "children" | "classNames"> & {
  /** 左边的图标，画在圆底上。要放头像这些时用 ListRow */
  icon?: IconComponent;
  /** 一行，放不下时省略 */
  title: ReactNode;
  /** 一行，放最关键的信息 */
  description?: ReactNode;
  classNames?: ListRowProps["classNames"] & { title?: string; description?: string };
};

/** 列表项 ListItem：只有图标和文字的一行，是 ListRow 的简写。要多放一样时用 ListRow 拼，不往这里加参数 */
export function ListItem({
  icon,
  title,
  description,
  trailing,
  disabled: own,
  classNames,
  ...row
}: ListItemProps) {
  const disabled = useDisabled(own);
  return (
    <ListRow
      {...row}
      disabled={disabled}
      leading={icon && <Avatar name="" icon={icon} />}
      trailing={
        typeof trailing === "string" ? (
          <span
            className={cx(
              "font-ui-number text-ui-xs/5.5",
              disabled ? "text-ui-text-disabled" : "text-ui-text-tertiary",
            )}
          >
            {trailing}
          </span>
        ) : (
          trailing
        )
      }
      classNames={classNames}
    >
      <span className={mergeClasses("truncate font-ui-medium", classNames?.title)}>{title}</span>
      {description && (
        <span
          className={mergeClasses(
            "truncate text-ui-sm",
            !disabled && "text-ui-text-secondary",
            classNames?.description,
          )}
        >
          {description}
        </span>
      )}
    </ListRow>
  );
}
