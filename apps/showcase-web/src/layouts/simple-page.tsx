import type { ReactNode } from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { cx, focusRing } from "@/components/ui/lib";
import { Link } from "@/components/ui/link";
import { NavLink } from "@/components/ui/nav-link";
import { SkipLink } from "@/components/ui/site-header";
import { BRAND } from "../samples/site";

/** 只留标志的外壳，没有导航和页脚：登录、注册这类要专心做完的，和导航里的页面都打不开的维护中 */
export const SimplePage = ({
  homeHref,
  children,
}: {
  /** 写了就能从标志和右边的“返回首页”回去。维护中不写 */
  homeHref?: string;
  children: ReactNode;
}) => (
  <div className="flex min-h-dvh flex-col">
    <SkipLink />
    <header className="flex h-14 shrink-0 items-center justify-between px-4 ui-tablet:h-18 ui-tablet:px-8">
      {homeHref === undefined ? (
        <BrandLogo name={BRAND} />
      ) : (
        <>
          <NavLink href={homeHref} className={cx("flex rounded-ui-md", focusRing)}>
            <BrandLogo name={BRAND} />
          </NavLink>
          <Link variant="muted" href={homeHref}>
            返回首页
          </Link>
        </>
      )}
    </header>
    <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
      {children}
    </main>
  </div>
);
