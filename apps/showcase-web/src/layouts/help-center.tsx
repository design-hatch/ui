import { Button } from "@/components/ui/button";
import { FeatureCard } from "@/components/ui/feature-card";
import { Link } from "@/components/ui/link";
import { SectionHeading } from "@/components/ui/section-heading";
import type { SiteHeaderProps } from "@/components/ui/site-header";
import { ActionPanel } from "./blocks/action-panel";
import type { Feature } from "./blocks/features";
import { PageTitle } from "./blocks/page-title";
import { Questions } from "./blocks/questions";
import { SearchForm, type SearchFormProps } from "./search-form";
import { Section } from "./section";
import { SitePage } from "./site-page";

export type HelpCenterProps = {
  header?: Partial<SiteHeaderProps>;
  search: SearchFormProps;
  /** 常搜的几个词 */
  popular: readonly { label: string; href: string }[];
  topics: readonly (Feature & { href: string })[];
  questions: readonly { question: string; answer: string }[];
  /** 找到人的办法。description 写清几点有人、多久能回复 */
  support: { description: string; chatHref: string; mailHref: string };
};

/** 内容 · 帮助中心：搜索在最显眼的位置，下面是主题和常见问题，最后给出找到人的办法 */
export function HelpCenter({
  header,
  search,
  popular,
  topics,
  questions,
  support,
}: HelpCenterProps) {
  return (
    <SitePage header={header}>
      <PageTitle title="有什么可以帮你">
        <div className="flex w-full max-w-180 flex-col items-center gap-6 ui-tablet:gap-8">
          <SearchForm {...search} placeholder="搜索问题" example="例如“怎么重设密码”" />
          {popular.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-ui-lg">
              <span id="popular" className="text-ui-md text-ui-text-secondary">
                常搜
              </span>
              <ul aria-labelledby="popular" className="contents">
                {popular.map(({ label, href }) => (
                  <li key={label}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </PageTitle>
      <Section joined className="pt-6 ui-desktop:pt-8">
        <SectionHeading title="按主题找" />
        <ul className="grid w-full gap-3 ui-tablet:grid-cols-2 ui-tablet:gap-6 ui-desktop:grid-cols-3">
          {topics.map((topic) => (
            <li key={topic.href} className="flex min-w-0 *:w-full">
              <FeatureCard {...topic} linkLabel={null} />
            </li>
          ))}
        </ul>
      </Section>
      <Questions joined title="常见问题" items={questions} />
      <ActionPanel title="还是没解决？" description={support.description}>
        <div className="flex shrink-0 flex-col gap-3 ui-tablet:flex-row">
          <Button href={support.chatHref}>在线咨询</Button>
          <Button href={support.mailHref} variant="secondary">
            写邮件
          </Button>
        </div>
      </ActionPanel>
    </SitePage>
  );
}
