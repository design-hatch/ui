import { createContext, type ReactNode, useContext } from "react";
import type { ViewProps } from "react-native";

export type RowAction = {
  /** 同一行里不能重复。长按用 longpress，Android 读屏有专门的手势；其余的写文字就行 */
  name: string;
  /** 读屏在操作列表里念的文字，不显示在画面上 */
  label: string;
  /** 读屏里选中这个操作时执行，做的事要和对应的手势一样 */
  onPress: () => void;
};

const Actions = createContext<readonly RowAction[]>([]);

export type RowActionsProps = {
  /** 这一层要加的操作，接在更外层的后面。不能和外层重名，不然只执行外层的 */
  actions: readonly RowAction[];
  /** 里面要有用了 useRowActions 的条目，操作才念得到 */
  children: ReactNode;
};

/** 左滑、长按这些手势，读屏时做不了。用它包住条目，等价的操作就会出现在条目的读屏操作里；几层会合在一起 */
export function RowActions({ actions, children }: RowActionsProps) {
  const outer = useContext(Actions);
  return <Actions value={[...outer, ...actions]}>{children}</Actions>;
}

/** 条目用它接住外面的操作，展开写在读屏会念的那个元素上。自己写的条目要放进左滑操作、长按菜单时也要用 */
export function useRowActions(): Pick<ViewProps, "accessibilityActions" | "onAccessibilityAction"> {
  const actions = useContext(Actions);
  if (actions.length === 0) return {};
  return {
    accessibilityActions: actions.map(({ name, label }) => ({ name, label })),
    onAccessibilityAction: ({ nativeEvent }) =>
      actions.find(({ name }) => name === nativeEvent.actionName)?.onPress(),
  };
}
