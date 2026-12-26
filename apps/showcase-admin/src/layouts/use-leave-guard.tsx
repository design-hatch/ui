import { type ReactNode, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

/** 填了一半要关时先问一声。leave 代替直接关，guard 写在弹窗或抽屉里面，才会叠在它上面 */
export function useLeaveGuard(
  dirty: boolean,
  close: () => void,
): { leave: () => void; guard: ReactNode } {
  const [asking, setAsking] = useState(false);
  return {
    leave: () => (dirty ? setAsking(true) : close()),
    guard: (
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title="放弃填写的内容？"
        description="还没有保存，关闭后填好的内容会丢失。"
        cancelLabel="继续填写"
        confirmLabel="放弃"
        onConfirm={close}
      />
    ),
  };
}
