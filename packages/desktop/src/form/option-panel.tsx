"use client";

import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { type IconComponent, mergeClasses } from "../common/lib.ts";
import { floatingBox, floatingMark, groupLine, groupTitle, menuRow } from "../parts/floating.ts";

export type { Option, OptionEntry, OptionGroup } from "../parts/options.ts";

/**
 * 选项面板 OptionPanel：选择框和组合框点开的那块，里面放 OptionItem、OptionTitle、OptionDivider 和 OptionEmpty。
 * 自己没有行为，焦点、方向键和选中由 Base UI 给：<Select.Popup render={<OptionPanel />}>
 */
export function OptionPanel({ className, ...rest }: Omit<ComponentProps<"div">, "style">) {
  return (
    <div
      {...floatingMark}
      {...rest}
      className={mergeClasses(floatingBox, "flex flex-col p-1", className)}
    />
  );
}

export type OptionItemProps = Omit<ComponentProps<"div">, "style"> & {
  icon?: IconComponent;
  description?: string;
};

/**
 * 一个选项：选中的在右边打勾，停着的一行有底色。写进 Base UI 的 Item：<Select.Item render={<OptionItem />}>，
 * 停着、选中、禁用由它加上 data-highlighted、data-selected、data-disabled
 */
export function OptionItem({
  icon: Icon,
  description,
  className,
  children,
  ...rest
}: OptionItemProps) {
  return (
    <div
      {...rest}
      className={mergeClasses(
        menuRow,
        "group/option not-data-disabled:text-ui-text-primary data-selected:font-ui-medium",
        className,
      )}
    >
      {Icon && (
        <Icon
          size={16}
          className="shrink-0 text-ui-text-secondary group-data-disabled/option:text-ui-text-disabled"
        />
      )}
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <span className="min-w-0 truncate">{children}</span>
        {description && (
          <span className="max-w-1/2 shrink-0 truncate text-ui-xs font-ui-regular text-ui-text-tertiary group-data-disabled/option:text-ui-text-disabled group-not-data-disabled/option:group-data-highlighted/option:text-ui-text-secondary">
            {description}
          </span>
        )}
      </span>
      <Check
        size={16}
        className="invisible shrink-0 text-ui-brand-text group-data-disabled/option:text-ui-text-disabled group-data-selected/option:visible"
      />
    </div>
  );
}

/** 一组选项的标题 */
export const OptionTitle = ({ className, ...rest }: Omit<ComponentProps<"div">, "style">) => (
  <div {...rest} className={mergeClasses(groupTitle, "shrink-0 select-none", className)} />
);

/** 组和组之间的线 */
export const OptionDivider = ({ className, ...rest }: Omit<ComponentProps<"div">, "style">) => (
  <div {...rest} className={mergeClasses(groupLine, className)} />
);

/** 一项都没有时写的字 */
export const OptionEmpty = ({ children = "没有匹配的选项" }: { children?: ReactNode }) => (
  <div className="flex min-h-18 items-center justify-center px-2 py-1 text-center text-ui-sm text-ui-text-tertiary">
    {children}
  </div>
);
