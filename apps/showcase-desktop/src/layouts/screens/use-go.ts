import { type HistoryState, useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import type { ScreenName } from "../names";
import { useHere } from "../use-here";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** 打开时就搜这个，例如在一个项目里没有找到，到全部内容里去搜 */
    query?: string;
    /** 聊天打开哪个会话 */
    conversation?: string;
    /** 项目计划选中哪个文件 */
    file?: string;
    /** 已经在这一屏时又来了一次，每次不一样 */
    again?: number;
  }
}

/** 登录成功、点“下一步”这类要换一屏的：在 screens/ 里接上，页面自己不引用路由。台子会跟着换大小 */
export function useGo() {
  const router = useRouter();
  const here = useHere();
  /** state 是带给下一屏的，刷新、返回时还在；从目录打开的没有。要带什么先在 HistoryState 里写明 */
  return (name: ScreenName, state?: HistoryState) => {
    // 接口回来得晚，人已经离开这一屏时不再跳
    if (!here.current) return;
    const to = { to: "/layout/$name", params: { name } } as const;
    // 已经在这一屏，例如在聊天里点了说另一个会话的通知：不多一条历史记录，不然后退时有一下什么都不变
    void router.navigate(
      router.matchRoute(to)
        ? { ...to, state: { ...state, again: Date.now() }, replace: true }
        : { ...to, state },
    );
  };
}

/** 已经在这一屏时又带着东西来了一次。第一次来的由各处的初始值管 */
export function useCameAgain(run: (state: HistoryState) => void) {
  const { history } = useRouter();
  const again = useRouterState({ select: ({ location }) => location.state.again });
  const seen = useRef(again);
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    if (seen.current === again) return;
    seen.current = again;
    if (again !== undefined) latest.current(history.location.state);
  }, [again, history]);
}
