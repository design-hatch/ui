import type { ReactNode } from "react";
import { FeatureIcon } from "../basic/feature-icon.tsx";
import { cx } from "../common/lib.ts";
import { CardMore } from "../basic/link.tsx";
import { NavLink } from "../common/nav-link.tsx";

type Common = {
  title: string;
  /** 一两句话，说清楚能做什么 */
  description: ReactNode;
  /** 第几级标题，按页面的层级传，样子不变 */
  level?: 2 | 3 | 4;
};

type LinkedProps = Common & {
  /** 去哪里看详情。写了以后整张卡片都能点 */
  href?: string;
  external?: boolean;
  /** 卡片底部的字，例如“了解更多”。几张卡片只是一组入口时写 null，不显示 */
  linkLabel?: string | null;
};

type IconProps = {
  /** 写好的图标，例如 <Users /> */
  icon: ReactNode;
};

export type FeatureCardProps =
  | (LinkedProps & IconProps & { variant?: "card" })
  | (LinkedProps & {
      variant: "media";
      /** 写好的图片，例如 <img src="…" alt="…" />，会铺满配图的位置。也可以放用组件拼的小场景 */
      image: ReactNode;
    })
  /** 没有底，几个一组放进一张白色面板，不能点。手机上自动换成 row */
  | (Common &
      IconProps & {
        variant: "plain";
        /** 手机上也把图标放在上面。不放进面板、直接排在页面上时用 */
        stacked?: boolean;
      })
  /** 图标在左边，一条一行 */
  | (Common & IconProps & { variant: "row" });

/** 功能卡片 FeatureCard：介绍一项功能。一排里的几张用同一种 */
export function FeatureCard(props: FeatureCardProps) {
  const { title, description, level = 3 } = props;
  const Title = `h${level}` as const;

  if (props.variant === "plain" || props.variant === "row") {
    const plain = props.variant === "plain";
    const stacked = plain && props.stacked;
    return (
      <div
        className={cx(
          "flex",
          stacked ? "flex-col gap-5" : "gap-4",
          plain && "ui-tablet:flex-col ui-tablet:gap-5",
        )}
      >
        <FeatureIcon icon={props.icon} />
        <div
          className={cx(
            "flex min-w-0 flex-col",
            stacked ? "gap-2" : "gap-1",
            plain && "ui-tablet:gap-2",
          )}
        >
          <Title
            className={cx(
              "leading-ui-snug font-ui-bold wrap-anywhere text-ui-text-primary",
              stacked ? "text-ui-2xl" : "text-ui-xl",
              plain && "ui-tablet:text-ui-2xl",
            )}
          >
            {title}
          </Title>
          <Description>{description}</Description>
        </div>
      </div>
    );
  }

  const { href, external, linkLabel = "了解更多" } = props;
  const text = (
    <>
      <div className="flex flex-col gap-2">
        <Title className="text-ui-2xl leading-ui-snug font-ui-bold wrap-anywhere text-ui-text-primary">
          {href === undefined ? (
            title
          ) : (
            <NavLink
              href={href}
              external={external}
              className="outline-none after:absolute after:inset-0 after:rounded-ui-3xl focus-visible:after:outline-2 focus-visible:after:outline-ui-border-focus"
            >
              {title}
            </NavLink>
          )}
        </Title>
        <Description>{description}</Description>
      </div>
      {href !== undefined && linkLabel !== null && (
        // 同一排的卡片一样高，链接都落在底部
        <span className="mt-auto">
          <CardMore external={external}>{linkLabel}</CardMore>
        </span>
      )}
    </>
  );
  const box = cx(
    "relative flex flex-col rounded-ui-3xl ground-ui-surface bg-ui-bg-surface shadow-ui-sm forced-colors:border",
    href !== undefined && "group/card transition-shadow duration-ui-fast hover:shadow-ui-md",
  );
  if (props.variant === "media")
    return (
      <div className={cx(box, "p-2")}>
        <div className="relative h-70 overflow-hidden rounded-ui-2xl bg-ui-bg-sunken *:size-full *:object-cover">
          {props.image}
        </div>
        <div className="flex flex-1 flex-col gap-5 p-6">{text}</div>
      </div>
    );
  return (
    <div className={cx(box, "gap-5 p-8")}>
      <FeatureIcon icon={props.icon} />
      {text}
    </div>
  );
}

const Description = ({ children }: { children: ReactNode }) => (
  <p className="text-ui-lg leading-ui-relaxed wrap-anywhere text-ui-text-secondary">{children}</p>
);
