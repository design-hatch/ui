import type { SiteHeaderProps } from "@/components/ui/site-header";
import { Timeline, type TimelineItem } from "@/components/ui/timeline";
import { MoreButton } from "./blocks/more-button";
import { PageTitle } from "./blocks/page-title";
import { SubscribeForm, type SubscribeFormProps } from "./blocks/subscribe-form";
import { Section } from "./section";
import { SitePage } from "./site-page";
import type { Submit } from "./use-submit";

export type ChangelogProps = {
  header?: Partial<SiteHeaderProps>;
  /** 从新到旧。标签写是新功能还是改进，说明里写清哪些套餐能用 */
  items: readonly TimelineItem[];
  /** 还有没有更早的 */
  more: boolean;
  /**
   * 去取更早的，接在 items 后面再结束。items 要存在状态里，
   * 所以服务端取好第一批以后，由一个写了 "use client" 的组件包着这一页
   */
  onMore: Submit;
  subscribe: SubscribeFormProps;
};

/** 内容 · 更新日志：按时间倒着排，直接排在页面底色上 */
export const Changelog = ({ header, items, more, onMore, subscribe }: ChangelogProps) => (
  <SitePage header={header}>
    <PageTitle title="更新日志" description="每次改了什么，都写在这里。">
      <div className="w-full max-w-110">
        <SubscribeForm {...subscribe} />
      </div>
    </PageTitle>
    <Section
      joined
      label="全部更新"
      gap="gap-4 ui-tablet:gap-6"
      className="pt-4 ui-tablet:pt-6 ui-desktop:pt-8"
    >
      <Timeline items={items} level={2} className="w-full max-w-200" />
      <MoreButton label="看更早的更新" more={more} onMore={onMore} />
    </Section>
  </SitePage>
);
