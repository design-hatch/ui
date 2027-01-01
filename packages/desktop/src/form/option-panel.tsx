"use client";

import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { type IconComponent, mergeClasses } from "../common/lib.ts";
import { floatingBox, floatingMark, groupLine, groupTitle, menuRow } from "../parts/floating.ts";

/** 选择框、组合框的一个选项 */
export type Option<Value extends string = string> = {
  value: Value;
  label: string;
  icon?: IconComponent;
  /** 跟在文字后面的补充说明，例如“默认” */
  detail?: string;
  /**
   * 别的写法，几种用空格隔开，例如“重庆”写 cq chongqing。汉字的拼音首字母会自己算，多音字才要写；
   * 组合框想用全拼搜，也写在这里。选择框打字时只按第一种跳
   */
  keywords?: string;
  disabled?: boolean;
};

/** 一组选项，组和组之间有线 */
export type OptionGroup<Value extends string = string> = {
  label: string;
  options: readonly Option<Value>[];
};

export type OptionEntry<Value extends string = string> = Option<Value> | OptionGroup<Value>;

export const isOptionGroup = <Value extends string>(
  entry: OptionEntry<Value>,
): entry is OptionGroup<Value> => "options" in entry;

/** 去掉分组，排成一列 */
export const flatOptions = <Value extends string>(entries: readonly OptionEntry<Value>[]) =>
  entries.flatMap((entry): readonly Option<Value>[] =>
    isOptionGroup(entry) ? entry.options : [entry],
  );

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

/** 面板里滚动的那一层：最多露出 8 行半，看得出下面还有；窗口放不下时跟着变矮 */
export const optionList =
  "relative flex max-h-[min(--spacing(68),calc(var(--available-height)-8px))] flex-col overflow-y-auto overscroll-contain outline-none empty:hidden";

export type OptionItemProps = Omit<ComponentProps<"div">, "style"> & {
  icon?: IconComponent;
  detail?: string;
};

/**
 * 一个选项：选中的在右边打勾，停着的一行有底色。写进 Base UI 的 Item：<Select.Item render={<OptionItem />}>，
 * 停着、选中、禁用由它加上 data-highlighted、data-selected、data-disabled
 */
export function OptionItem({ icon: Icon, detail, className, children, ...rest }: OptionItemProps) {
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
        {detail && (
          <span className="max-w-1/2 shrink-0 truncate text-ui-xs font-ui-regular text-ui-text-tertiary group-data-disabled/option:text-ui-text-disabled group-not-data-disabled/option:group-data-highlighted/option:text-ui-text-secondary">
            {detail}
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
