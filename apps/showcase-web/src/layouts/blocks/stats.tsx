import { SectionHeader } from "@ui/web/section-header";
import { Stat, StatGroup } from "@ui/web/stat";
import { Section } from "../section";

export type StatItem = {
  value: string;
  unit?: string;
  label: string;
  /** 时间范围或来源 */
  footer?: string;
};

/** 数据：三到四个能核实的数字，写清统计的时间范围 */
export const Stats = ({
  title,
  description,
  items,
}: {
  title: string;
  description: string;
  items: readonly StatItem[];
}) => (
  <Section>
    <SectionHeader title={title} description={description} />
    <StatGroup className="w-full">
      {items.map((item) => (
        <Stat key={item.label} {...item} />
      ))}
    </StatGroup>
  </Section>
);
