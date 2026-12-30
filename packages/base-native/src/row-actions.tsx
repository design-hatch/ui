import type { ReactNode } from "react";
import type { ViewProps } from "react-native";

// 这里现在只有类型。阶段 3 的 3C 把 RowActions 和 useRowActions 搬进本文件，规格见 docs/mobile/behavior.md。

export type RowAction = {
  /** 同一行里不能重复。长按用 longpress，Android 读屏有专门的手势；其余的写文字就行 */
  name: string;
  /** 读屏在操作列表里念的文字，不显示在画面上 */
  label: string;
  /** 读屏里选中这个操作时执行，做的事要和对应的手势一样 */
  onPress: () => void;
};

export type RowActionsProps = {
  /** 这一层要加的操作，接在更外层的后面。不能和外层重名，不然只执行外层的 */
  actions: readonly RowAction[];
  /** 里面要有用了 useRowActions 的条目，操作才念得到 */
  children: ReactNode;
};

/**
 * 3C 搬来的 RowActions 是这个类型：左滑、长按这些手势读屏时做不了，带手势的外壳用它包住条目，
 * 把等价的操作交下去；几层会合在一起。实现以后删掉这一行
 */
export type RowActionsComponent = (props: RowActionsProps) => ReactNode;

/**
 * 3C 搬来的 useRowActions 是这个类型：条目用它接住外面交下来的操作，结果展开到读屏会念的那个元素上；
 * 外面没有操作时是空的。实现以后删掉这一行
 */
export type UseRowActions = () => Pick<ViewProps, "accessibilityActions" | "onAccessibilityAction">;
