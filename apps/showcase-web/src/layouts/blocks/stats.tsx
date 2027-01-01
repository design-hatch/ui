import { SectionHeader } from "@ui/web/section-header";
import { StatHighlights, type StatHighlightsProps } from "@ui/web/stat-highlights";
import { Section } from "../section";

/** 数据：三到四个能核实的数字，写清统计的时间范围 */
export const Stats = ({
  title,
  description,
  items,
}: { title: string; description: string } & StatHighlightsProps) => (
  <Section>
    <SectionHeader title={title} description={description} />
    <div className="w-full">
      <StatHighlights items={items} />
    </div>
  </Section>
);
