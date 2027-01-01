"use client";

import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { cx, focusInner } from "../common/lib.ts";
import { accordionMotion } from "../parts/transitions.ts";

export type AccordionProps = {
  /** 一开始展开哪几项，值是 AccordionItem 的 value。常见问题展开第一条，让人知道能点开 */
  defaultValue?: string[];
  /** 展开着的几项。要由外面决定时才用，例如从链接直接打开某一条 */
  value?: string[];
  onValueChange?: (value: string[]) => void;
  /** 只能展开一项：展开这一项，原来的那项收起 */
  single?: boolean;
  /** 几个 AccordionItem */
  children: ReactNode;
  /** 只用来排布，例如 max-w-200 */
  className?: string;
};

/**
 * 折叠面板 Accordion：常见问题和次要的说明。
 * 收起的内容也留在页面里：搜索引擎读得到，用浏览器的页内查找也能找到，找到时自动展开
 */
export function Accordion({ single = false, className, ...props }: AccordionProps) {
  return (
    <BaseAccordion.Root
      {...props}
      multiple={!single}
      hiddenUntilFound
      className={cx(
        "flex w-full flex-col rounded-ui-3xl ground-ui-surface bg-ui-bg-surface px-6 py-2 shadow-ui-sm forced-colors:border",
        className,
      )}
    />
  );
}

export type AccordionItemProps = {
  value: string;
  /** 照用户的说法写，例如“随时可以取消吗？” */
  title: string;
  /** 一段文字，可以带链接 */
  children: ReactNode;
};

/** 折叠项 AccordionItem：点整行标题展开或收起，放进 Accordion */
export function AccordionItem({ value, title, children }: AccordionItemProps) {
  return (
    <BaseAccordion.Item value={value} className="border-ui-border-subtle px-2 not-last:border-b">
      <BaseAccordion.Header>
        <BaseAccordion.Trigger
          className={cx(
            "group/item flex w-full items-center gap-4 rounded-ui-lg py-5 text-left text-ui-xl font-ui-semibold text-ui-text-primary transition-colors duration-ui-fast hover:text-ui-brand-text",
            focusInner,
          )}
        >
          <span className="min-w-0 flex-1">{title}</span>
          <span className="shrink-0 text-ui-text-secondary transition-colors duration-ui-fast group-hover/item:text-ui-brand-text">
            <Plus size={24} className="group-data-panel-open/item:hidden" />
            <Minus size={24} className="hidden group-data-panel-open/item:block" />
          </span>
        </BaseAccordion.Trigger>
      </BaseAccordion.Header>
      <BaseAccordion.Panel className={accordionMotion}>
        <div className="pr-10 pb-5 text-ui-lg leading-ui-relaxed text-ui-text-secondary">
          {children}
        </div>
      </BaseAccordion.Panel>
    </BaseAccordion.Item>
  );
}
