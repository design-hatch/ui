import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { cx, focusEdge } from "@/components/ui/lib";
import { NavLink, type NavLinkProps } from "@/components/ui/nav-link";

export type LinkProps = Omit<NavLinkProps, "className" | "style" | "children"> & {
  /**
   * 打开外部网站，后面带外部图标，读屏也会说明。应用的窗口里打不开网站，
   * 要由外壳拦下来交给浏览器，例如 Electron 的 setWindowOpenHandler
   */
  external?: boolean;
  /** 写在一段文字里：字号跟着那段文字，能跟着换行 */
  inline?: boolean;
  disabled?: boolean;
  /** 写清楚去哪里，例如“查看详情” */
  children: ReactNode;
  /** 只用来排布，例如 ml-auto */
  className?: string;
};

/** 链接 Link：用在正文和说明里跳转到别处；触发操作用按钮 */
export function Link({
  inline = false,
  external = false,
  disabled = false,
  children,
  className,
  ...rest
}: LinkProps) {
  const look = cx(
    "cursor-default rounded-ui-xs font-medium",
    inline ? "wrap-anywhere" : "inline-flex max-w-full items-center gap-1 text-ui-sm",
    disabled
      ? "text-ui-text-disabled"
      : cx(
          // 下划线紧贴在文字下面，图标下面也有
          "text-ui-brand-text transition-colors duration-ui-fast active:text-ui-text-primary",
          inline
            ? "underline-offset-4 hover:underline"
            : "border-b border-transparent hover:border-current",
          focusEdge,
        ),
    className,
  );
  const content = (
    <>
      {inline ? children : <span className="min-w-0 truncate">{children}</span>}
      {external && (
        <ArrowUpRight
          size={16}
          className={inline ? "ml-0.5 inline align-[-0.2em]" : "shrink-0"}
          aria-hidden
        />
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
    <NavLink {...rest} external={external} className={look}>
      {content}
    </NavLink>
  );
}
