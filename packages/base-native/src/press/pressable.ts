import type { AccessibilityRole, PressableProps, ViewProps } from "react-native";
import { allSides, isInactive, type PressStatus } from "./internal/press-state";
import { spokenState } from "../accessibility/spoken";
import { useSwept } from "./internal/swept";
import { useTouchArea } from "./internal/touch-area";

export type { PressStatus } from "./internal/press-state";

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
  /** 列表里的一条：横着划过再松手不算点击。按下的样子也要跟着去掉，见 swept */
  row?: boolean;
};

export type PressableState = {
  /** 现在点了没有反应：禁用、正在做，或者做完了又没传 onPress。画成什么样由组件库定，正在做不等于禁用的样子 */
  inactive: boolean;
  /** 传了 row 才会变：这一下已经横着划过，不算点击了。按下的样子写成 pressed && !swept */
  swept: boolean;
  /**
   * 展开到 Pressable 上：读屏的角色、名字和状态，能不能点，点了做什么，量高度和按它补到 48 的点按区域。
   * 要自己写 hitSlop 或 onLayout 时写在后面盖掉；盖掉 onLayout 就量不到高度，hitSlop 也要一起写
   */
  props: Pick<
    PressableProps,
    | "accessibilityRole"
    | "accessibilityLabel"
    | "accessibilityState"
    | "accessibilityValue"
    | "disabled"
    | "hitSlop"
    | "onLayout"
    | "onPress"
    | "onTouchStart"
    | "onTouchMove"
    | "onTouchEnd"
    | "onTouchCancel"
  >;
  /**
   * 没传 onPress 时不用 Pressable，把它展开到 View 上：读屏照样念名字和状态，但不念成按钮。
   * 整块念成一句还是分开念，由组件库写 accessible
   */
  view: Pick<ViewProps, "accessibilityLabel" | "accessibilityState" | "accessibilityValue">;
};

/**
 * 一个能点的控件现在能不能点、读屏怎么念。规格见 docs/mobile/behavior.md。
 * 按下时画成什么样由组件库用 Pressable 自己的按下状态做
 */
export function usePressable({
  onPress,
  disabled,
  status = "idle",
  label,
  role = "button",
  selected,
  expanded,
  value,
  row = false,
}: PressableOptions): PressableState {
  const { slop, measure } = useTouchArea();
  const sweep = useSwept(onPress);
  const inactive = isInactive({ disabled, status, pressable: onPress !== undefined });
  const spoken = {
    accessibilityLabel: label,
    ...spokenState({ disabled: inactive, busy: status === "loading", selected, expanded }, value),
  };
  return {
    inactive,
    swept: row && sweep.swept,
    view: spoken,
    props: {
      ...spoken,
      accessibilityRole: role,
      disabled: inactive,
      hitSlop: allSides(slop),
      onLayout: measure,
      ...(row ? sweep.props : { onPress }),
    },
  };
}
