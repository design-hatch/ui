import type { ReactNode } from "react";
import { Card, CardTitle } from "@ui/web/card";
import { FeatureIcon } from "@ui/web/feature-icon";
import { cx } from "@ui/web/lib";
import { CardMore } from "@ui/web/link";
import { ListRow } from "@ui/web/list-row";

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

  if (props.variant === "plain" || props.variant === "row") {
    const Title = `h${level}` as const;
    const plain = props.variant === "plain";
    const stacked = plain && props.stacked;
    return (
      <ListRow
        leading={<FeatureIcon icon={props.icon} />}
        className={cx(
          "items-start",
          stacked ? "flex-col gap-5" : "gap-4",
          plain && "ui-tablet:flex-col ui-tablet:gap-5",
        )}
        classNames={{ content: cx(stacked ? "gap-2" : "gap-1", plain && "ui-tablet:gap-2") }}
      >
        <Title
          className={cx(
            "leading-ui-snug font-ui-bold text-ui-text-primary",
            stacked ? "text-ui-2xl" : "text-ui-xl",
            plain && "ui-tablet:text-ui-2xl",
          )}
        >
          {title}
        </Title>
        <Description>{description}</Description>
      </ListRow>
    );
  }

  const { href, external, linkLabel = "了解更多" } = props;
  const media = props.variant === "media";
  return (
    <Card
      href={href}
      external={external}
      header={media && props.image}
      classNames={{
        header: "h-70 bg-ui-bg-sunken *:size-full *:object-cover",
        content: media ? "gap-5 px-8 pt-6 pb-8" : "gap-5 p-8",
      }}
    >
      {!media && <FeatureIcon icon={props.icon} />}
      <div className="flex flex-col gap-2">
        <CardTitle level={level}>{title}</CardTitle>
        <Description>{description}</Description>
      </div>
      {href !== undefined && linkLabel !== null && (
        // 同一排的卡片一样高，链接都落在底部
        <span className="mt-auto">
          <CardMore external={external}>{linkLabel}</CardMore>
        </span>
      )}
    </Card>
  );
}

const Description = ({ children }: { children: ReactNode }) => (
  <p className="text-ui-lg leading-ui-relaxed wrap-anywhere text-ui-text-secondary">{children}</p>
);
