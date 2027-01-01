import type { ReactNode } from "react";
import { cx, pageWidth } from "@ui/web/lib";

/**
 * 页面里的一个区块：上下留白 80，平板 64，手机 48，内容和顶部导航一样宽。
 * 同底色的区块连着放时，后一个传 joined，去掉上留白，避免空得太多
 */
export function Section({
  joined = false,
  gap = "gap-8 ui-tablet:gap-10 ui-desktop:gap-12",
  label,
  id,
  className,
  children,
}: {
  joined?: boolean;
  /** 区块标题和下面内容的间隔 */
  gap?: string;
  /** 写给读屏的名称：区块里没有标题时，或者能从别处跳过来时 */
  label?: string;
  /** 从别处跳到这一块时用，例如 #more */
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-label={label}
      className={cx(
        // 从标签页跳过来时焦点会停在整块上，不用画出来
        "pb-12 outline-none ui-tablet:pb-16 ui-desktop:pb-20",
        !joined && "pt-12 ui-tablet:pt-16 ui-desktop:pt-20",
        className,
      )}
    >
      <div className={cx(pageWidth, "flex flex-col items-center", gap)}>{children}</div>
    </section>
  );
}

/** 白色面板：一组不能点的内容合成一张，里面放没有底的组件。内边距手机 20，平板 40，桌面 48 */
export const Panel = ({
  className = "p-5 ui-tablet:p-10 ui-desktop:p-12",
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <div
    className={cx(
      "w-full rounded-ui-3xl ground-ui-surface bg-ui-bg-surface shadow-ui-sm",
      className,
    )}
  >
    {children}
  </div>
);
