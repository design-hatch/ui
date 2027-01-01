import { useEffect, useState } from "react";
import { createChoiceOnce } from "./internal/choice-once";

export type MenuChoiceOptions = {
  /** 菜单是不是开着。重新打开时，上次没执行的选择作废 */
  visible: boolean;
  /** 选了一项就调用。菜单选完总是收起，使用方不能不关 */
  onClose: () => void;
};

export type MenuChoice = {
  /** 点了一项时调用，run 是这一项要做的事 */
  choose: (run: () => void) => void;
  /** 传给 Overlay 的 onClosed */
  onClosed: () => void;
};

/**
 * 从菜单里选一项：先收起菜单，收完再做那件事，它可能要弹系统的相册、分享面板，那些不会自己排队。
 * 规格见 docs/mobile/behavior.md
 */
export function useMenuChoice({ visible, onClose }: MenuChoiceOptions): MenuChoice {
  const [choice] = useState(createChoiceOnce);
  useEffect(() => {
    if (visible) choice.reset();
  }, [visible, choice]);
  return {
    choose: (run) => {
      if (choice.pick(run)) onClose();
    },
    onClosed: choice.finish,
  };
}
