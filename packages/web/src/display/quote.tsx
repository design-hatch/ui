import { Quote as QuoteIcon } from "lucide-react";
import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";

export type QuoteProps = {
  /** inline 是正文里引别人的话，featured 在一节里强调一句话 */
  variant?: "inline" | "featured";
  /** 照原话写 */
  children: ReactNode;
  /** 说话的人和身份，例如“周宁，项目经理”。没有出处的观点直接写进正文，不用它 */
  source: ReactNode;
  /** 例如 my-6 */
  className?: string;
  classNames?: {
    /** 引的那句话：字号、行高 */
    content?: string;
    source?: string;
  };
};

/** 引用 Quote：正文里引别人的话，写明是谁说的 */
export function Quote({ variant = "inline", children, source, className, classNames }: QuoteProps) {
  const featured = variant === "featured";
  return (
    <figure
      className={mergeClasses(
        "flex flex-col",
        featured
          ? "items-center gap-5 py-8 text-center"
          : "gap-3 border-l-4 border-ui-border-selected py-1 pl-5",
        className,
      )}
    >
      {featured && <QuoteIcon aria-hidden size={32} className="shrink-0 text-ui-brand-text" />}
      <blockquote
        className={mergeClasses(
          "text-ui-text-primary",
          featured ? "text-ui-4xl leading-ui-snug font-ui-bold" : "text-ui-xl leading-ui-relaxed",
          classNames?.content,
        )}
      >
        {children}
      </blockquote>
      <figcaption className={mergeClasses("text-ui-md text-ui-text-secondary", classNames?.source)}>
        {source}
      </figcaption>
    </figure>
  );
}
