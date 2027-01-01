"use client";

import { useState } from "react";
import { type CompareGroup, CompareTable } from "@ui/web/compare-table";
import { PricingCard, type PricingCardProps, PricingCards } from "../components/pricing-card";
import { SectionHeader } from "@ui/web/section-header";
import { SegmentedControl } from "@ui/web/segmented-control";
import { CallToAction, type CallToActionProps } from "./blocks/call-to-action";
import { PageTitle } from "./blocks/page-title";
import { type Plan, planColumn } from "./blocks/plan-column";
import { Questions, type QuestionsProps } from "./blocks/questions";
import { Section } from "./section";
import type { SiteBarProps } from "./site-bar";
import { SitePage } from "./site-page";

export type Period = {
  value: string;
  label: string;
  /** 这个周期的三档价格 */
  cards: readonly PricingCardProps[];
  /** 逐项对比最上面一行的价格，和价格卡对得上 */
  plans: readonly Plan[];
};

/** 官网 · 价格：切换付费周期时只变数字，卡片不跳。手机上推荐的一档排在最前面，对比表用分段控件切换方案 */
export function Pricing({
  header,
  periods,
  defaultPeriod,
  note,
  compare,
  questions,
  contact,
  action,
}: {
  header?: Partial<SiteBarProps>;
  periods: readonly Period[];
  defaultPeriod: string;
  /** 价格卡下面的补充：税费、发票、优惠 */
  note: string;
  compare: readonly CompareGroup[];
  questions: QuestionsProps["items"];
  contact: { label: string; href: string };
  action: CallToActionProps;
}) {
  const [value, setValue] = useState(defaultPeriod);
  const period = periods.find((item) => item.value === value) ?? periods[0];
  return (
    <SitePage header={header}>
      <PageTitle title="按人数付费，随时可以改" description="先免费用起来，人多了再升级。">
        <SegmentedControl
          label="付费周期"
          options={periods}
          value={value}
          onValueChange={setValue}
        />
      </PageTitle>
      <Section joined gap="gap-6">
        <h2 className="sr-only">方案和价格</h2>
        <PricingCards>
          {period?.cards.map((card) => (
            <PricingCard key={card.name} {...card} />
          ))}
        </PricingCards>
        <p className="text-center text-ui-md text-ui-text-secondary">{note}</p>
      </Section>
      {compare.length > 0 && (
        <Section joined gap="gap-6 ui-tablet:gap-10">
          <SectionHeader title="逐项对比" />
          <div className="w-full">
            <CompareTable
              label="逐项对比"
              columns={period?.plans.map(planColumn) ?? []}
              groups={compare}
            />
          </div>
        </Section>
      )}
      <Questions joined title="常见问题" items={questions} contact={contact} />
      <CallToAction {...action} />
    </SitePage>
  );
}
