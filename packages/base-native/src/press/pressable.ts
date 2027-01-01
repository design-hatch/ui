import type { PressableProps } from "react-native";
import { allSides, isInactive, type PressStatus } from "./internal/press-state";
import { useSwept } from "./internal/swept";
import { useTouchArea } from "./internal/touch-area";

export type { PressStatus } from "./internal/press-state";

export type PressableOptions = {
  /** 点按时调用。不能点的时候不会调用 */
  onPress?: () => void;
  /** 禁用：点了没有反应。默认不禁用 */
  disabled?: boolean;
  /** 点了以后事情做到哪一步，默认 idle */
  status?: PressStatus;
  /** 列表里的一条：横着划过再松手不算点击。按下的样子也要跟着去掉，见 swept */
  row?: boolean;
};

export type PressableState = {
  /** 现在点了没有反应：禁用、正在做，或者做完了又没传 onPress。画成什么样由组件库定，正在做不等于禁用的样子 */
  inactive: boolean;
  /** 传了 row 才会变：这一下已经横着划过，不算点击了。按下的样子写成 pressed && !swept */
  swept: boolean;
  /**
   * 展开到 Pressable 上：能不能点，点了做什么，量高度和按它补到 48 的点按区域。
   * 要自己写 hitSlop 或 onLayout 时写在后面盖掉；盖掉 onLayout 就量不到高度，hitSlop 也要一起写
   */
  props: Pick<
    PressableProps,
    | "disabled"
    | "hitSlop"
    | "onLayout"
    | "onPress"
    | "onTouchStart"
    | "onTouchMove"
    | "onTouchEnd"
    | "onTouchCancel"
  >;
};

/**
 * 一个能点的控件现在能不能点。规格见 docs/mobile/behavior.md。
 * 按下时画成什么样由组件库用 Pressable 自己的按下状态做
 */
export function usePressable({
  onPress,
  disabled,
  status = "idle",
  row = false,
}: PressableOptions): PressableState {
  const { slop, measure } = useTouchArea();
  const sweep = useSwept(onPress);
  const inactive = isInactive({ disabled, status, pressable: onPress !== undefined });
  return {
    inactive,
    swept: row && sweep.swept,
    props: {
      disabled: inactive,
      hitSlop: allSides(slop),
      onLayout: measure,
      ...(row ? sweep.props : { onPress }),
    },
  };
}
