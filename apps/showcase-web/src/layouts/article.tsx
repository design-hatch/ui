import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Image } from "@/components/ui/image";
import { cx, pageWidth } from "@/components/ui/lib";
import { PrevNext, type PrevNextProps } from "@/components/ui/prev-next";
import { SectionHeading } from "@/components/ui/section-heading";
import type { SiteHeaderProps } from "@/components/ui/site-header";
import { Tag } from "@/components/ui/tag";
import type { TocItem } from "@/components/ui/toc";
import { ArticleCard, type ArticleSummary } from "./blocks/article-card";
import { Prose } from "./blocks/prose";
import { ReadingColumns, ReadingPanel } from "./blocks/reading";
import { SubscribePanel, type SubscribePanelProps } from "./blocks/subscribe-form";
import { Section } from "./section";
import { SitePage } from "./site-page";

export type ArticleData = {
  title: string;
  category: string;
  author: string;
  /** 已经排好格式的日期，带上年份，例如“2026年12月18日” */
  date: string;
  /** 同一天，写给搜索引擎，例如 2026-12-18 */
  dateTime: string;
  /** 大约几分钟读完 */
  minutes: number;
  /** 写好的图片，要写替代文字 */
  image: ReactNode;
  /** 页内目录，id 和正文里的标题一致 */
  toc: readonly TocItem[];
  /** 正文，写法见 Prose */
  body: ReactNode;
};

export type ArticleProps = {
  header?: Partial<SiteHeaderProps>;
  article: ArticleData;
  /** 返回哪里，例如“全部文章” */
  list: { label: string; href: string };
  prev?: PrevNextProps["prev"];
  next?: PrevNextProps["next"];
  /** 相关文章，放三篇。平板和手机只留前两篇 */
  related: readonly ArticleSummary[];
  subscribe: SubscribePanelProps;
};

/** 内容 · 文章详情：标题、署名和正文放在一张白色面板里，读完给上下篇和相关文章 */
export function Article({
  header,
  article: { title, category, author, date, dateTime, minutes, image, toc, body },
  list,
  prev,
  next,
  related,
  subscribe,
}: ArticleProps) {
  return (
    <SitePage header={{ tone: "solid", ...header }}>
      <ReadingPanel className="pb-4 ui-tablet:pb-6">
        <div className="flex flex-col items-center gap-6 ui-tablet:gap-10">
          {/* 桌面上和下面三列里的正文一样宽，左边才对得齐 */}
          <header className="flex w-full max-w-180 flex-col items-start gap-4 ui-tablet:gap-6 ui-desktop:max-w-[min(45rem,100%-26rem)]">
            <Breadcrumb variant="back" items={[list, { label: title }]} />
            <Tag tone="brand">{category}</Tag>
            <h1 className="text-ui-4xl leading-ui-snug font-bold wrap-anywhere text-ui-text-primary ui-tablet:text-ui-5xl">
              {title}
            </h1>
            <div className="flex items-center gap-3">
              <Avatar name={author} />
              <div className="flex min-w-0 flex-col">
                <span className="text-ui-md font-semibold text-ui-text-primary">{author}</span>
                <span className="text-ui-sm text-ui-text-secondary">
                  <time dateTime={dateTime}>{date}</time> · 读完约 {minutes} 分钟
                </span>
              </div>
            </div>
          </header>
          <Image className="max-w-240">{image}</Image>
        </div>
        <ReadingColumns toc={toc}>
          <Prose size="article">{body}</Prose>
        </ReadingColumns>
      </ReadingPanel>
      {(prev || next) && (
        <PrevNext
          prev={prev}
          next={next}
          className={cx(pageWidth, "pb-12 ui-tablet:pb-16 ui-desktop:pb-20")}
        />
      )}
      {related.length > 0 && (
        <Section joined>
          <SectionHeading title="接着看" />
          <ul className="grid w-full gap-4 ui-tablet:grid-cols-2 ui-tablet:gap-6 ui-desktop:grid-cols-3">
            {related.map((one) => (
              <li key={one.href} className="flex min-w-0 *:w-full max-ui-desktop:nth-[n+3]:hidden">
                <ArticleCard article={one} level={3} />
              </li>
            ))}
          </ul>
        </Section>
      )}
      <SubscribePanel {...subscribe} />
    </SitePage>
  );
}
