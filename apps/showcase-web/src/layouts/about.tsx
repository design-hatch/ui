import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import type { SiteHeaderProps } from "@/components/ui/site-header";
import { TeamMember, type TeamMemberProps } from "@/components/ui/team-member";
import { ActionPanel } from "./blocks/action-panel";
import { type Feature, PlainFeatures } from "./blocks/features";
import { PageTitle } from "./blocks/page-title";
import { Section } from "./section";
import { SitePage } from "./site-page";

/** 官网 · 关于：先说一句做什么，再讲为什么做，然后是人和做事的方式 */
export function About({
  header,
  photo,
  story,
  values,
  team,
  jobs,
}: {
  header?: Partial<SiteHeaderProps>;
  /** 团队合影，写好的 <Image ratio="fill">，高度由这里定 */
  photo: ReactNode;
  /** 一段一条 */
  story: readonly string[];
  values: readonly Feature[];
  team: readonly TeamMemberProps[];
  jobs: { label: string; href: string };
}) {
  return (
    <SitePage header={header}>
      <PageTitle
        title={
          <>
            让好好协作
            <br className="ui-tablet:hidden" />
            变成平常事
          </>
        }
        description="我们是一支 40 人的小团队，2021 年开始做这件事。"
      />
      <Section joined label="我们的合影">
        <div className="flex h-50 w-full ui-tablet:h-90 ui-desktop:h-130">{photo}</div>
      </Section>
      <Section joined>
        <div className="flex w-full flex-col gap-5 ui-desktop:flex-row ui-desktop:justify-between ui-desktop:gap-20">
          <SectionHeading align="start" title="为什么做这件事" className="ui-desktop:max-w-100" />
          <div className="flex flex-col gap-5 text-ui-lg leading-ui-relaxed text-pretty text-ui-text-secondary ui-desktop:w-170">
            {story.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </Section>
      <PlainFeatures title="我们看重的三件事" items={values} />
      <Section joined>
        <SectionHeading title="认识一下我们" />
        <ul className="grid w-full grid-cols-2 gap-x-3 gap-y-6 ui-tablet:gap-6 ui-desktop:grid-cols-4">
          {team.map((member) => (
            <li key={member.name}>
              <TeamMember {...member} />
            </li>
          ))}
        </ul>
      </Section>
      <ActionPanel title="想一起做？" description="产品、工程和客户成功都在招人，可以远程。">
        <Button href={jobs.href} variant="secondary" className="shrink-0">
          {jobs.label}
        </Button>
      </ActionPanel>
    </SitePage>
  );
}
