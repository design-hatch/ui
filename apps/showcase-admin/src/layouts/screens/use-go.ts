import { type HistoryState, useNavigate } from "@tanstack/react-router";
import type { ScreenName } from "../names";

/** 登录成功、点“下一步”这类要换一屏的：在 screens/ 里接上，页面自己不引用路由 */
export function useGo() {
  const navigate = useNavigate();
  /** state 是带给下一屏的，刷新、返回时还在；从目录打开的没有。要带什么先在 HistoryState 里写明 */
  return (name: ScreenName, state?: HistoryState) =>
    navigate({ to: "/layout/$name", params: { name }, state });
}
