import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { cx, focusRing, lockedText, mergeClasses } from "../common/lib.ts";
import { NavLink, type NavLinkProps } from "../common/nav-link.tsx";

const LOOKS = {
  // 按下不换字的颜色，只垫一层底：实色底的那几个颜色拿来写字，深色下看不清
  inline:
    "text-(--ui-link-text) underline underline-offset-4 hover:decoration-2 active:bg-ui-bg-pressed",
  arrow:
    "group/link inline-flex items-center gap-1 text-ui-lg font-ui-semibold text-(--ui-link-text) active:bg-ui-bg-pressed",
  muted: "text-ui-md text-(--ui-ground-text-secondary) hover:text-(--ui-ground-text)",
};

export type LinkProps = Omit<NavLinkProps, "className" | "style" | "children"> & {
  /**
   * inline 写在一段文字里：字号跟着那段文字，一直有下划线。
   * arrow 单独放一行，例如“了解更多”。muted 用在页脚这类次要的地方
   */
  variant?: keyof typeof LOOKS;
  /** 写清楚去哪里，例如“查看说明”，不写“点这里” */
  children: ReactNode;
  /** 例如 self-start、text-ui-md */
  className?: string;
};

/** 链接 Link：用于跳转，不用于提交 */
export function Link({ variant = "inline", children, className, ...rest }: LinkProps) {
  return (
    <NavLink
      {...rest}
      className={mergeClasses(
        "rounded-ui-xs transition-colors duration-ui-fast",
        LOOKS[variant],
        lockedText,
        "in-[fieldset:disabled]:no-underline",
        focusRing,
        className,
      )}
    >
      {children}
      {variant === "arrow" && <Arrow external={rest.external} hover="link" />}
    </NavLink>
  );
}

/**
 * 卡片里的“了解更多”，和 arrow 一个样子，只画出来：点的是整张卡片，读屏念卡片的标题。
 * 卡片上写 group/card，悬停时箭头跟着动
 */
export function CardMore({ external, children }: { external?: boolean; children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="inline-flex items-center gap-1 text-ui-lg font-ui-semibold text-(--ui-link-text)"
    >
      {children}
      <Arrow external={external} hover="card" />
    </span>
  );
}

const Arrow = ({ external, hover }: { external?: boolean; hover: "link" | "card" }) => {
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <Icon
      size={20}
      className={cx(
        "shrink-0 transition-[translate] duration-ui-fast ease-ui-standard",
        hover === "link"
          ? "motion-safe:group-hover/link:translate-x-1"
          : "motion-safe:group-hover/card:translate-x-1",
      )}
    />
  );
};
