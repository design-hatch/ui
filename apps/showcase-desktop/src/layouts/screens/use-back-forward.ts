import { useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { BackForwardProps } from "@/components/ui/title-bar";

/** 走到过最前面的一页，再往前就没有了。刷新以后从现在这一页算 */
let last = 0;

/** 窗口里的前进和后退，接到路由上。退不了、进不了时按钮变灰 */
export function useBackForward(): BackForwardProps {
  const { history } = useRouter();
  const index = useRouterState({ select: ({ location }) => location.state.__TSR_index ?? 0 });
  const [, redraw] = useState(0);
  useEffect(
    () =>
      history.subscribe(({ location, action }) => {
        const now = location.state.__TSR_index ?? 0;
        // 打开新的一页，原来前面的就没了
        last = action.type === "PUSH" ? now : Math.max(last, now);
        redraw(now);
      }),
    [history],
  );
  return {
    onBack: index > 0 ? () => history.back() : undefined,
    onForward: index < last ? () => history.forward() : undefined,
  };
}
