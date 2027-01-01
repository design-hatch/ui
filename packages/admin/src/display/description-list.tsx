"use client";

import { Check, Copy } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";
import { Tooltip } from "../feedback/tooltip.tsx";

export type DescriptionItem = {
  label: string;
  /** 没有值时不传，会写“—” */
  value?: ReactNode;
  /** 编号、链接这类要拿去别处用的，传要复制的文字，后面多一个复制 */
  copy?: string;
};

export type DescriptionListProps = {
  items: readonly DescriptionItem[];
  /** 2 和 3 列名称在上，1 列名称在左，放在抽屉这类窄的地方。手机上都排成 1 列 */
  columns?: 1 | 2 | 3;
  className?: string;
};

const COLUMNS = {
  1: "gap-y-3",
  2: "gap-y-3 md:grid-cols-2 md:gap-x-6 md:gap-y-5",
  3: "gap-y-3 md:grid-cols-3 md:gap-x-6 md:gap-y-5",
} as const;

/** 描述列表 DescriptionList：成组写出只读的信息。能改的用表单 */
export function DescriptionList({ items, columns = 3, className }: DescriptionListProps) {
  const aside = columns === 1;
  return (
    <dl className={mergeClasses("grid grid-cols-1", COLUMNS[columns], className)}>
      {items.map(({ label, value, copy }) => (
        <div key={label} className={cx("flex min-w-0 gap-3", !aside && "md:flex-col md:gap-1")}>
          <dt
            className={cx(
              "w-22 shrink-0 text-ui-md text-ui-text-secondary",
              !aside && "md:w-auto md:text-ui-sm",
            )}
          >
            {label}
          </dt>
          {/* 状态点、标签按基线对齐会把行撑高，所以靠上 */}
          <dd className="min-w-0 flex-1 text-ui-md break-words text-ui-text-primary *:align-top">
            {isEmpty(value) ? (
              <span className="text-ui-text-tertiary">—</span>
            ) : copy === undefined ? (
              value
            ) : (
              <Copyable label={label} text={copy}>
                {value}
              </Copyable>
            )}
          </dd>
        </div>
      ))}
    </dl>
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
