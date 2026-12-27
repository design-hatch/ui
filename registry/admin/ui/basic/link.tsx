"use client";

import { ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx, focusOuter } from "@/components/ui/lib";
import { NavLink, type RenderLink } from "@/components/ui/nav-link";

export type LinkProps = Omit<ComponentProps<"a">, "href" | "className" | "style" | "children"> & {
  href: string;
  /** 换成路由库的链接，例如 (href) => <Link to={href} /> */
  renderLink?: RenderLink;
  /** 写在一段文字里：字号跟着那段文字，一直有下划线，能跟着换行 */
  inline?: boolean;
  /** 在新窗口打开，后面带外部图标，读屏也会说明 */
  external?: boolean;
  disabled?: boolean;
  /** 写清楚去哪里，例如“查看详情” */
  children: ReactNode;
  /** 只用来排布，例如 ml-auto */
  className?: string;
};

/** 链接 Link：用于跳转，不用于提交。单独放的和表格里的，悬停时才出现下划线 */
export function Link({
  href,
  renderLink,
  inline = false,
  external = false,
  disabled = false,
  children,
  className,
  ...rest
}: LinkProps) {
  const look = cx(
    "relative rounded-ui-sm underline-offset-4",
    inline ? "underline" : "inline-flex items-center gap-1 text-ui-md",
    disabled
      ? "text-ui-text-disabled"
      : cx(
          // 悬停、按下不换字的颜色：实色底的那几个颜色拿来写字，深色下看不清
          "text-ui-brand-text transition-colors duration-ui-fast active:bg-ui-bg-pressed",
          inline ? "hover:decoration-2" : "hover:underline",
          focusOuter,
        ),
    className,
  );
  const content = (
    <>
      {children}
      {external && (
        <>
          <ArrowUpRight
            size={14}
            className={inline ? "ml-0.5 inline align-[-0.125em]" : "shrink-0"}
          />
          <span className="sr-only">（在新窗口打开）</span>
        </>
      )}
    </>
  );
  if (disabled)
    return (
      <span role="link" aria-disabled className={look}>
        {content}
      </span>
    );
  return (
    <NavLink
      {...rest}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      href={href}
      renderLink={renderLink}
      className={look}
    >
      {content}
    </NavLink>
  );
}
