import type { ReactNode } from "react";
import { CheckItem } from "@/components/ui/check-item";
import { FeatureCard } from "@/components/ui/feature-card";
import { cx } from "@/components/ui/lib";
import { Link } from "@/components/ui/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { Panel, Section } from "../section";

export type Feature = { icon: ReactNode; title: string; description: string };

/** 功能介绍 · 卡片：桌面三列，平板两列，手机一条一行并且只留前四条 */
export function FeatureGrid({
  title,
  description,
  items,
  joined,
  showAll = false,
}: {
  title: string;
  description: string;
  items: readonly Feature[];
  joined?: boolean;
  /** 手机上也全部显示，用在专门讲功能的页面 */
  showAll?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <Section joined={joined}>
      <SectionHeading title={title} description={description} />
      <Panel>
        <ul className="flex flex-col gap-5 ui-tablet:grid ui-tablet:grid-cols-2 ui-tablet:gap-10 ui-desktop:grid-cols-3 ui-desktop:gap-12">
          {items.map((item) => (
            <li
              key={item.title}
              className={cx(
                "border-ui-border-subtle max-ui-tablet:not-first:border-t max-ui-tablet:not-first:pt-5",
                !showAll && "max-ui-tablet:nth-[n+5]:hidden",
              )}
            >
              <FeatureCard variant="plain" {...item} />
            </li>
          ))}
        </ul>
      </Panel>
    </Section>
  );
}

/** 三条并列的说明，不放面板，直接排在页面底色上，例如“我们看重的三件事” */
export function PlainFeatures({ title, items }: { title: string; items: readonly Feature[] }) {
  if (items.length === 0) return null;
  return (
    <Section joined>
      <SectionHeading title={title} />
      <ul className="grid w-full gap-8 ui-tablet:grid-cols-2 ui-tablet:gap-6 ui-desktop:grid-cols-3">
        {items.map((item) => (
          <li key={item.title}>
            <FeatureCard variant="plain" stacked {...item} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** 功能介绍 · 左右图文：桌面左右排，几段连着放时图片左右交替；平板和手机先文后图 */
export function FeatureSplit({
  id,
  title,
  description,
  points,
  link,
  imageFirst = false,
  joined,
  className,
  children,
}: {
  id?: string;
  title: string;
  description: string;
  points: readonly string[];
  link: { label: string; href: string };
  /** 桌面上图片在左边 */
  imageFirst?: boolean;
  joined?: boolean;
  /** 只用来排布，例如紧跟着页面标题时留白小一些 */
  className?: string;
  /** 配图，放在浅灰底正中 */
  children: ReactNode;
}) {
  return (
    <Section id={id} label={id && title} joined={joined} className={className}>
      <div className="flex w-full flex-col gap-6 ui-tablet:gap-8 ui-desktop:flex-row ui-desktop:items-center ui-desktop:justify-between ui-desktop:gap-20">
        <div
          className={cx(
            "flex flex-col items-start gap-5 ui-tablet:gap-6 ui-desktop:w-125",
            imageFirst && "ui-desktop:order-2",
          )}
        >
          <SectionHeading align="start" title={title} description={description} />
          <ul className="flex flex-col gap-3">
            {points.map((point) => (
              <CheckItem key={point}>{point}</CheckItem>
            ))}
          </ul>
          <Link variant="arrow" href={link.href}>
            {link.label}
          </Link>
        </div>
        <div className="flex min-h-80 w-full items-center justify-center rounded-ui-3xl bg-ui-bg-sunken p-4 ui-tablet:min-h-110 ui-tablet:p-8 ui-desktop:w-150">
          {children}
        </div>
      </div>
    </Section>
  );
}
