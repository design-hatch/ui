import type { ReactNode } from "react";
import { Card } from "@ui/web/card";
import { cx, pageWidth } from "@ui/web/lib";
import { Toc, type TocItem } from "@ui/web/toc";

/** 放长文的白色面板：文章、隐私政策和服务条款 */
export const ReadingPanel = ({
  className,
  children,
}: {
  /** 面板下面留多少，例如 pb-12 */
  className: string;
  children: ReactNode;
}) => (
  <div className={cx(pageWidth, "pt-4 ui-tablet:pt-6 ui-desktop:pt-8", className)}>
    <Card
      as="article"
      classNames={{
        content: "gap-8 px-5 ui-tablet:gap-12 ui-tablet:p-10 ui-desktop:px-8 ui-desktop:py-16",
      }}
    >
      {children}
    </Card>
  </div>
);

/** 正文最宽 720，居中。桌面左边是跟着滚动的页内目录，右边空出一样宽，正文才在正中；平板和手机不放目录 */
export const ReadingColumns = ({
  toc,
  children,
}: {
  toc: readonly TocItem[];
  children: ReactNode;
}) => (
  <div className="ui-desktop:grid ui-desktop:grid-cols-[12.5rem_minmax(0,45rem)_12.5rem] ui-desktop:justify-between ui-desktop:gap-x-2">
    <Toc items={toc} />
    {/* 少于三节时没有目录，正文也要留在中间一列 */}
    <div className="mx-auto w-full max-w-180 min-w-0 ui-desktop:col-start-2">{children}</div>
  </div>
);
