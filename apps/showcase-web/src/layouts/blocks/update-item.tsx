import type { ReactNode } from "react";
import { Tag, type TagTone } from "@ui/web/tag";
import { TimelineItem } from "@ui/web/timeline";

export type Update = {
  /** 网址里的锚点，写了以后能直接链接到这一条 */
  id?: string;
  /** 写成 <time dateTime="2026-12-18">12月18日</time>，搜索引擎才读得懂 */
  date: ReactNode;
  title: string;
  /** 是哪一类改动，例如“新功能”“改进” */
  tag?: { label: string; tone?: TagTone };
  /** 改了什么、对谁有用，也可以放列表和图片 */
  description?: ReactNode;
};

/** 更新日志里的一条，放进 Timeline。修复类的合并成一条 */
export function UpdateItem({
  newest = false,
  level = 3,
  id,
  date,
  title,
  tag,
  description,
}: Update & { newest?: boolean; level?: 2 | 3 }) {
  const Title = `h${level}` as const;
  return (
    <TimelineItem id={id} variant={newest ? "solid" : "hollow"} aside={date}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Title className="text-ui-xl leading-ui-snug font-ui-bold text-ui-text-primary ui-tablet:text-ui-2xl">
          {title}
        </Title>
        {tag && <Tag tone={tag.tone ?? "brand"}>{tag.label}</Tag>}
      </div>
      {description && <div>{description}</div>}
    </TimelineItem>
  );
}
