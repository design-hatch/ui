/*
 * 在 JS 里读主题变量，用来知道项目有没有换过字体。
 *
 * 主题里只声明一次的变量，编译后直接写进类名，这里读不到；项目在 :root 里覆盖过的才读得到。
 */

import { useUnstableNativeVariable } from "nativewind";

/** 类型声明按网页端写成无参函数，原生端实际接收变量名 */
const useNativeVariable = useUnstableNativeVariable as unknown as (name: string) => unknown;

/** 项目换没换 regular 这一档的字体或字重 */
export function useCustomRegularFont(): boolean {
  const family = useNativeVariable("--soft-font-family-regular");
  const weight = useNativeVariable("--soft-font-weight-regular");
  return family !== undefined || weight !== undefined;
}
