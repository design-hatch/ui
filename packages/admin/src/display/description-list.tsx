"use client";

import { Check, Copy } from "lucide-react";
import { createContext, type ReactNode, use, useEffect, useRef, useState } from "react";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";
import { Tooltip } from "../feedback/tooltip.tsx";

const LISTS = {
  1: "grid grid-cols-1 gap-y-3",
  2: "grid grid-cols-1 gap-y-3 md:grid-cols-2 md:gap-x-6 md:gap-y-5",
  3: "grid grid-cols-1 gap-y-3 md:grid-cols-3 md:gap-x-6 md:gap-y-5",
  auto: "flex flex-wrap gap-x-12 gap-y-4",
} as const;
/** 手机上名称都在左边，排成 1 列。auto 的字少，照旧上下排 */
const ABOVE = { item: "md:flex-col md:gap-1", label: "md:w-auto md:text-ui-sm" };
const ITEMS: Record<keyof typeof LISTS, { item?: string; label?: string }> = {
  1: {},
  2: ABOVE,
  3: ABOVE,
  auto: { item: "flex-col gap-0.5", label: "w-auto text-ui-xs" },
};

const Columns = createContext<keyof typeof LISTS>(3);

export type DescriptionListProps = {
  /**
   * 2 和 3 列名称在上，1 列名称在左，放在抽屉这类窄的地方。手机上都排成 1 列。
   * auto 是几个短的挨着排，宽度跟着内容，用在表格展开的一行里
   */
  columns?: keyof typeof LISTS;
  /** 几个 DescriptionItem */
  children: ReactNode;
  className?: string;
};

/** 描述列表 DescriptionList：成组写出只读的信息。能改的用表单 */
export const DescriptionList = ({ columns = 3, children, className }: DescriptionListProps) => (
  <dl className={mergeClasses(LISTS[columns], className)}>
    <Columns value={columns}>{children}</Columns>
  </dl>
);

export type DescriptionItemProps = {
  label: ReactNode;
  /** 文字、标签、链接都行。没有值时不传，会写“—”。编号这类要拿去别处用的，用 Copyable 包着 */
  children?: ReactNode;
  className?: string;
  /** content 是值 */
  classNames?: { label?: string; content?: string };
};

/** 描述列表的一项 DescriptionItem：名称和值 */
export function DescriptionItem({ label, children, className, classNames }: DescriptionItemProps) {
  const look = ITEMS[use(Columns)];
  return (
    <div className={mergeClasses("flex min-w-0 gap-3", look.item, className)}>
      <dt
        className={mergeClasses(
          "w-22 shrink-0 text-ui-md text-ui-text-secondary",
          look.label,
          classNames?.label,
        )}
      >
        {label}
      </dt>
      {/* 状态点、标签按基线对齐会把行撑高，所以靠上 */}
      <dd
        className={mergeClasses(
          "min-w-0 flex-1 text-ui-md break-words text-ui-text-primary *:align-top",
          classNames?.content,
        )}
      >
        {isEmpty(children) ? <span className="text-ui-text-tertiary">—</span> : children}
      </dd>
    </div>
  );
}

const isEmpty = (value: ReactNode) => value === null || value === undefined || value === "";

/** 复制好以后，图标换成勾停这么久 */
const DONE = 2000;

export type CopyableProps = {
  /** 复制的是什么，例如“编号” */
  label: string;
  /** 要复制的文字 */
  text: string;
  children: ReactNode;
};

/** 后面带一个复制。描述列表以外也能用，例如页头里的编号 */
export function Copyable({ label, text, children }: CopyableProps) {
  const value = useRef<HTMLSpanElement>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), DONE);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // 浏览器不让写剪贴板时，把文字选中，按一下快捷键就能复制
      if (value.current) getSelection()?.selectAllChildren(value.current);
    }
  };
  const Icon = copied ? Check : Copy;
  return (
    <span className="inline-flex max-w-full items-center gap-1">
      <span ref={value} className="min-w-0">
        {children}
      </span>
      <Tooltip label="复制">
        <button
          type="button"
          aria-label={`复制${label}`}
          onClick={copy}
          className={cx(
            "relative shrink-0 rounded-ui-xs transition-colors duration-ui-fast after:absolute after:-inset-1.5",
            copied
              ? "text-ui-success-text"
              : "text-ui-text-secondary hover:text-ui-text-primary active:text-ui-text-primary",
            focusOuter,
          )}
        >
          <Icon size={14} />
        </button>
      </Tooltip>
      <span role="status" className="sr-only">
        {copied && "已复制"}
      </span>
    </span>
  );
}
