"use client";

import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { focusInner, layer, mergeClasses } from "../common/lib.ts";
import { accordionMotion } from "../parts/transitions.ts";

export type AccordionProps = {
  /** 一开始展开哪几组，值是 AccordionItem 的 value，一般写第一组。之后由它自己记着 */
  defaultValue?: string[];
  /** 展开着的几组。要由外面决定时才用，例如搜索到了哪一组就展开它 */
  value?: string[];
  onValueChange?: (value: string[]) => void;
  /** 只能展开一组：展开这一组，原来的那组收起 */
  single?: boolean;
  /** 里面是表单时传：收起以后还留着填了一半的内容 */
  keepMounted?: boolean;
  /** 几个 AccordionItem */
  children: ReactNode;
  /** 只用来排布 */
  className?: string;
};

/** 折叠面板 Accordion：把不常用的内容收起来，可以同时展开几组。没有底色，放在白卡片里 */
export function Accordion({ single = false, className, ...props }: AccordionProps) {
  return (
    <BaseAccordion.Root
      {...props}
      multiple={!single}
      className={mergeClasses("flex min-w-0 flex-col", className)}
    />
  );
}

export type AccordionItemProps = {
  value: string;
  title: ReactNode;
  /** 标题行的右边，收起时也看得到，例如里面有几项。不要放按钮：整行就是一个按钮 */
  trailing?: ReactNode;
  disabled?: boolean;
  /** 文字、表单或列表 */
  children: ReactNode;
  /** 最外层 */
  className?: string;
  classNames?: {
    /** 整行标题 */
    header?: string;
    /** 展开的内容。默认左边缩进 32，和标题的文字对齐 */
    content?: string;
  };
};

/** 折叠项 AccordionItem：点整行标题展开或收起，放进 Accordion */
export function AccordionItem({
  value,
  title,
  trailing,
  disabled,
  children,
  className,
  classNames,
}: AccordionItemProps) {
  return (
    <BaseAccordion.Item
      value={value}
      disabled={disabled}
      className={mergeClasses("border-ui-border-subtle not-last:border-b", className)}
    >
      <BaseAccordion.Header>
        <BaseAccordion.Trigger
          className={mergeClasses(
            "group/item flex min-h-10 w-full cursor-default items-center gap-2 rounded-ui-md px-2 py-1 text-left text-ui-sm select-none",
            layer,
            focusInner,
            // disabled: 管放在 <fieldset disabled> 里的
            "text-ui-text-primary disabled:text-ui-text-disabled data-disabled:text-ui-text-disabled",
            "not-disabled:not-data-disabled:hover:after:bg-ui-bg-hover not-disabled:not-data-disabled:active:after:bg-ui-bg-pressed",
            classNames?.header,
          )}
        >
          <ChevronRight
            size={16}
            className="shrink-0 text-ui-text-secondary transition-[rotate] duration-ui-fast ease-ui-standard group-disabled/item:text-ui-text-disabled group-data-disabled/item:text-ui-text-disabled group-data-panel-open/item:rotate-90 group-data-panel-open/item:duration-ui-normal motion-reduce:transition-none"
          />
          <span className="min-w-0 flex-1 font-ui-medium wrap-anywhere">{title}</span>
          {trailing !== undefined && (
            <span className="shrink-0 font-ui-number text-ui-xs text-ui-text-tertiary group-disabled/item:text-ui-text-disabled group-data-disabled/item:text-ui-text-disabled">
              {trailing}
            </span>
          )}
        </BaseAccordion.Trigger>
      </BaseAccordion.Header>
      <BaseAccordion.Panel className={accordionMotion}>
        <div
          className={mergeClasses(
            "pt-1 pr-2 pb-3 pl-8 text-ui-sm wrap-anywhere text-ui-text-secondary",
            classNames?.content,
          )}
        >
          {children}
        </div>
      </BaseAccordion.Panel>
    </BaseAccordion.Item>
  );
}
