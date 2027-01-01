import type { ReactNode, Ref } from "react";
import { cx } from "@ui/admin/lib";
import { BottomBar } from "./bottom-bar";

/**
 * 概览、详情、表单这类页面：白板四周留白，上 20，左右和下 24，里面的内容一起滚动。
 * 手机上上 12、左右和下 16
 */
export const PageBody = ({
  header,
  bottom,
  note,
  children,
  ref,
}: {
  /** 一直停在顶部的页头，例如表单的“发布”。高按 32 算，跳到某一项时会让开它 */
  header?: ReactNode;
  /** 手机上固定在底部的按钮，和上面的那一句，见 BottomBar */
  bottom?: ReactNode;
  note?: ReactNode;
  children: ReactNode;
  /** 滚动的那一块，要回到某处时用 */
  ref?: Ref<HTMLDivElement>;
}) => (
  <>
    <div
      ref={ref}
      className={cx(
        "relative min-h-0 flex-1 overflow-y-auto px-6 pb-6 max-md:px-4",
        bottom ? "max-md:pb-4" : "max-md:pb-[calc(--spacing(4)+env(safe-area-inset-bottom))]",
        header
          ? "scroll-pt-[calc(var(--height-ui-bar)+--spacing(5))]"
          : "scroll-py-3 pt-5 max-md:pt-2.75",
      )}
    >
      {/* 窗口变宽变窄时页头会有会没有，下面填到一半的内容一直在原来的位置，不会重新来过 */}
      {header && (
        <div className="sticky top-0 z-20 -mx-6 bg-ui-bg-surface px-6 pt-5 pb-4 max-md:-mx-4 max-md:px-4 max-md:pt-2.75 max-md:pb-3">
          {header}
        </div>
      )}
      {children}
    </div>
    {bottom && <BottomBar note={note}>{bottom}</BottomBar>}
  </>
);
