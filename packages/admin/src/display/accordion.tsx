"use client";

import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cx, focusInner, mergeClasses } from "../common/lib.ts";
import { useDisabled } from "../parts/disabled.ts";
import { accordionMotion } from "../parts/transitions.ts";

export type AccordionProps = {
  /** 展开着的几项，值是 AccordionItem 的 value */
  value?: string[];
  onValueChange?: (value: string[]) => void;
  /** 一开始展开哪几项，之后由它自己记着。要由外面决定时才用 value，例如校验出错时展开那一项 */
  defaultValue?: string[];
  /** 能同时展开几项。不传时展开一项，原来的那项收起 */
  multiple?: boolean;
  /** 里面是表单时传：收起以后还留着填了一半的内容 */
  keepMounted?: boolean;
  /** 几个 AccordionItem */
  children: ReactNode;
  className?: string;
};

/** 折叠面板 Accordion：收起次要内容，例如高级设置 */
export function Accordion({ className, ...props }: AccordionProps) {
  return (
    <BaseAccordion.Root
      {...props}
      className={mergeClasses(
        "relative isolate flex flex-col overflow-hidden rounded-ui-md bg-ui-bg-surface ground-ui-surface",
        // 描边盖在悬停的底色上面
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:inset-ring after:inset-ring-ui-border-default forced-colors:after:border",
        className,
      )}
    />
  );
}

export type AccordionItemProps = {
  value: string;
  /** 写清里面是什么 */
  title: ReactNode;
  /** 标题行右边的小字，收起时也看得到，例如“已开启 3 项”。它也在点按范围里，不放按钮 */
  trailing?: ReactNode;
  disabled?: boolean;
  /** 一段文字，或者表单、列表 */
  children: ReactNode;
  className?: string;
  /** header 是能点的标题行，content 是展开的内容 */
  classNames?: { header?: string; content?: string };
};

/** 折叠项 AccordionItem：点整行标题展开或收起，放进 Accordion */
export function AccordionItem({
  value,
  title,
  trailing,
  disabled: own,
  children,
  className,
  classNames,
}: AccordionItemProps) {
  const disabled = useDisabled(own);
  return (
    <BaseAccordion.Item
      value={value}
      disabled={disabled}
      className={mergeClasses("border-ui-border-subtle not-last:border-b", className)}
    >
      <BaseAccordion.Header>
        <BaseAccordion.Trigger
          className={mergeClasses(
            "group/item flex min-h-12 w-full items-center gap-2 px-4 text-left text-ui-md font-ui-medium focus-visible:rounded-ui-md",
            focusInner,
            disabled
              ? "text-ui-text-disabled"
              : "text-ui-text-primary transition-colors duration-ui-fast hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
            classNames?.header,
          )}
        >
          <ChevronRight
            size={16}
            className={cx(
              "shrink-0 transition-[rotate] duration-ui-normal ease-ui-standard group-data-panel-open/item:rotate-90 motion-reduce:transition-none",
              !disabled && "text-ui-text-secondary",
            )}
          />
          <span className="min-w-0 flex-1">{title}</span>
          {trailing && (
            <span
              className={cx(
                "shrink-0 text-ui-sm font-ui-regular",
                !disabled && "text-ui-text-secondary",
              )}
            >
              {trailing}
            </span>
          )}
        </BaseAccordion.Trigger>
      </BaseAccordion.Header>
      <BaseAccordion.Panel className={accordionMotion}>
        <div
          className={mergeClasses(
            "pr-4 pb-4 pl-10 text-ui-md text-ui-text-secondary",
            classNames?.content,
          )}
        >
          {children}
        </div>
      </BaseAccordion.Panel>
    </BaseAccordion.Item>
  );
}
