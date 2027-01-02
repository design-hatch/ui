import { type ReactNode, useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@ui/admin/confirm-dialog";
import type { DialogProps } from "@ui/admin/dialog";

type Submit = NonNullable<DialogProps["onSubmit"]>;

type Words = {
  title?: string;
  /** 写清会丢什么 */
  message?: string;
  /** 留下来接着填 */
  stay?: string;
  leave?: string;
};

/** 还有修改没存就要离开时问一声。换页面由项目的路由拦下来，再打开它，做法见 screens/guarded.tsx */
export const LeaveDialog = ({
  open,
  onClose,
  onLeave,
  onClosed,
  title = "离开这一页？",
  message = "还有修改没有保存，离开后会丢失。",
  stay = "继续填写",
  leave = "离开",
}: Words & {
  open: boolean;
  /** 确认框关上了。点了离开也会调，在 onLeave 之后 */
  onClose: () => void;
  onLeave: () => void;
  /** 关好了，焦点也还回去了 */
  onClosed?: () => void;
}) => (
  <ConfirmDialog
    open={open}
    onOpenChange={onClose}
    title={title}
    message={message}
    cancelLabel={stay}
    confirmLabel={leave}
    onConfirm={onLeave}
    onClosed={onClosed}
  />
);

/**
 * 弹窗和抽屉用：填了一半要关时先问一声。leave 传给 onOpenChange；onSubmit 外面包一层 submitting，
 * 提交成功后那一次关闭就不问了；guard 写在弹窗或抽屉里面，才会叠在它上面。
 * close 里清掉填的内容。words 换掉默认的几句话
 */
export function useLeaveGuard(
  dirty: boolean,
  close: () => void,
  words: Words = {},
): { leave: () => void; submitting: (submit: Submit) => Submit; guard: ReactNode } {
  const [asking, setAsking] = useState(false);
  /** 刚提交成功，对话框马上会自己关 */
  const sent = useRef(false);
  // 内容清掉、换成新的以后重新算
  useEffect(() => {
    if (!dirty) sent.current = false;
  }, [dirty]);
  return {
    leave: () => {
      if (dirty && !sent.current) return setAsking(true);
      sent.current = false;
      close();
    },
    submitting: (submit) => async (data) => {
      const result = await submit(data);
      sent.current = result !== false;
      return result;
    },
    guard: (
      <LeaveDialog
        title="放弃填写的内容？"
        message="还没有保存，关闭后填好的内容会丢失。"
        leave="放弃"
        {...words}
        open={asking}
        onClose={() => setAsking(false)}
        onLeave={close}
      />
    ),
  };
}

/**
 * 同一页里换到别的一项时用，例如换角色、换设置的分类：改过没保存的先问一声，放弃了再换。
 * onDiscard 把没保存的改回去；guard 写在页面里
 */
export function useSwitchGuard(
  dirty: boolean,
  onDiscard: () => void,
  words: Words = {},
): { switchTo: (run: () => void) => void; guard: ReactNode } {
  const [asking, setAsking] = useState(false);
  const [next, setNext] = useState<() => void>();
  /** 打开时的几句话。放弃以后修改就没有了，对话框淡出时里面的数字不能跟着变 */
  const [shown, setShown] = useState(words);
  const [left, setLeft] = useState(false);
  return {
    switchTo: (run) => {
      if (!dirty) return run();
      setNext(() => run);
      setShown(words);
      setAsking(true);
    },
    guard: (
      <LeaveDialog
        title="不保存刚才的修改？"
        message="还有修改没有保存，继续的话会丢失。"
        stay="继续修改"
        leave="不保存"
        {...shown}
        open={asking}
        onClose={() => setAsking(false)}
        onLeave={() => {
          onDiscard();
          setLeft(true);
        }}
        // 等焦点还回去再做：接着要打开别的对话框时，焦点才不会被抢走
        onClosed={() => {
          if (left) next?.();
          setLeft(false);
        }}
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

/** 整页用：有没保存的修改时，刷新、关标签页会问一声，也告诉外面的路由要不要拦 */
export function useUnsaved(unsaved: boolean, onUnsavedChange?: (unsaved: boolean) => void) {
  useUnloadWarning(unsaved);
  const report = useRef(onUnsavedChange);
  useEffect(() => {
    report.current = onUnsavedChange;
  });
  useEffect(() => {
    report.current?.(unsaved);
  }, [unsaved]);
}
