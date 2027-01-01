"use client";

import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { focusInner, mergeClasses } from "../common/lib.ts";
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
  /** 例如 max-w-200。放进已经是白底的卡片、对话框时去掉自己的底：rounded-none bg-transparent p-0 shadow-none */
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
      className={mergeClasses(
        "flex w-full flex-col rounded-ui-3xl ground-ui-surface bg-ui-bg-surface px-6 py-2 shadow-ui-sm forced-colors:border",
        className,
      )}
    />
  );
}

export type AccordionItemProps = {
  value: string;
  /** 照用户的说法写，例如“随时可以取消吗？” */
  title: ReactNode;
  /** 标题右边、加号前面，例如一个 Tag。它也算在按钮里，不能再放能点的 */
  trailing?: ReactNode;
  /** 一段文字，可以带链接 */
  children: ReactNode;
  /** 改这一项：分割线、左右的留白 */
  className?: string;
  classNames?: {
    /** 能点的整行：高度、字号 */
    title?: string;
    /** 展开后的内容：留白、字号 */
    content?: string;
  };
};

/** 折叠项 AccordionItem：点整行标题展开或收起，放进 Accordion */
export function AccordionItem({
  value,
  title,
  trailing,
  children,
  className,
  classNames,
}: AccordionItemProps) {
  return (
    <BaseAccordion.Item
      value={value}
      className={mergeClasses("border-ui-border-subtle px-2 not-last:border-b", className)}
    >
      <BaseAccordion.Header>
        <BaseAccordion.Trigger
          className={mergeClasses(
            "group/item flex w-full items-center gap-4 rounded-ui-lg py-5 text-left text-ui-xl font-ui-semibold text-ui-text-primary transition-colors duration-ui-fast hover:text-ui-brand-text",
            focusInner,
            classNames?.title,
          )}
        >
          <span className="min-w-0 flex-1">{title}</span>
          {trailing}
          <span className="shrink-0 text-ui-text-secondary transition-colors duration-ui-fast group-hover/item:text-ui-brand-text">
            <Plus size={24} className="group-data-panel-open/item:hidden" />
            <Minus size={24} className="hidden group-data-panel-open/item:block" />
          </span>
        </BaseAccordion.Trigger>
      </BaseAccordion.Header>
      <BaseAccordion.Panel className={accordionMotion}>
        <div
          className={mergeClasses(
            "pr-10 pb-5 text-ui-lg leading-ui-relaxed text-ui-text-secondary",
            classNames?.content,
          )}
        >
          {children}
        </div>
      </BaseAccordion.Panel>
    </BaseAccordion.Item>
  );
}
