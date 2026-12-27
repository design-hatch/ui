import type { ReactNode } from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Divider } from "@/components/ui/divider";
import { IconButton } from "@/components/ui/icon-button";
import { type Language, LanguageMenu } from "@/components/ui/parts/language-menu";
import { cx, focusRing, pageWidth } from "@/components/ui/lib";
import { Link } from "@/components/ui/link";

export type FooterLink = { label: string; href: string; external?: boolean };

export type SiteFooterProps = {
  /** 版权，例如“© 2026 品牌名”。备案号这类当地要求写的也放这里 */
  copyright: ReactNode;
  /** 隐私政策、服务条款这类。打开 Cookie 设置这种不跳转的写 onClick */
  legal: readonly (FooterLink | { label: string; onClick: () => void; href?: undefined })[];
  /** 正在用的语言和能换的语言，只有一种时不写 */
  language?: { current: string; options: readonly Language[] };
  /** 完整的页脚写这几个。不写就是精简的，只有一行，用在登录和付款这类页面 */
  brand?: string;
  /** 一句话介绍 */
  description?: string;
  /** 社交账号，图标写好传进来 */
  socials?: readonly { label: string; href: string; icon: ReactNode }[];
  /** 四组左右 */
  groups?: readonly { title: string; links: readonly FooterLink[] }[];
};

/** 页脚 SiteFooter：放在每一页的最下面，每一页都一样 */
export function SiteFooter({
  copyright,
  legal,
  language,
  brand,
  description,
  socials = [],
  groups,
}: SiteFooterProps) {
  const terms = legal.map((item) => (
    <li key={item.label} className="flex">
      {item.href === undefined ? (
        <button
          type="button"
          onClick={item.onClick}
          className={cx(
            "rounded-ui-xs text-ui-md text-ui-text-secondary transition-colors duration-ui-fast hover:text-ui-text-primary",
            focusRing,
          )}
        >
          {item.label}
        </button>
      ) : (
        <Link variant="muted" href={item.href} external={item.external}>
          {item.label}
        </Link>
      )}
    </li>
  ));
  const languages = language && (
    <LanguageMenu current={language.current} languages={language.options} />
  );

  if (!groups)
    return (
      <footer className="border-t border-ui-border-default">
        <div
          className={cx(
            pageWidth,
            "flex flex-col items-center gap-3 py-6 ui-tablet:flex-row ui-tablet:justify-between ui-tablet:gap-6",
          )}
        >
          <p className="text-ui-md text-ui-text-tertiary">{copyright}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <ul className="flex flex-wrap gap-x-6 gap-y-3">{terms}</ul>
            {languages}
          </div>
        </div>
      </footer>
    );

  return (
    <footer className="border-t border-ui-border-default bg-ui-bg-page">
      <div
        className={cx(pageWidth, "flex flex-col gap-8 pt-10 pb-8 ui-tablet:gap-10 ui-tablet:pt-16")}
      >
        <div className="flex flex-col gap-8 ui-tablet:gap-10 ui-desktop:flex-row ui-desktop:gap-12">
          <div className="flex flex-col items-start gap-4 ui-desktop:w-70 ui-desktop:shrink-0">
            {brand && <BrandLogo name={brand} />}
            {description && <p className="text-ui-md text-ui-text-secondary">{description}</p>}
            {socials.length > 0 && (
              // 图标按钮里有留白，往左移一点，图标才和上面的文字对齐
              <ul className="-ml-2.5 flex gap-1">
                {socials.map(({ label, href, icon }) => (
                  <li key={href}>
                    <IconButton icon={icon} label={label} href={href} />
                  </li>
                ))}
              </ul>
            )}
          </div>
          <nav
            aria-label="页脚"
            className="grid flex-1 grid-cols-2 gap-x-6 gap-y-8 ui-tablet:auto-cols-fr ui-tablet:grid-flow-col ui-tablet:grid-cols-none ui-desktop:gap-x-12 ui-tablet:gap-x-8"
          >
            {groups.map(({ title, links }) => (
              <div key={title} className="flex min-w-0 flex-col gap-3">
                <h2 className="text-ui-md font-semibold text-ui-text-primary">{title}</h2>
                <ul className="flex flex-col items-start gap-3">
                  {links.map(({ label, href, external }) => (
                    <li key={label} className="flex">
                      <Link variant="muted" href={href} external={external}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <Divider />
        <div className="flex flex-col gap-4 ui-tablet:flex-row ui-tablet:items-center ui-tablet:gap-6">
          <ul className="flex flex-wrap gap-x-5 gap-y-3 ui-tablet:order-2 ui-tablet:ml-auto ui-tablet:gap-x-6">
            {terms}
          </ul>
          <div className="flex items-center justify-between gap-6 ui-tablet:contents">
            <p className="text-ui-md text-ui-text-tertiary ui-tablet:order-1">{copyright}</p>
            <div className="flex ui-tablet:order-3">{languages}</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
