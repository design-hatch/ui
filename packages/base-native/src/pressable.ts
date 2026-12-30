import type { AccessibilityRole, PressableProps } from "react-native";

// 这里现在只有类型。阶段 3 的 3B 在本文件里实现 usePressable，规格见 docs/mobile/behavior.md。

/**
 * 点了以后事情做到哪一步：idle 是平时，loading 是正在做，done 是做完了，failed 是没做成。
 * 只有会把结果写在自己身上的控件用得到，例如主要按钮；别的一直是 idle
 */
export type PressStatus = "idle" | "loading" | "done" | "failed";

export type PressableOptions = {
  onPress?: () => void;
  disabled?: boolean;
  /** 默认 idle。loading 时不能点；done 时没传 onPress 也不能点；failed 时再点就是重试 */
  status?: PressStatus;
  /** 读屏念的名字。不传就念里面的文字；里面的文字会原位更换的要传，换的过程里新旧两份同时在 */
  label?: string;
  /** 读屏念的角色，默认 button */
  role?: AccessibilityRole;
  /** 是不是选中的那一个，例如筛选标签。不是这类控件就不传 */
  selected?: boolean;
  /** 它控制的内容展开了没有，例如折叠面板的标题。不是这类控件就不传 */
  expanded?: boolean;
  /** 读屏接着念的当前内容，例如选择框里选好的值 */
  value?: string;
  /** 画出来有多高。不到 48 时，四边的点按区域各往外补上差的一半 */
  height?: number;
};

export type PressableState = {
  /** 现在点了没有反应：禁用、正在做，或者做完了又没传 onPress。画成什么样由组件库定，正在做不等于禁用的样子 */
  inactive: boolean;
  /** 展开到 Pressable 上：读屏的角色、名字和状态，能不能点，点按区域，点了做什么 */
  props: Pick<
    PressableProps,
    | "accessibilityRole"
    | "accessibilityLabel"
    | "accessibilityState"
    | "accessibilityValue"
    | "disabled"
    | "hitSlop"
    | "onPress"
  >;
};

/** 3B 实现的 usePressable 是这个类型；实现以后删掉这一行 */
export type UsePressable = (options: PressableOptions) => PressableState;
