import type { ComponentProps, ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";

export type ListRowProps = Omit<ComponentProps<"div">, "ref" | "style"> & {
  /** 用哪种标签，例如列表里的一条用 li、引用的署名用 figcaption。样子不变 */
  as?: "div" | "li" | "figcaption";
  /** 左边，例如图标、头像 */
  leading?: ReactNode;
  /** 中间，占满剩下的宽度，几样从上往下排。字的样子由应用写 */
  children: ReactNode;
  /** 右边，例如数字、时间、按钮 */
  trailing?: ReactNode;
  /** 改最外层，例如 gap-4。左边的图标要和第一行字对齐时写 items-start */
  className?: string;
  classNames?: {
    /** 中间那一块：几行字之间的间隔 */
    content?: string;
  };
  ref?: ComponentProps<"li">["ref"];
};

/**
 * 列表行 ListRow：左、中、右三块自己放内容的一行，没有底色和留白。
 * 整行能点时，在标题上用 ActionTarget 加 stretched，给这一行写 relative
 */
export function ListRow({
  as = "div",
  leading,
  children,
  trailing,
  className,
  classNames,
  ...rest
}: ListRowProps) {
  // 几种标签收的属性一样，只是 ref 的类型不同，当成其中一种来写
  const Box = as as "li";
  return (
    <Box
      {...(rest as ComponentProps<"li">)}
      className={mergeClasses("flex min-w-0 items-center gap-3", className)}
    >
      {leading}
      <div
        className={mergeClasses("flex min-w-0 flex-1 flex-col wrap-anywhere", classNames?.content)}
      >
        {children}
      </div>
      {trailing}
    </Box>
  );
}
