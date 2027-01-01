import { type CSSProperties, isValidElement, type ReactNode } from "react";
import { CheckItem } from "./check-item.tsx";
import { cx } from "../common/lib.ts";
import { type PlanAction, PlanButton } from "../parts/plan-action.tsx";
import { Tag } from "../display/tag.tsx";

export type PricingCardProps = {
  /** 方案的名称，例如“团队版” */
  name: string;
  /** 适合谁用，一句话 */
  description?: ReactNode;
  /**
   * 写好的价格，例如“¥36”。币种、小数和千分位由项目按地区写。
   * 数字不会从中间断开，卡片窄、位数多时字号自动缩小；放在自己的组件里的字数不出来，不会缩
   */
  price: ReactNode;
  /** 计费单位、周期和税费。按年付费时把实付的总额也写出来，例如“每人每月，按年付费共 ¥432” */
  billing?: ReactNode;
  action: PlanAction;
  /** 包含什么、不包含什么。几张卡片按同样的顺序写，才好对着看 */
  features: readonly { label: ReactNode; excluded?: boolean }[];
  /** 第几级标题，按页面的层级传，样子不变 */
  level?: 2 | 3 | 4;
} & (
  | {
      /** custom 是按需报价：price 写“联系我们”这样的文字 */
      variant?: "basic" | "custom";
      badge?: undefined;
    }
  | {
      /** 推荐的一档，一页只有一个 */
      variant: "featured";
      /** 名称旁边的标签，说明为什么推荐 */
      badge?: string;
    }
);

/**
 * 价格卡 PricingCard：介绍一档方案。几张放进 PricingCards 里并排，单独一张也能用。
 * 切换付费周期时只换 price 和 billing，卡片不会跳
 */
export function PricingCard({
  name,
  description,
  price,
  billing,
  action,
  features,
  level = 3,
  variant = "basic",
  badge = "推荐",
}: PricingCardProps) {
  const Title = `h${level}` as const;
  const featured = variant === "featured";
  return (
    <div
      className={cx(
        "flex min-w-0 flex-col gap-6 rounded-ui-3xl ground-ui-surface bg-ui-bg-surface p-8 wrap-anywhere forced-colors:border",
        // 并排时占外面网格的四行：名称、价格、按钮、要点。哪一张写得长，其他几张跟着留空，各部分才对得齐
        "ui-tablet:row-span-4 ui-tablet:grid ui-tablet:grid-cols-1 ui-tablet:grid-rows-subgrid ui-tablet:content-start",
        featured
          ? "shadow-ui-md inset-ring-2 inset-ring-ui-border-selected max-ui-tablet:-order-1 forced-colors:outline-2 forced-colors:-outline-offset-2"
          : "shadow-ui-sm",
      )}
    >
      <div className="flex flex-col gap-1">
        <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <Title className="text-ui-2xl leading-ui-snug font-ui-bold text-ui-text-primary">
            {name}
          </Title>
          {featured && badge && <Tag tone="brand">{badge}</Tag>}
        </div>
        {description && <div className="text-ui-md text-ui-text-secondary">{description}</div>}
      </div>
      <div className="flex flex-col gap-1">
        {/* 文字的价格小一号，占的高度一样，和旁边的数字底边对齐 */}
        <div className="@container flex min-h-14.5 flex-col justify-end">
          <div
            // 断开的数字会看错，放不下时整个缩小
            style={{ "--ui-price-ems": longest(price) } as CSSProperties}
            className={cx(
              "leading-ui-tight font-ui-bold text-ui-text-primary",
              variant === "custom"
                ? "text-ui-5xl"
                : "font-ui-number text-[length:min(var(--text-ui-6xl),100cqi/var(--ui-price-ems))] wrap-normal",
            )}
          >
            {price}
          </div>
        </div>
        {billing && <div className="text-ui-md text-ui-text-secondary">{billing}</div>}
      </div>
      <PlanButton {...action} featured={featured} size="lg" className="w-full" />
      {features.length > 0 && (
        <ul className="flex flex-col gap-3 border-t border-ui-border-subtle pt-6">
          {features.map(({ label, excluded }, index) => (
            <CheckItem key={index} excluded={excluded}>
              {label}
            </CheckItem>
          ))}
        </ul>
      )}
    </div>
  );
}

const textOf = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : "";
};

/** 逗号、点和不换行的空格约占 0.3 个字号，其余最宽约 0.7 */
const ems = (part: string) =>
  Array.from(part).reduce((sum, letter) => sum + (/[.,\s]/.test(letter) ? 0.3 : 0.7), 0);

/** 不能断开的最长一段有几个字号宽。不换行的空格不算断开，法语、越南语的千分位用它 */
const longest = (price: ReactNode) =>
  Math.max(
    1,
    ...textOf(price)
      .split(/[\t\n ]+/)
      .map(ems),
  );

/**
 * 并排放两到四张价格卡，按价格从低到高写。桌面一排，平板两列；手机上叠起来，推荐的排在最前面，
 * 支持 reading-flow 的浏览器里，Tab 和读屏也按看到的先后走
 */
export function PricingCards({ children }: { children: ReactNode }) {
  return (
    <div className="grid w-full gap-4 max-ui-tablet:[reading-flow:grid-order] ui-tablet:grid-cols-2 ui-tablet:gap-6 ui-desktop:auto-cols-[minmax(0,24rem)] ui-desktop:grid-flow-col ui-desktop:grid-cols-none ui-desktop:grid-rows-[repeat(4,auto)] ui-desktop:justify-center">
      {children}
    </div>
  );
}
