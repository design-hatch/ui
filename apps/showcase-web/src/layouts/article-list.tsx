import { Inbox } from "lucide-react";
import { Button } from "@ui/web/button";
import { Chip, ChipGroup } from "@ui/web/chip";
import { cx } from "@ui/web/lib";
import { PageState } from "@ui/web/page-state";
import { Pagination } from "@ui/web/pagination";
import type { SiteHeaderProps } from "@ui/web/site-header";
import { ArticleCard, type ArticleSummary } from "./blocks/article-card";
import { PageTitle } from "./blocks/page-title";
import { SubscribePanel, type SubscribePanelProps } from "./blocks/subscribe-form";
import { Section } from "./section";
import { SitePage } from "./site-page";

export type ArticleListProps = {
  header?: Partial<SiteHeaderProps>;
  /** 第一个是“全部”。选中哪一类写在网址里，方便分享和返回 */
  categories: readonly { label: string; href: string; selected?: boolean }[];
  /** 这一页的文章，从新到旧 */
  articles: readonly ArticleSummary[];
  /** 从 1 开始 */
  page: number;
  pageCount: number;
  /** 每一页的网址，要带上选中的分类 */
  pageHref: (page: number) => string;
  subscribe: SubscribePanelProps;
};

/** 内容 · 文章列表：最新的一篇放大，其余平板两列、桌面三列；手机一列，不放大 */
export function ArticleList({
  header,
  categories,
  articles,
  page,
  pageCount,
  pageHref,
  subscribe,
}: ArticleListProps) {
  // 往后翻以后，第一篇不再是最新的
  const newest = page === 1;
  return (
    <SitePage header={header}>
      <PageTitle title="写给团队的文章" description="怎么开会、怎么分工、怎么把事情写清楚。">
        <ChipGroup label="按分类筛选" centered className="w-full">
          {categories.map(({ label, href, selected }) => (
            <Chip key={label} href={href} selected={selected}>
              {label}
            </Chip>
          ))}
        </ChipGroup>
      </PageTitle>
      <Section joined label="文章" gap="gap-6 ui-desktop:gap-8">
        {articles.length > 0 ? (
          <ul className="grid w-full gap-4 ui-tablet:grid-cols-2 ui-tablet:gap-6 ui-desktop:grid-cols-3">
            {articles.map((article, index) => {
              const featured = newest && index === 0;
              return (
                <li
                  key={article.href}
                  className={cx(
                    "flex min-w-0 *:w-full",
                    featured && "ui-tablet:col-span-full ui-desktop:mb-2",
                  )}
                >
                  <ArticleCard article={article} featured={featured} level={2} />
                </li>
              );
            })}
          </ul>
        ) : (
          <PageState
            icon={<Inbox />}
            level={2}
            {...(newest
              ? {
                  title: "这里还没有文章",
                  message: "换一类看看，或者从最新的开始读。",
                  actions: categories[0] && <Button href={categories[0].href}>看全部文章</Button>,
                }
              : {
                  title: "没有这一页",
                  message: "后面没有更多文章了。",
                  actions: <Button href={pageHref(1)}>回到第一页</Button>,
                })}
            className="py-10"
          />
        )}
        <Pagination page={page} pageCount={pageCount} href={pageHref} />
      </Section>
      <SubscribePanel {...subscribe} />
    </SitePage>
  );
}
