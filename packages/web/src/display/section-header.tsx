import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";

export type SectionHeaderProps = {
  /** 写用户得到什么，不写功能名 */
  title: ReactNode;
  /** 一两句话说完 */
  description?: ReactNode;
  /** 标题上面的小字，用来分类，例如“一起编辑” */
  eyebrow?: ReactNode;
  /** 一组内容上面用居中，左右图文里用靠左 */
  align?: "center" | "start";
  /** 第几级标题，按页面的层级传，样子不变 */
  level?: 1 | 2 | 3;
  /** 例如 max-w-200 */
  className?: string;
  classNames?: {
    /** 标题：字号、最宽多少 */
    title?: string;
    description?: string;
  };
};

/** 区块标题 SectionHeader：放在每个区块的最上面，直接放在页面底色上 */
export function SectionHeader({
  title,
  description,
  eyebrow,
  align = "center",
  level = 2,
  className,
  classNames,
}: SectionHeaderProps) {
  const Title = `h${level}` as const;
  return (
    <div
      className={mergeClasses(
        "flex w-full flex-col gap-3 ui-tablet:gap-4",
        align === "center" ? "mx-auto max-w-180 text-center" : "text-left",
        className,
      )}
    >
      {eyebrow && <p className="text-ui-md font-ui-semibold text-(--ui-link-text)">{eyebrow}</p>}
      <Title
        className={mergeClasses(
          "text-ui-3xl leading-ui-snug font-ui-bold text-balance text-(--ui-ground-text) ui-tablet:text-ui-5xl",
          classNames?.title,
        )}
      >
        {title}
      </Title>
      {description && (
        <p
          className={mergeClasses(
            "text-ui-lg leading-ui-relaxed text-pretty text-(--ui-ground-text-secondary) ui-tablet:text-ui-xl",
            classNames?.description,
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
