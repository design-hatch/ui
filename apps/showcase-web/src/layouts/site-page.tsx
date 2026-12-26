import type { ReactNode } from "react";
import { SiteFooter } from "@/components/ui/site-footer";
import { SiteHeader, type SiteHeaderProps, SkipLink } from "@/components/ui/site-header";
import { BRAND, ENTRIES, FOOTER, LOGIN, START } from "../samples/site";

/** 官网每一页的外壳：跳到正文、公告条、顶部导航、正文、页脚 */
export function SitePage({
  announcement,
  header,
  children,
}: {
  announcement?: ReactNode;
  /** 顶部导航和别的页不一样的地方，例如阅读页的 tone */
  header?: Partial<SiteHeaderProps>;
  children: ReactNode;
}) {
  return (
    <>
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
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter {...FOOTER} />
    </>
  );
}
