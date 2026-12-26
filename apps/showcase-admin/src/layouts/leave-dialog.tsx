import { type ReactNode, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

type Words = {
  title?: string;
  /** 写清会丢什么 */
  description?: string;
  /** 留下来接着填 */
  stay?: string;
  leave?: string;
};

/** 还有修改没存就要离开时问一声。换页面由项目的路由拦下来，再打开它，做法见 screens/forms.tsx */
export const LeaveDialog = ({
  open,
  onClose,
  onLeave,
  title = "离开这一页？",
  description = "还有修改没有保存，离开后会丢失。",
  stay = "继续填写",
  leave = "离开",
}: Words & {
  open: boolean;
  /** 确认框关上了。点了离开也会调，在 onLeave 之后 */
  onClose: () => void;
  onLeave: () => void;
}) => (
  <ConfirmDialog
    open={open}
    onOpenChange={onClose}
    title={title}
    description={description}
    cancelLabel={stay}
    confirmLabel={leave}
    onConfirm={onLeave}
  />
);

/**
 * 弹窗和抽屉用：填了一半要关时先问一声。leave 代替直接关，guard 写在弹窗或抽屉里面，才会叠在它上面。
 * words 换掉默认的几句话
 */
export function useLeaveGuard(
  dirty: boolean,
  close: () => void,
  words: Words = {},
): { leave: () => void; guard: ReactNode } {
  const [asking, setAsking] = useState(false);
  return {
    leave: () => (dirty ? setAsking(true) : close()),
    guard: (
      <LeaveDialog
        title="放弃填写的内容？"
        description="还没有保存，关闭后填好的内容会丢失。"
        leave="放弃"
        {...words}
        open={asking}
        onClose={() => setAsking(false)}
        onLeave={close}
      />
    ),
  };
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
