import type { ReactNode } from "react";
import { cx } from "@/components/ui/lib";
import { SiteFooter, type SiteFooterProps } from "@/components/ui/site-footer";
import { SiteHeader, type SiteHeaderProps, SkipLink } from "@/components/ui/site-header";
import { BRAND, ENTRIES, FOOTER, LOGIN, START } from "../samples/site";

/** 官网每一页的外壳：跳到正文、公告条、顶部导航、正文、页脚 */
export function SitePage({
  announcement,
  header,
  footer = FOOTER,
  fill = false,
  children,
}: {
  announcement?: ReactNode;
  /** 顶部导航和别的页不一样的地方，例如阅读页的 tone */
  header?: Partial<SiteHeaderProps>;
  /** 搜索这类页面用精简的页脚。只看一个区块时写 null */
  footer?: SiteFooterProps | null;
  /** 正文撑满导航和页脚中间，里面用 flex-1 接着撑，整页状态靠它上下居中 */
  fill?: boolean;
  children: ReactNode;
}) {
  return (
    // 内容少的页面，页脚也贴在窗口底部
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      {announcement}
      <SiteHeader
        brand={BRAND}
        entries={ENTRIES}
        primary={START}
        secondary={LOGIN}
        searchHref="/search"
        {...header}
      />
      <main id="main" tabIndex={-1} className={cx("flex-1 outline-none", fill && "flex flex-col")}>
        {children}
      </main>
      {footer && <SiteFooter {...footer} />}
    </div>
  );
}
