import { useBlocker } from "@tanstack/react-router";
import { type ReactNode, useRef } from "react";
import { LeaveDialog } from "../leave-dialog";

/** 示范怎么接路由：页面说有没有没保存的修改，有就拦下来问一声 */
export function Guarded({
  children,
}: {
  children: (onUnsavedChange: (unsaved: boolean) => void) => ReactNode;
}) {
  const unsaved = useRef(false);
  // 刷新和关掉标签页由页面自己提醒，这里只管换页面
  const blocker = useBlocker({
    shouldBlockFn: () => unsaved.current,
    enableBeforeUnload: false,
    withResolver: true,
  });
  return (
    <>
      {children((next) => {
        unsaved.current = next;
      })}
      <LeaveDialog
        open={blocker.status === "blocked"}
        // 已经点了离开的，这一句不起作用
        onClose={() => blocker.reset?.()}
        onLeave={() => blocker.proceed?.()}
      />
    </>
  );
}
