import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { cx } from "@/components/ui/lib";
import { NavLink } from "@/components/ui/nav-link";
import { Tag } from "@/components/ui/tag";

export type ContentCardProps = {
  /** 最多显示两行，读屏念的是完整的 */
  title: string;
  /** 整张卡片都能点，里面不再放别的按钮和链接 */
  href: string;
  external?: boolean;
  /** 摘要，一两句话，最多显示两行 */
  description?: ReactNode;
  /** 分类，写在标题上面 */
  tag?: string;
  author?: string;
  /** 作者头像的地址，不写时用姓名的第一个字 */
  avatar?: string;
  /** 写在作者后面：日期和阅读时长，或者作者的身份 */
  meta?: ReactNode;
  /** 第几级标题，按页面的层级传，样子不变 */
  level?: 2 | 3 | 4;
  /** 只用来排布，例如 w-75 */
  className?: string;
} & (
  | {
      /** feature 左图右文，占满一行，放最重要的一篇；手机上和 media 一样，上图下文 */
      variant?: "media" | "feature";
      /**
       * 写好的图片，例如 <img src="…" alt="" />，会铺满配图的位置。
       * 要有加载中和失败的样子，外面包一层 <Image ratio="fill">
       */
      image: ReactNode;
    }
  | { variant: "text"; image?: undefined }
);

/** 内容卡片 ContentCard：文章、案例和活动。整张是一个链接，按 Tab 只停一次，读屏念标题 */
export function ContentCard({
  title,
  href,
  external,
  description,
  tag,
  author,
  avatar,
  meta,
  level = 3,
  className,
  variant = "media",
  image,
}: ContentCardProps) {
  const Title = `h${level}` as const;
  const feature = variant === "feature";
  return (
    <article
      className={cx(
        "group/card relative isolate flex min-w-0 flex-col rounded-ui-3xl bg-ui-bg-surface shadow-ui-sm transition-shadow duration-ui-fast hover:shadow-ui-md forced-colors:border",
        variant !== "text" && "p-2",
        feature && "ui-tablet:flex-row ui-tablet:items-center",
        className,
      )}
    >
      {variant !== "text" && (
        <div
          className={cx(
            "isolate h-52 shrink-0 overflow-hidden rounded-ui-2xl bg-ui-bg-sunken *:size-full *:object-cover",
            // 去掉内边距还剩 1184 时图宽 640，正好是设计稿的样子，窄一些时按同样的比例分
            feature && "ui-tablet:h-80 ui-tablet:w-[calc(100%*640/1184)] ui-desktop:h-100",
          )}
        >
          {image}
        </div>
      )}
      <div
        className={cx(
          "flex min-w-0 flex-1 flex-col gap-4",
          variant === "text" ? "p-6" : "px-4 pt-5 pb-4",
          feature && "ui-tablet:px-6 ui-tablet:py-6 ui-desktop:gap-6 ui-desktop:px-12",
        )}
      >
        {tag && (
          <div className="flex">
            <Tag tone="brand">{tag}</Tag>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Title
            className={cx(
              "line-clamp-2 text-ui-2xl leading-ui-snug font-bold wrap-anywhere text-ui-text-primary transition-colors duration-ui-fast group-hover/card:text-ui-brand-text",
              feature && "ui-tablet:text-ui-3xl ui-desktop:text-ui-4xl",
            )}
          >
            <NavLink
              href={href}
              external={external}
              // 盖在最上面：头像、摘要里带定位的内容也点得到链接
              className="outline-none after:absolute after:inset-0 after:z-1 after:rounded-ui-3xl focus-visible:after:outline-2 focus-visible:after:outline-ui-border-focus"
            >
              {title}
            </NavLink>
          </Title>
          {description && (
            <div
              className={cx(
                "line-clamp-2 text-ui-md wrap-anywhere text-ui-text-secondary",
                feature && "ui-tablet:text-ui-lg",
              )}
            >
              {description}
            </div>
          )}
        </div>
        {(author || meta) && (
          // 同一排的卡片一样高，署名都落在底部
          <div className="mt-auto flex items-center gap-2 text-ui-sm">
            {author && <Avatar name={author} src={avatar} size="sm" />}
            <div className="flex min-w-0 flex-wrap gap-x-2 wrap-anywhere">
              {author && <span className="font-medium text-ui-text-primary">{author}</span>}
              {meta && <div className="text-ui-text-tertiary">{meta}</div>}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
