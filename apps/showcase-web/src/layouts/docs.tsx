import type { ReactNode } from "react";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import { cx, pageWidth } from "@/components/ui/lib";
import { PrevNext, type PrevNextProps } from "@/components/ui/prev-next";
import { SideNav, type SideNavGroup } from "@/components/ui/side-nav";
import type { SiteFooterProps } from "@/components/ui/site-footer";
import type { SiteHeaderProps } from "@/components/ui/site-header";
import { Toc, type TocItem } from "@/components/ui/toc";
import { Prose } from "./blocks/prose";
import { DocsFeedback } from "./docs-feedback";
import { SitePage } from "./site-page";
import type { Submit } from "./use-submit";

export type DocsProps = {
  header?: Partial<SiteHeaderProps>;
  /** 文档的页脚只有一行 */
  footer: SiteFooterProps;
  /** 全部目录，正在看的那一页写 current */
  groups: readonly SideNavGroup[];
  /** 从“文档”到这一页 */
  path: readonly BreadcrumbItem[];
  title: string;
  /** 一两句话说清这一页教什么、要多久 */
  description: string;
  /** 本页目录，id 和正文里的标题一致 */
  toc: readonly TocItem[];
  /** 正文，写法见 Prose */
  body: ReactNode;
  prev?: PrevNextProps["prev"];
  next?: PrevNextProps["next"];
  /** 有没有帮助，true 是有帮助。没记下时返回原因 */
  onFeedback: Submit<boolean>;
};

/** 内容 · 文档：桌面三列，全部目录、正文、本页目录；平板和手机把目录收进按钮，直接排在页面底色上 */
export function Docs({
  header,
  footer,
  groups,
  path,
  title,
  description,
  toc,
  body,
  prev,
  next,
  onFeedback,
}: DocsProps) {
  return (
    <SitePage header={{ tone: "solid", ...header }} footer={footer}>
      <div
        className={cx(
          pageWidth,
          "pt-6 pb-12 ui-tablet:pt-10 ui-tablet:pb-16 ui-desktop:grid ui-desktop:grid-cols-[15rem_minmax(0,41.25rem)_11.25rem] ui-desktop:justify-between ui-desktop:pt-12 ui-desktop:pb-20",
        )}
      >
        <SideNav groups={groups} />
        <article className="mx-auto flex w-full max-w-165 min-w-0 flex-col items-start gap-5 *:w-full ui-desktop:col-start-2">
          <Breadcrumb items={path} />
          <div className="ui-desktop:hidden">
            <SideNav groups={groups} variant="button" />
          </div>
          <h1 className="text-ui-4xl leading-ui-snug font-bold wrap-anywhere ui-tablet:text-ui-5xl">
            {title}
          </h1>
          <p className="text-ui-xl wrap-anywhere text-ui-text-secondary">{description}</p>
          <Prose size="page">{body}</Prose>
          {/* 换到别的一页时重新问 */}
          <DocsFeedback key={title} onFeedback={onFeedback} />
          <PrevNext prev={prev} next={next} />
        </article>
        <Toc items={toc} />
      </div>
    </SitePage>
  );
}
