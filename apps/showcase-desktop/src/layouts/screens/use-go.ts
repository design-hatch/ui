import { type HistoryState, useNavigate } from "@tanstack/react-router";
import type { ScreenName } from "../names";
import { useHere } from "../use-here";

/** 登录成功、点“下一步”这类要换一屏的：在 screens/ 里接上，页面自己不引用路由。台子会跟着换大小 */
export function useGo() {
  const navigate = useNavigate();
  const here = useHere();
  /** state 是带给下一屏的，刷新、返回时还在；从目录打开的没有。要带什么先在 HistoryState 里写明 */
  return (name: ScreenName, state?: HistoryState) => {
    // 接口回来得晚，人已经离开这一屏时不再跳
    if (here.current) void navigate({ to: "/layout/$name", params: { name }, state });
  };
}
