import type { ReactNode } from "react";
import { Avatar } from "@ui/web/avatar";
import { Card, CardTitle } from "@ui/web/card";
import { cx } from "@ui/web/lib";
import { Tag } from "@ui/web/tag";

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
  level,
  className,
  variant = "media",
  image,
}: ContentCardProps) {
  const feature = variant === "feature";
  return (
    <Card
      as="article"
      href={href}
      external={external}
      header={variant !== "text" && image}
      footer={
        (author || meta) && (
          <>
            {author && <Avatar name={author} image={avatar} size="sm" />}
            <div className="flex min-w-0 flex-wrap gap-x-2 wrap-anywhere">
              {author && <span className="font-ui-medium text-ui-text-primary">{author}</span>}
              {meta && <div className="text-ui-text-tertiary">{meta}</div>}
            </div>
          </>
        )
      }
      className={cx(feature && "ui-tablet:flex-row ui-tablet:items-center", className)}
      classNames={{
        header: cx(
          "h-52 bg-ui-bg-sunken *:size-full *:object-cover",
          // 去掉两边的 8 还剩 1184 时图宽 640，正好是设计稿的样子，窄一些时按同样的比例分
          feature &&
            "ui-tablet:mr-0 ui-tablet:mb-2 ui-tablet:h-80 ui-tablet:w-[calc((100%-1rem)*640/1184)] ui-desktop:h-100",
        ),
        content: cx(
          feature &&
            "ui-tablet:py-8 ui-tablet:pr-8 ui-tablet:pl-6 ui-desktop:gap-6 ui-desktop:pr-14 ui-desktop:pl-12",
        ),
        footer: "text-ui-sm",
      }}
    >
      {tag && (
        <div className="flex">
          <Tag tone="brand">{tag}</Tag>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <CardTitle
          level={level}
          className={cx("line-clamp-2", feature && "ui-tablet:text-ui-3xl ui-desktop:text-ui-4xl")}
        >
          {title}
        </CardTitle>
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
    </Card>
  );
}
