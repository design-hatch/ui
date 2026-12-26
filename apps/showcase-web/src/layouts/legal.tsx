import type { ReactNode } from "react";
import { Callout } from "@/components/ui/callout";
import { Link } from "@/components/ui/link";
import type { SiteHeaderProps } from "@/components/ui/site-header";
import type { TocItem } from "@/components/ui/toc";
import { Prose } from "./blocks/prose";
import { ReadingColumns, ReadingPanel } from "./blocks/reading";
import { SitePage } from "./site-page";

type Day = {
  /** 例如“2026年12月1日” */
  date: string;
  /** 同一天，写给搜索引擎，例如 2026-12-01 */
  dateTime: string;
};

export type LegalData = {
  title: string;
  /** 从哪天起生效 */
  effective: Day;
  /** 上一版。改版后要一直留着入口 */
  previous?: Day & { href: string };
  /** 最要紧的几句，写在最前面 */
  summary: string;
  /** 页内目录，id 和正文里的标题一致 */
  toc: readonly TocItem[];
  /** 正文，写法见 Prose。每节标题用问句或短语 */
  body: ReactNode;
};

/** 法律 · 隐私政策、服务条款：两页版式相同，只是内容不同 */
export function Legal({
  header,
  document: { title, effective, previous, summary, toc, body },
}: {
  header?: Partial<SiteHeaderProps>;
  document: LegalData;
}) {
  return (
    <SitePage header={{ tone: "solid", ...header }}>
      <ReadingPanel className="pb-12 ui-tablet:pb-16 ui-desktop:pb-20">
        <ReadingColumns toc={toc}>
          <div className="flex flex-col gap-5">
            <h1 className="text-ui-4xl leading-ui-snug font-bold wrap-anywhere text-ui-text-primary ui-tablet:text-ui-5xl ui-desktop:text-ui-6xl">
              {title}
            </h1>
            <p className="text-ui-md text-ui-text-secondary">
              <time dateTime={effective.dateTime}>{effective.date}</time>起生效
              {previous && (
                <>
                  {" · "}上一版：
                  <Link href={previous.href}>
                    <time dateTime={previous.dateTime} className="whitespace-nowrap">
                      {previous.date}
                    </time>
                  </Link>
                </>
              )}
            </p>
            <Callout tone="info" title="先看这几句">
              {summary}
            </Callout>
            <Prose size="page">{body}</Prose>
          </div>
        </ReadingColumns>
      </ReadingPanel>
    </SitePage>
  );
}
