"use client";

import { Check, Copy, X } from "lucide-react";
import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { cx, focusInner } from "@/components/ui/lib";

/** 一行里的一段。要高亮的写明是什么，颜色只有这几种 */
export type CodePart = string | { kind: keyof typeof COLORS; text: string };

export type CodeBlockProps = {
  /**
   * 一整段代码。要高亮时一行一行地传，由项目自己的工具在构建时切好：
   * [[{ kind: "keyword", text: "const " }, "total = 1"], …]
   */
  code: string | readonly (readonly CodePart[])[];
  /** 只用来排布，例如 my-6 */
  className?: string;
} & (
  | {
      variant?: "block";
      /** 写在标题栏里，例如 index.js，没有文件时写语言或“终端” */
      filename: string;
    }
  /** 一条命令，前面的 $ 不会被复制 */
  | { variant: "single"; filename?: undefined }
);

const COLORS = {
  keyword: "text-ui-brand-text",
  string: "text-ui-success-text",
  comment: "text-ui-text-tertiary",
} as const;

/** 代码块 CodeBlock：能一键复制，不自动换行，超出时横向滚动 */
export function CodeBlock({ code, variant = "block", filename, className }: CodeBlockProps) {
  const target = useRef<HTMLElement>(null);
  const lines = typeof code === "string" ? code.split("\n").map((line) => [line]) : code;
  const text = lines
    .map((line) => line.map((part) => (typeof part === "string" ? part : part.text)).join(""))
    .join("\n");
  const copy = <CopyButton text={text} target={target} />;

  if (variant === "single")
    return (
      <div
        className={cx(
          "flex min-h-12 min-w-0 items-center gap-3 rounded-ui-xl bg-ui-bg-surface px-4 shadow-ui-sm",
          className,
        )}
      >
        <span
          aria-hidden
          className="font-ui-mono text-ui-md leading-ui-relaxed text-ui-text-tertiary select-none"
        >
          $
        </span>
        <Scroller label="命令" className="flex-1 rounded-ui-xs">
          <code ref={target} className={font}>
            <Line parts={lines.flat()} />
          </code>
        </Scroller>
        {copy}
      </div>
    );
  return (
    <div
      className={cx(
        "min-w-0 overflow-hidden rounded-ui-2xl bg-ui-bg-surface shadow-ui-sm",
        className,
      )}
    >
      <div className="flex h-11 items-center justify-between gap-3 bg-ui-bg-sunken px-5">
        <span className="min-w-0 truncate font-ui-mono text-ui-sm text-ui-text-secondary">
          {filename}
        </span>
        {copy}
      </div>
      <Scroller label={`${filename} 的代码`} className="rounded-b-ui-2xl">
        <code className={cx("flex w-max min-w-full px-5 py-4", font)}>
          {/* 行号单独一列，选中代码时不会带上 */}
          <span aria-hidden className="w-8 shrink-0 text-ui-text-tertiary select-none">
            {lines.map((_, index) => `${index + 1}\n`)}
          </span>
          <span ref={target}>
            {lines.map((line, index) => (
              <Line key={index} parts={line} end={index < lines.length - 1} />
            ))}
          </span>
        </code>
      </Scroller>
    </div>
  );
}

const font = "font-ui-mono text-ui-md leading-ui-relaxed text-ui-text-primary [tab-size:2]";

const Line = ({ parts, end = false }: { parts: readonly CodePart[]; end?: boolean }) => (
  <>
    {parts.map((part, index) =>
      typeof part === "string" ? (
        part
      ) : (
        <span key={index} className={COLORS[part.kind]}>
          {part.text}
        </span>
      ),
    )}
    {end && "\n"}
  </>
);

/** 横向滚动的一块。真的放不下时才停一次 Tab，停住后用方向键滚 */
function Scroller({
  label,
  className,
  children,
}: {
  label: string;
  className: string;
  children: ReactNode;
}) {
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
  idle: { icon: Copy, label: "复制", spoken: "", color: "" },
  copied: { icon: Check, label: "已复制", spoken: "已复制", color: "text-ui-success-text" },
  failed: {
    icon: X,
    label: "复制失败",
    spoken: "复制失败，代码已经选中，请用快捷键复制",
    color: "text-ui-error-text",
  },
} as const;

function CopyButton({
  text,
  target,
}: {
  text: string;
  /** 显示代码的元素，复制不了时把它选中 */
  target: RefObject<HTMLElement | null>;
}) {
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

  const { icon: Icon, label, spoken, color } = RESULTS[result];
  return (
    <span className="relative -mr-2 shrink-0">
      <button
        type="button"
        onClick={() => void copy()}
        className={cx(
          "relative inline-flex min-h-8 items-center gap-1.5 rounded-ui-md px-2 text-ui-sm font-medium transition-colors duration-ui-fast pointer-coarse:before:absolute pointer-coarse:before:-inset-y-1.5 pointer-coarse:before:inset-x-0",
          color || "text-ui-text-secondary hover:text-ui-text-primary",
          focusInner,
        )}
      >
        <Icon aria-hidden size={16} className="shrink-0" />
        {label}
      </button>
      <span role="status" className="sr-only">
        {spoken}
      </span>
    </span>
  );
}
