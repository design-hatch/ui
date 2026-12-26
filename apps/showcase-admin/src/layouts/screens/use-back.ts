import { useCanGoBack, useRouter } from "@tanstack/react-router";
import { HOME } from "./home";
import { useGo } from "./use-go";

/** 返回上一页。直接打开这一屏时没有上一页，回首页 */
export function useBack() {
  const go = useGo();
  const { history } = useRouter();
  const canGoBack = useCanGoBack();
  return () => {
    if (canGoBack) history.back();
    else go(HOME);
  };
}
