import { Button } from "@/components/ui/button";
import { ContentCard, type ContentCardProps } from "@/components/ui/content-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { Section } from "../section";

/** 案例：一次放三个不同行业的，标题写结果。桌面三列；平板和手机横向滑动，露出下一张的边缘 */
export function Cases({
  title,
  description,
  items,
  more,
}: {
  title: string;
  description: string;
  items: readonly ContentCardProps[];
  more: { label: string; href: string };
}) {
  return (
    <Section>
      <SectionHeading title={title} description={description} />
      {/* 往两边和上下多留一些，卡片的影子和焦点描边才不会被裁掉 */}
      <ul className="-mx-4 -my-6 flex snap-x scroll-px-4 gap-3 self-stretch overflow-x-auto overscroll-x-contain px-4 py-6 [scrollbar-width:none] ui-tablet:-mx-8 ui-tablet:scroll-px-8 ui-tablet:gap-6 ui-tablet:px-8 ui-desktop:mx-0 ui-desktop:grid ui-desktop:grid-cols-3 ui-desktop:overflow-visible ui-desktop:px-0">
        {items.map((item) => (
          <li
            key={item.href}
            className="flex w-75 shrink-0 snap-start *:w-full ui-tablet:w-[42%] ui-desktop:w-auto"
          >
            <ContentCard {...item} />
          </li>
        ))}
      </ul>
      <Button href={more.href} variant="elevated" className="w-full ui-tablet:w-auto">
        {more.label}
      </Button>
    </Section>
  );
}
