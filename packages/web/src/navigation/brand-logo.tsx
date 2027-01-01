import { cx } from "../common/lib.ts";

export type BrandLogoProps = {
  /** 品牌名 */
  name: string;
  /** 只画图形，名称留给读屏念 */
  markOnly?: boolean;
};

/**
 * 品牌标志 BrandLogo：用在顶部导航、移动端菜单和页脚。
 * 现在画的是共享库默认的商标，照 design/foundations/logos/brand/symbol.svg。
 * 项目换成自己的商标时改这个文件，用到它的地方会一起变
 */
export function BrandLogo({ name, markOnly = false }: BrandLogoProps) {
  return (
    <span className="inline-flex shrink-0 items-center gap-2">
      <span
        aria-hidden
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-ui-md bg-(--ui-logo-bg) text-(--ui-logo-text)"
      >
        <svg viewBox="0 0 100 100" fill="currentColor" className="size-4.5">
          <path d="M22 0H38A8 8 0 0 1 46 8V46A8 8 0 0 0 54 54H92A8 8 0 0 1 100 62V78A22 22 0 0 1 78 100H22A22 22 0 0 1 0 78V22A22 22 0 0 1 22 0Z" />
          <circle cx={77} cy={23} r={23} />
        </svg>
      </span>
      <span
        className={cx(
          "text-ui-xl font-ui-bold whitespace-nowrap text-(--ui-ground-text)",
          markOnly && "sr-only",
        )}
      >
        {name}
      </span>
    </span>
  );
}
