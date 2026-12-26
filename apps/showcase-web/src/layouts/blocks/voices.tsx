import type { ReactNode } from "react";
import { SectionHeading } from "@/components/ui/section-heading";
import { Testimonial } from "@/components/ui/testimonial";
import { Panel, Section } from "../section";

export type Voice = { quote: string; name: string; role: string; avatar?: string };

/** 评价：桌面有一条带照片的和三条短的，平板和手机只留两条短的 */
export function Voices({
  title,
  featured,
  items,
}: {
  title: string;
  featured: Voice & { image: ReactNode };
  items: readonly Voice[];
}) {
  return (
    <Section gap="gap-8 ui-tablet:gap-6">
      <SectionHeading title={title} />
      <div className="w-full max-ui-desktop:hidden">
        <Testimonial variant="featured" {...featured} />
      </div>
      <Panel>
        <ul className="flex flex-col gap-5 ui-tablet:flex-row ui-tablet:gap-8">
          {items.map((item) => (
            <li
              key={item.name}
              className="flex flex-1 flex-col border-ui-border-subtle *:flex-1 not-first:border-t not-first:pt-5 max-ui-desktop:nth-[n+3]:hidden ui-tablet:not-first:border-t-0 ui-tablet:not-first:border-l ui-tablet:not-first:pt-0 ui-tablet:not-first:pl-8"
            >
              <Testimonial variant="plain" {...item} />
            </li>
          ))}
        </ul>
      </Panel>
    </Section>
  );
}
