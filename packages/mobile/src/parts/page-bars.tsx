import { createContext, type ReactNode, use } from "react";

export type PageBarsState = {
  /** 内容滚到顶部栏下面了 */
  scrolled?: boolean;
  /** 内容被底部的栏遮住了一部分 */
  covering?: boolean;
};

const PageBarsContext = createContext<PageBarsState>({});

export type PageBarsProps = PageBarsState & {
  /** 整个页面，包括上下两条栏 */
  children: ReactNode;
};

/** 页面把滚动的情况告诉上下两条栏，栏自己决定要不要加底色和影子。两条栏上直接传的优先 */
export function PageBars({ scrolled, covering, children }: PageBarsProps) {
  return <PageBarsContext value={{ scrolled, covering }}>{children}</PageBarsContext>;
}

/** 所在的页面滚动到哪了。不在页面外壳里时两项都没有 */
export function usePageBars(): PageBarsState {
  return use(PageBarsContext);
}
