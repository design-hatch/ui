"use client";

import { Check, Copy, X } from "lucide-react";
import { Fragment, type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { cx, focusInner, mergeClasses } from "../common/lib.ts";

/** 一行里的一段。要高亮的写明是什么，颜色只有这几种 */
export type CodePart = string | { kind: keyof typeof COLORS; text: string };

export type CodeBlockProps = {
  /**
   * 一整段代码。要高亮时一行一行地传，由项目自己的工具在构建时切好：
   * [[{ kind: "keyword", text: "const " }, "total = 1"], …]。
   * 末尾的空行会去掉：复制出来不带换行，粘进终端不会直接执行
   */
  code: string | readonly (readonly CodePart[])[];
  copyLabel?: string;
  /** 复制好以后换成的字，留 2 秒 */
  copiedLabel?: string;
  failedLabel?: string;
  /** 例如 my-6 */
  className?: string;
  classNames?: {
    /** 标题栏 */
    header?: string;
    /** 代码：字号、留白，要限制高度时写 max-h-100 */
    content?: string;
  };
} & (
  | {
      variant?: "block";
      /** 写在标题栏里，例如 index.js，没有文件时写语言或“终端” */
      filename: string;
    }
  /** 一条命令，前面的 $ 不会被复制。写了几行就显示几行 */
  | { variant: "single"; filename?: undefined }
);

const COLORS = {
  keyword: "text-ui-brand-text",
  string: "text-ui-success-text",
  comment: "text-ui-text-tertiary",
} as const;

/** 代码块 CodeBlock：能一键复制，不自动换行，超出时横向滚动 */
export function CodeBlock({
  code,
  variant = "block",
  filename,
  copyLabel = "复制",
  copiedLabel = "已复制",
  failedLabel = "复制失败",
  className,
  classNames,
}: CodeBlockProps) {
  const target = useRef<HTMLElement>(null);
  const lines = toLines(code);
  const text = lines.map(textOf).join("\n");
  const copy = (
    <CopyButton
      text={text}
      target={target}
      labels={{ idle: copyLabel, copied: copiedLabel, failed: failedLabel }}
    />
  );

  if (variant === "single")
    return (
      <div
        className={mergeClasses(
          "flex min-h-12 min-w-0 items-center gap-3 rounded-ui-xl ground-ui-surface bg-ui-bg-surface px-4 py-2 shadow-ui-sm forced-colors:border",
          className,
        )}
      >
        <span
          aria-hidden
          className="font-ui-mono text-ui-md leading-ui-relaxed whitespace-pre text-ui-text-tertiary select-none"
        >
          {/* 和代码一样多行，$ 对着第一行 */}
          {`$${"\n".repeat(lines.length)}`}
        </span>
        <Scroller
          label="命令"
          className={mergeClasses("flex-1 rounded-ui-xs", classNames?.content)}
        >
          <code ref={target} className={cx("block w-max min-w-full", font)}>
            <Lines lines={lines} />
          </code>
        </Scroller>
        {copy}
      </div>
    );
  return (
    <div
      className={mergeClasses(
        "min-w-0 overflow-hidden rounded-ui-2xl ground-ui-surface bg-ui-bg-surface shadow-ui-sm forced-colors:border",
        className,
      )}
    >
      <div
        className={mergeClasses(
          "flex h-11 items-center justify-between gap-3 bg-ui-bg-sunken px-5 forced-colors:border-b",
          classNames?.header,
        )}
      >
        <span className="min-w-0 truncate font-ui-mono text-ui-sm text-ui-text-secondary">
          {filename}
        </span>
        {copy}
      </div>
      <Scroller
        label={`${filename} 的代码`}
        className={mergeClasses("rounded-b-ui-2xl", classNames?.content)}
      >
        <code className={cx("flex w-max min-w-full px-5 py-4", font)}>
          {/* 行号单独一列，选中代码时不会带上 */}
          <span aria-hidden className="w-8 shrink-0 text-ui-text-tertiary select-none">
            {lines.map((_, index) => `${index + 1}\n`)}
          </span>
          <span ref={target}>
            <Lines lines={lines} />
          </span>
        </code>
      </Scroller>
    </div>
  );
}

const font = "font-ui-mono text-ui-md leading-ui-relaxed text-ui-text-primary [tab-size:2]";

const Lines = ({ lines }: { lines: readonly (readonly CodePart[])[] }) =>
  lines.map((line, index) => (
    <Fragment key={index}>
      {line.map((part, at) =>
        typeof part === "string" ? (
          part
        ) : (
          <span key={at} className={COLORS[part.kind]}>
            {part.text}
          </span>
        ),
      )}
      {index < lines.length - 1 && "\n"}
    </Fragment>
  ));

const textOf = (line: readonly CodePart[]) =>
  line.map((part) => (typeof part === "string" ? part : part.text)).join("");

/** 一行一项，每一项里没有换行，最后没有空行 */
function toLines(code: CodeBlockProps["code"]): readonly (readonly CodePart[])[] {
  const lines =
    typeof code === "string"
      ? code.split(NEWLINE).map((line) => [line])
      : code.map((line) =>
          line.map((part) =>
            typeof part === "string"
              ? part.replaceAll(NEWLINE, "")
              : { ...part, text: part.text.replaceAll(NEWLINE, "") },
          ),
        );
  const last = lines.findLastIndex((line) => textOf(line).trim() !== "");
  return lines.slice(0, last + 1);
}

/** Windows 的文件用 \r\n 换行 */
const NEWLINE = /\r\n?|\n/g;

type ScrollerProps = {
  label: string;
  className: string;
  children: ReactNode;
};

/** 横向滚动的一块。真的放不下时才停一次 Tab，停住后用方向键滚 */
function Scroller({ label, className, children }: ScrollerProps) {
  const box = useRef<HTMLPreElement>(null);
  const [over, setOver] = useState(true);
  useEffect(() => {
    const own = box.current;
    if (!own) return;
    const observer = new ResizeObserver(() => setOver(own.scrollWidth > own.clientWidth));
    observer.observe(own);
    for (const child of own.children) observer.observe(child);
    return () => observer.disconnect();
  }, []);
  return (
    <pre
      ref={box}
      {...(over && { tabIndex: 0, role: "group", "aria-label": label })}
      className={cx("relative min-w-0 overflow-x-auto overscroll-x-contain", focusInner, className)}
    >
      {children}
    </pre>
  );
}

/** 对勾留 2 秒 */
const DONE = 2000;

const RESULTS = {
  idle: { icon: Copy, spoken: "", color: "" },
  copied: { icon: Check, spoken: "已复制", color: "text-ui-success-text" },
  failed: {
    icon: X,
    spoken: "复制失败，代码已经选中，请用快捷键复制",
    color: "text-ui-error-text",
  },
} as const;

type CopyButtonProps = {
  text: string;
  /** 显示代码的元素，复制不了时把它选中 */
  target: RefObject<HTMLElement | null>;
  labels: Record<keyof typeof RESULTS, string>;
};

function CopyButton({ text, target, labels }: CopyButtonProps) {
  const [result, setResult] = useState<keyof typeof RESULTS>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    let done: "copied" | "failed" = "copied";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // 浏览器不给权限，或者网页不是 https：选中代码，按一下快捷键就能复制
      if (target.current) getSelection()?.selectAllChildren(target.current);
      done = "failed";
    }
    setResult(done);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setResult("idle"), DONE);
  };

  const { icon: Icon, spoken, color } = RESULTS[result];
  return (
    <span className="relative -mr-2 shrink-0">
      <button
        type="button"
        onClick={() => void copy()}
        className={cx(
          "relative inline-flex min-h-ui-control-sm items-center gap-1.5 rounded-ui-md px-2 text-ui-sm font-ui-medium transition-colors duration-ui-fast pointer-coarse:before:absolute pointer-coarse:before:-inset-y-1.5 pointer-coarse:before:inset-x-0",
          color || "text-ui-text-secondary hover:text-ui-text-primary",
          focusInner,
        )}
      >
        <Icon aria-hidden size={16} className="shrink-0" />
        {labels[result]}
      </button>
      <span role="status" className="sr-only">
        {spoken}
      </span>
    </span>
  );
}
