import { VariableContextProvider } from "nativewind";
import { type ReactNode, useMemo } from "react";
import { createChoice } from "../choice";
import { BRANDS, type BrandName, brandVariables } from "./brand-colors";

const choice = createChoice<BrandName>("blue");

export const useBrand = choice.use;
export const setBrand = choice.set;

/**
 * 里面的内容用选中的品牌色，从里面打开的弹层也是。外面还是默认的蓝色，和设计稿才对得上。
 * 换色时里面整个重新挂载：NativeWind 会在带影子这类用到变量的 View 上另存一份，不重新挂载，它里面的还是旧颜色
 */
export function BrandScope({
  enabled = true,
  children,
}: {
  /** 关掉就是默认的蓝色 */
  enabled?: boolean;
  children: ReactNode;
}) {
  const chosen = useBrand();
  const brand = enabled ? chosen : "blue";
  const variables = useMemo(() => brandVariables(BRANDS[brand]), [brand]);
  return (
    <VariableContextProvider key={brand} value={variables}>
      {children}
    </VariableContextProvider>
  );
}
