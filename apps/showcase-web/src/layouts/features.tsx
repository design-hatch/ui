import type { ReactNode } from "react";
import type { SiteHeaderProps } from "@/components/ui/site-header";
import { Tabs } from "@/components/ui/tabs";
import { CallToAction } from "./blocks/call-to-action";
import { type Feature, FeatureGrid, FeatureSplit } from "./blocks/features";
import { PageTitle } from "./blocks/page-title";
import { SitePage } from "./site-page";

export type MainFeature = {
  /** 写进网址的名字，例如 editing，从菜单和别的页面能直接跳到这一段 */
  id: string;
  /** 标签页上的短名字 */
  label: string;
  title: string;
  description: string;
  points: readonly string[];
  link: { label: string; href: string };
  /** 配图，用组件拼一个小场景 */
  scene: ReactNode;
};

/** 官网 · 功能：开头的标签页跳到对应的一段，不切换页面。重点功能一段一个，其余收进“还有这些” */
export function Features({
  header,
  main,
  others,
  action,
}: {
  header?: Partial<SiteHeaderProps>;
  main: readonly MainFeature[];
  others: readonly Feature[];
  action: { label: string; href: string; note: string };
}) {
  return (
    <SitePage header={header}>
      <PageTitle
        title={
          <>
            从写下来到做完<span className="max-ui-tablet:hidden">，</span>
            <br className="ui-tablet:hidden" />
            都在一处
          </>
        }
        description="讨论、安排和跟进用同一份内容，不用来回抄。"
      >
        <Tabs
          label="功能"
          variant="pill"
          centered
          className="max-w-full"
          links={main.map(({ id, label }) => ({ href: `#${id}`, label }))}
        />
      </PageTitle>
      {main.map(({ id, label, scene, ...texts }, index) => (
        <FeatureSplit
          key={id}
          id={id}
          joined
          imageFirst={index % 2 === 1}
          className={index === 0 ? "pt-6 ui-tablet:pt-8" : undefined}
          {...texts}
        >
          {scene}
        </FeatureSplit>
      ))}
      <FeatureGrid title="还有这些" description="小功能，用惯了就离不开。" items={others} />
      <CallToAction
        title={
          <>
            今天就把下一次
            <br className="ui-tablet:hidden" />
            会议写成文档
          </>
        }
        description={action.note}
        action={action}
      />
    </SitePage>
  );
}
