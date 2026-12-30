import { useUnstableNativeVariable } from "nativewind";

// 在 JS 里读主题变量。主题里只声明一次的变量，编译后直接写进类名、读不到；项目在 :root 里覆盖过才读得到

/** 类型声明按网页端写成无参函数，原生端实际接收变量名 */
const useNativeVariable = useUnstableNativeVariable as unknown as (name: string) => unknown;

/** 控件高度现在是多少，算点按区域用。项目没覆盖时用 fallback */
export function useControlHeight(size: "sm" | "lg" | "xl", fallback: number): number {
  const value = useNativeVariable(`--height-soft-control-${size}`);
  const height = typeof value === "number" ? value : Number.parseFloat(String(value));
  return Number.isFinite(height) ? height : fallback;
}

/** 项目换没换 regular 这一档的字体或字重 */
export function useCustomRegularFont(): boolean {
  const family = useNativeVariable("--soft-font-family-regular");
  const weight = useNativeVariable("--soft-font-weight-regular");
  return family !== undefined || weight !== undefined;
}
