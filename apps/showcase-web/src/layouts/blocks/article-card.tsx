import { ContentCard, type ContentCardProps } from "@/components/ui/content-card";
import { Image } from "@/components/ui/image";

/** 列表和相关文章里的一篇 */
export type ArticleSummary = {
  href: string;
  title: string;
  description: string;
  category: string;
  author: string;
  /** 已经排好格式的日期，例如“12月18日” */
  date: string;
  /** 同一天，写给搜索引擎，例如 2026-12-18 */
  dateTime: string;
  /** 大约几分钟读完 */
  minutes: number;
  /** 照片的地址。只是配图，读屏不念 */
  photo: string;
};

/** 一篇文章。featured 只给最新的一篇，平板和桌面上左图右文，占满一行 */
export const ArticleCard = ({
  article: { href, title, description, category, author, date, dateTime, minutes, photo },
  featured = false,
  level,
}: {
  article: ArticleSummary;
  featured?: boolean;
  level: ContentCardProps["level"];
}) => (
  <ContentCard
    variant={featured ? "feature" : "media"}
    href={href}
    level={level}
    image={
      <Image ratio="fill">
        <img src={photo} alt="" loading={featured ? "eager" : "lazy"} />
      </Image>
    }
    tag={category}
    title={title}
    description={description}
    author={author}
    meta={
      <>
        <time dateTime={dateTime}>{date}</time> · {minutes} 分钟
      </>
    }
  />
);
