import type { ReactNode, Ref } from "react";

/** 概览、详情、表单这类页面：白板四周留白，上 20，左右和下 24，里面的内容一起滚动 */
export const PageBody = ({
  children,
  ref,
}: {
  children: ReactNode;
  /** 滚动的那一块，要回到某处时用 */
  ref?: Ref<HTMLDivElement>;
}) => (
  <div ref={ref} className="relative min-h-0 flex-1 overflow-y-auto px-6 pt-5 pb-6">
    {children}
  </div>
);
