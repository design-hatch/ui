import { useEffect, useRef } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

/** 还有修改没存就要离开时问一声。换页面由项目的路由拦下来，再打开它，做法见 screens/forms.tsx */
export function LeaveDialog({
  open,
  onStay,
  onLeave,
}: {
  open: boolean;
  onStay: () => void;
  onLeave: () => void;
}) {
  // 点了“离开”，确认框也会跟着关，这时不算留下
  const leaving = useRef(false);
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={() => {
        if (!leaving.current) onStay();
        leaving.current = false;
      }}
      title="离开这一页？"
      description="还有修改没有保存，离开后会丢失。"
      cancelLabel="继续填写"
      confirmLabel="离开"
      onConfirm={() => {
        leaving.current = true;
        onLeave();
      }}
    />
  );
}

/** 刷新、关掉标签页时，由浏览器问一声。文字是浏览器自己的，改不了 */
export function useUnloadWarning(unsaved: boolean) {
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [unsaved]);
}
