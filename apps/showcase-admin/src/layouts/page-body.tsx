import type { ReactNode, Ref } from "react";

/** 概览、详情、表单这类页面：白板四周留白，上 20，左右和下 24，里面的内容一起滚动 */
export const PageBody = ({
  header,
  children,
  ref,
}: {
  /** 一直停在顶部的页头，例如表单的“发布”。高按 32 算，跳到某一项时会让开它 */
  header?: ReactNode;
  children: ReactNode;
  /** 滚动的那一块，要回到某处时用 */
  ref?: Ref<HTMLDivElement>;
}) =>
  header ? (
    <div ref={ref} className="relative min-h-0 flex-1 scroll-pt-17 overflow-y-auto px-6 pb-6">
      <div className="sticky top-0 z-20 -mx-6 bg-ui-bg-surface px-6 pt-5 pb-4">{header}</div>
      {children}
    </div>
  ) : (
    <div ref={ref} className="relative min-h-0 flex-1 overflow-y-auto px-6 pt-5 pb-6">
      {children}
    </div>
  );
