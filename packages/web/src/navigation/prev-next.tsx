import { ArrowLeft, ArrowRight } from "lucide-react";
import { cx, focusEdge } from "../common/lib.ts";
import { NavLink } from "../common/nav-link.tsx";

type Neighbor = { title: string; href: string };

export type PrevNextProps = {
  /** 第一篇没有上一篇，不传。只剩“下一篇”时它仍然在右边 */
  prev?: Neighbor;
  next?: Neighbor;
  /** 只用来排布，例如 mt-12 */
  className?: string;
};

/** 上下篇 PrevNext：放在文章和文档的末尾，引导接着看。手机上竖着排，下一篇在上 */
export function PrevNext({ prev, next, className }: PrevNextProps) {
  if (!prev && !next) return null;
  return (
    <nav
      aria-label="上下篇"
      className={cx("grid gap-3 ui-tablet:grid-cols-2 ui-tablet:gap-4", className)}
    >
      {/* 手机上下一篇在上面。写两份、按宽度藏起一份，Tab 的顺序才和看到的一样 */}
      {next && <Card {...next} forward className="ui-tablet:hidden" />}
      {prev && <Card {...prev} />}
      {next && <Card {...next} forward className="col-start-2 max-ui-tablet:hidden" />}
    </nav>
  );
}

function Card({
  title,
  href,
  forward = false,
  className,
}: Neighbor & { forward?: boolean; className?: string }) {
  const Arrow = forward ? ArrowRight : ArrowLeft;
  return (
    <NavLink
      href={href}
      rel={forward ? "next" : "prev"}
      className={cx(
        "group/card flex min-w-0 items-center gap-4 rounded-ui-2xl ground-ui-surface bg-ui-bg-surface p-5 shadow-ui-sm transition-shadow duration-ui-fast hover:shadow-ui-md forced-colors:border",
        forward && "flex-row-reverse text-right",
        focusEdge,
        // 浏览器给链接的描边默认留 1 的空
        "focus-visible:outline-offset-0",
        className,
      )}
    >
      <Arrow
        size={20}
        className="shrink-0 text-ui-text-secondary transition-colors duration-ui-fast group-hover/card:text-ui-brand-text"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-1 wrap-anywhere">
        <span className="text-ui-sm text-ui-text-secondary">{forward ? "下一篇" : "上一篇"}</span>
        <span className="text-ui-lg font-ui-semibold text-ui-text-primary transition-colors duration-ui-fast group-hover/card:text-ui-brand-text">
          {title}
        </span>
      </span>
    </NavLink>
  );
}
