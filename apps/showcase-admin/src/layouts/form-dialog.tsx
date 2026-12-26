import { type ReactNode, useEffect, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Dialog, type DialogProps } from "@/components/ui/dialog";
import { useLeaveGuard } from "./leave-dialog";
import { useSubmit } from "./use-submit";

/**
 * 填几项再提交的对话框：填了一半要关先问一声，提交中不能改也不能关，没成功把原因写在最上面。
 * 里面填了什么由外面管，打开时重新来过，见 useOpened
 */
export function FormDialog({
  open,
  title,
  size,
  submitLabel,
  dirty,
  check,
  onSubmit,
  onClose,
  focusAfterClose,
  children,
}: Pick<DialogProps, "open" | "title" | "size" | "focusAfterClose" | "children"> & {
  /** 写动作，例如“新建” */
  submitLabel: string;
  /** 填过、改过，还没提交 */
  dirty: boolean;
  /** 填对了没有 */
  check: () => boolean;
  /** 没成功时返回原因 */
  onSubmit: () => Promise<string | undefined>;
  onClose: () => void;
}) {
  const { status, failure, failures, submit, reset } = useSubmit(onSubmit);
  const busy = status === "busy";
  const [hidden, setHidden] = useState(false);
  const [was, setWas] = useState(false);
  if (open !== was) {
    setWas(open);
    if (open) reset();
  }

  /** 提交时焦点在哪里，没成功要放回去：提交中里面点不了，焦点会掉出来 */
  const from = useRef<Element | null>(null);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (failures === 0) return;
    if (from.current instanceof HTMLElement) from.current.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "nearest" });
  }, [failures]);

  const { leave, guard } = useLeaveGuard(dirty, onClose);
  const send = async () => {
    if (busy || !check()) return;
    from.current = document.activeElement;
    setHidden(false);
    if (await submit()) onClose();
  };
  return (
    <Dialog
      open={open}
      onOpenChange={leave}
      title={title}
      size={size}
      busy={busy}
      onSubmit={send}
      focusAfterClose={focusAfterClose}
      footer={
        <>
          <Button variant="outline" disabled={busy} onClick={leave}>
            取消
          </Button>
          <Button type="submit" loading={busy}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <div ref={top} inert={busy} className="flex flex-col gap-4">
        {failure && !busy && !hidden && (
          <Banner tone="error" title={`没有成功：${failure}`} onClose={() => setHidden(true)} />
        )}
        {children}
      </div>
      {guard}
    </Dialog>
  );
}

/**
 * 弹窗正开着给谁用。换成新的时调 onOpen 重新填；关的时候什么都不动，返回的还是刚才那个，
 * 离开的动画播完之前里面的字不会变
 */
export function useOpened<Target extends object>(
  target: Target | undefined,
  onOpen: (target: Target) => void,
): Target | undefined {
  const [{ now, last }, setOpened] = useState<{ now?: Target; last?: Target }>({});
  if (target === now) return last;
  setOpened({ now: target, last: target ?? last });
  if (target) onOpen(target);
  return target ?? last;
}
