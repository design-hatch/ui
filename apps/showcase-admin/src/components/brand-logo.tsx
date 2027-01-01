import type { ReactNode } from "react";
import { cx } from "@ui/admin/lib";

/**
 * 品牌标志 BrandLogo：32 用在顶部栏和组织切换，40 用在登录等账号页，旁边写组织或产品的名称。
 * 画的是共享库占位用的商标，照 design/foundations/logos/brand/symbol.svg，项目换成自己的
 */
export function BrandLogo({ size = 32 }: { size?: 32 | 40 }) {
  return (
    <span
      // 旁边写着名称，标志只是装饰，读屏跳过
      aria-hidden
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-ui-md bg-ui-brand-solid text-ui-brand-on-solid",
        size === 32 ? "size-8" : "size-10",
      )}
    >
      <svg
        viewBox="0 0 100 100"
        fill="currentColor"
        className={size === 32 ? "size-4.5" : "size-5.5"}
      >
        <path d="M22 0H38A8 8 0 0 1 46 8V46A8 8 0 0 0 54 54H92A8 8 0 0 1 100 62V78A22 22 0 0 1 78 100H22A22 22 0 0 1 0 78V22A22 22 0 0 1 22 0Z" />
        <circle cx={77} cy={23} r={23} />
      </svg>
    </span>
  );
}

type TopBrandProps = { name: string; /** 组织自己的标志，宽高 32 */ logo?: ReactNode };

/** 顶部导航最左边的标志和组织名，放进 TopBar */
export const TopBrand = ({ name, logo = <BrandLogo /> }: TopBrandProps) => (
  <div className="flex shrink-0 items-center gap-2 pr-4">
    {logo}
    <span className="text-ui-lg font-ui-semibold whitespace-nowrap text-ui-text-primary">
      {name}
    </span>
  </div>
);
