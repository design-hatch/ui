import { useRef, useState } from "react";
import type { GestureResponderEvent, LayoutChangeEvent, PressableProps } from "react-native";
import { allSides, touchSlop, upAndDown } from "./internal/touch-slop";

export type PressableOptions = {
  /** 点按时调用。不能点的时候不会调用 */
  onPress?: () => void;
  /** 禁用：点了没有反应。默认不禁用 */
  disabled?: boolean;
  /** 正在做：点了没有反应，免得做两遍。转圈由组件库画。默认不是 */
  loading?: boolean;
  /** 横着划过再松手不算点击，列表里的一条要传。按下的样子也要跟着去掉，见 swept。默认不是 */
  cancelOnSwipe?: boolean;
  /**
   * 左右紧挨着的一排控件，例如分段控件的每一段、日历的一天：点按区域只补上下，左右补了会伸进旁边那一个。
   * 默认四边都补
   */
  packed?: boolean;
};

export type PressableState = {
  /** 现在点了没有反应：禁用，或者正在做。画成什么样由组件库定，正在做不等于禁用的样子 */
  inactive: boolean;
  /** 传了 cancelOnSwipe 才会变：这一下已经横着划过，不算点击了。按下的样子写成 pressed && !swept */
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
  disabled = false,
  loading = false,
  cancelOnSwipe = false,
  packed = false,
}: PressableOptions): PressableState {
  const { slop, measure } = useTouchArea();
  const sweep = useSwept(onPress);
  const inactive = disabled || loading;

  return {
    inactive,
    swept: cancelOnSwipe && sweep.swept,
    props: {
      disabled: inactive,
      hitSlop: packed ? upAndDown(slop) : allSides(slop),
      onLayout: measure,
      ...(cancelOnSwipe ? sweep.props : { onPress }),
    },
  };
}

/**
 * 量控件画出来多高，返回点按区域上下左右各要往外补多少才到 48；够高时是 undefined。measure 写在 onLayout 上。
 * usePressable 已经用上了，不是按钮也要补够 48 的才直接用，例如拖动的手柄
 */
export function useTouchArea() {
  // 存补多少，不存高度：够高的内容再变高变矮，不用重新渲染
  const [slop, setSlop] = useState(() => touchSlop());

  const [measure] = useState(() => ({ nativeEvent }: LayoutChangeEvent) => {
    setSlop(touchSlop(nativeEvent.layout.height));
  });

  return { slop, measure };
}

/** 条目上横着走过这么多，就不再是点击 */
const SIDEWAYS = 10;

/** 手指从按下算起走了 x、y：是横着划过，不是点击，也不是竖着滚动 */
export function sweptSideways(x: number, y: number): boolean {
  return Math.abs(x) > SIDEWAYS && Math.abs(x) > Math.abs(y);
}

/**
 * 列表里的条目横着划过不算点击，免得左滑、横向滚动时误点。
 * 系统的 Pressable 只看手指有没有离开这一块，条目很宽，横着划过再松手还在里面，会当成点击
 */
function useSwept(onPress: (() => void) | undefined) {
  /** 画面用：一直留到下次按下，免得松手后按下的样子又闪一下 */
  const [swept, setSwept] = useState(false);

  /** 松手时看它。手指离开就清掉，下一次点击不能被上一次划过挡住 */
  const ignore = useRef(false);
  const from = useRef({ x: 0, y: 0 });

  const clear = () => {
    ignore.current = false;
  };

  const props = {
    onTouchStart: ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
      from.current = { x: pageX, y: pageY };
      clear();
      setSwept(false);
    },
    onTouchMove: ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
      if (ignore.current || !sweptSideways(pageX - from.current.x, pageY - from.current.y)) return;
      ignore.current = true;
      setSwept(true);
    },
    // 在 onPress 之后才来
    onTouchEnd: clear,
    onTouchCancel: clear,
    onPress:
      onPress &&
      (() => {
        if (!ignore.current) onPress();
      }),
  } satisfies PressableProps;

  return { swept, props };
}
