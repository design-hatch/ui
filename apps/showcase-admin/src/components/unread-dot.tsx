import { cx } from "@ui/admin/lib";

/** 未读的圆点。只给看的，读屏念的“未读”写在标题旁边 */
export const UnreadDot = ({ className }: { className?: string }) => (
  <span
    aria-hidden
    className={cx(
      "size-2 shrink-0 rounded-ui-full bg-ui-border-selected forced-colors:bg-[Highlight]",
      className,
    )}
  />
);
