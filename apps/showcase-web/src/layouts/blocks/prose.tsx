import type { ReactNode } from "react";
import { cx } from "@ui/web/lib";

const SIZES = {
  /** 文章：字大一些 */
  article:
    "ui-tablet:gap-6 [&>:is(p,ul,ol,h4,blockquote)]:text-ui-lg ui-tablet:[&>:is(p,ul,ol,h4,blockquote)]:text-ui-xl [&>h2]:text-ui-2xl ui-tablet:[&>h2]:text-ui-3xl [&>h3]:text-ui-xl ui-tablet:[&>h3]:text-ui-2xl",
  /** 文档、隐私政策和服务条款 */
  page: "[&>:is(p,ul,ol,h4,blockquote)]:text-ui-lg [&>h2]:text-ui-2xl [&>h3]:text-ui-xl",
} as const;

/** 只管最外面一层的标签和它们里面的文字，放进来的组件不受影响 */
const TAGS = cx(
  "[&>:is(p,ul,ol,blockquote)]:leading-ui-relaxed",
  // 标题。从目录跳过来时焦点会停在上面，不用画出来
  "[&>:is(h2,h3,h4)]:leading-ui-snug [&>:is(h2,h3,h4)]:outline-none [&>h2]:font-ui-bold [&>h2:not(:first-child)]:mt-4 [&>:is(h3,h4)]:font-ui-semibold",
  // 列表，一层套一层也一样。序号和圆点占 20，离文字 12
  "[&>:is(ul,ol)]:flex [&>:is(ul,ol)]:flex-col [&>:is(ul,ol)]:gap-3 [&>:is(ul,ol)]:pl-5 [&>ol]:list-decimal [&>ul]:list-disc",
  "[&>:is(ul,ol)_:is(ul,ol)]:mt-3 [&>:is(ul,ol)_:is(ul,ol)]:flex [&>:is(ul,ol)_:is(ul,ol)]:flex-col [&>:is(ul,ol)_:is(ul,ol)]:gap-3 [&>:is(ul,ol)_:is(ul,ol)]:pl-5 [&>:is(ul,ol)_ol]:list-decimal [&>:is(ul,ol)_ul]:list-disc",
  "[&>:is(ul,ol)_li]:pl-3 [&>:is(ul,ol)_li]:marker:text-ui-text-secondary [&>:is(ul,ol)_li>p+p]:mt-3",
  // 链接，和组件 Link 一样
  "[&>:is(p,ul,ol,h2,h3,h4,blockquote,table)_a]:rounded-ui-xs [&>:is(p,ul,ol,h2,h3,h4,blockquote,table)_a]:text-ui-brand-text [&>:is(p,ul,ol,h2,h3,h4,blockquote,table)_a]:underline [&>:is(p,ul,ol,h2,h3,h4,blockquote,table)_a]:underline-offset-4 [&>:is(p,ul,ol,h2,h3,h4,blockquote,table)_a]:outline-ui-border-focus [&>:is(p,ul,ol,h2,h3,h4,blockquote,table)_a:hover]:decoration-2",
  // 没写出处的引用。写明是谁说的，用组件 Quote
  "[&>blockquote]:flex [&>blockquote]:flex-col [&>blockquote]:gap-3 [&>blockquote]:border-l-4 [&>blockquote]:border-ui-border-selected [&>blockquote]:py-1 [&>blockquote]:pl-5",
  // 代码。要文件名、行号和复制，用组件 CodeBlock
  "[&>:is(p,ul,ol,table)_code]:rounded-ui-xs [&>:is(p,ul,ol,table)_code]:bg-ui-bg-sunken [&>:is(p,ul,ol,table)_code]:px-1",
  "[&>pre]:max-w-full [&>pre]:overflow-x-auto [&>pre]:rounded-ui-2xl [&>pre]:bg-ui-bg-sunken [&>pre]:p-5 [&>pre]:text-ui-md [&>pre]:leading-ui-relaxed",
  // 列少的表格。列多、手机上要换成卡片的，用组件 Table
  "[&>table]:w-full [&>table]:text-ui-md [&>table_:is(th,td)]:border-b [&>table_:is(th,td)]:border-ui-border-subtle [&>table_:is(th,td)]:py-3 [&>table_:is(th,td)]:pr-4 [&>table_:is(th,td)]:text-left [&>table_th]:font-ui-medium [&>table_th]:text-ui-text-secondary",
  "[&>hr]:border-ui-border-subtle [&>img]:rounded-ui-2xl [&>:is(p,figure)>img]:rounded-ui-2xl",
);

/**
 * 正文：里面直接写 <h2>、<p>、<ul> 这些标签，样子由这里给，MDX 出来的不用改。标题要写 id，页内目录和分享的链接用它。
 * 提示块、写明出处的引用、带复制的代码、列多的表格和带图注的图片，放对应的组件
 */
export const Prose = ({
  size,
  ...content
}: {
  size: keyof typeof SIZES;
} & (
  | {
      /** 只认最外面一层，不要再包一层 <div> */
      children: ReactNode;
      html?: undefined;
    }
  | {
      /** 后台富文本给的一段 HTML。要先在服务端去掉脚本这类不安全的内容 */
      html: string;
      children?: undefined;
    }
)) => {
  const className = cx(
    "flex min-w-0 flex-col gap-5 wrap-anywhere text-ui-text-primary",
    TAGS,
    SIZES[size],
  );
  if (content.html !== undefined)
    return <div className={className} dangerouslySetInnerHTML={{ __html: content.html }} />;
  return <div className={className}>{content.children}</div>;
};
