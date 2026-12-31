import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  type PressableProps,
  StyleSheet,
  useWindowDimensions,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { type PanGesture, usePanGesture } from "react-native-gesture-handler";
import {
  type AnimatedStyle,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Motion } from "../motion/motion";
import { claimRow, type OpenRow, releaseRow, touchRow } from "./open-row";
import { sweptSideways } from "../press/internal/press-state";
import type { RowAction } from "../accessibility/row-actions";
import {
  pastEnd,
  pastHalf,
  restOffset,
  startsAtEdge,
  type SwipeStage,
  swipeOffset,
  swipeRelease,
  swipeStart,
} from "./internal/swipe-release";

export type { SwipeStage } from "./internal/swipe-release";

export type SwipeTexts = {
  /** 读屏操作的名字 */
  remove: string;
  confirm: string;
  cancel: string;
  /** 换成“确认删除”以后读屏念的一句，说明还要再选一次 */
  ask: string;
};

export type SwipeRowOptions = {
  /** 所在组件库的那一份动效：松手后归位、删掉以后收起这一行 */
  motion: Motion;
  /** 每个按钮多宽，都一样 */
  button: number;
  /** “确认删除”多宽 */
  confirm: number;
  /** 从左到右排，删除不写在这里 */
  actions: readonly { label: string; onPress: () => void }[];
  /** 传了才有删除，在最右边。这一行收起以后才调用；返回的 Promise 出错时，这一行恢复原样 */
  onDelete?: () => void | Promise<unknown>;
  /** 一开始停在哪，之后由它自己记着 */
  defaultStage?: "open" | "confirm";
  disabled?: boolean;
  /** 手指滑过一半、松手就会展开时调用，组件库在这里震一下。滑回去再滑过来会再调用 */
  onThreshold?: () => void;
  texts: SwipeTexts;
};

export type SwipeRow = {
  stage: SwipeStage;
  /** 删除按钮上写不写“确认删除”。收回的过程里不变回去，下次展开才换 */
  asking: boolean;
  /** 全部按钮一共多宽，也是按钮那一条的最小宽度：没全露出来时按钮不会被挤窄 */
  total: number;
  /** 最外层 Animated.View 的 style：裁掉多出来的部分，删掉时收起 */
  frame: [ViewStyle, AnimatedStyle<ViewStyle>];
  /** 接在 frame 里面的那个 View 上 */
  gesture: PanGesture;
  /** 展开到手势里面的那个 View 上 */
  row: Pick<
    ViewProps,
    "collapsable" | "onLayout" | "onTouchStart" | "onMoveShouldSetResponderCapture"
  >;
  /** 放条目的 Animated.View 的 style */
  slide: AnimatedStyle<ViewStyle>;
  /** 传给包住条目的 RowActions */
  rowActions: readonly RowAction[];
  /** 展开时盖在条目上的一层 Pressable，点了是收回，不是打开条目。收着时没有 */
  cover: PressableProps | undefined;
  /** 展开到放按钮的那一条 Animated.View 上：贴着右边，跟着露出来 */
  strip: Pick<ViewProps, "accessibilityElementsHidden" | "importantForAccessibility"> & {
    style: [ViewStyle, AnimatedStyle<ViewStyle>];
  };
  /** 放删除按钮的 Animated.View 的 style，在 strip 里面：换成“确认删除”时盖住别的按钮 */
  danger: [ViewStyle, AnimatedStyle<ViewStyle>];
  /** 点了第 index 个操作：先收回，再做 */
  press: (index: number) => void;
  /** 点了删除按钮：第一次换成“确认删除”，再点才删 */
  pressDelete: () => void;
};

/** 一行往左滑出操作：怎么跟手、松手去哪、删除怎么确认。规格见 docs/mobile/behavior.md */
export function useSwipeRow({
  motion,
  button,
  confirm,
  actions,
  onDelete,
  defaultStage,
  disabled = false,
  onThreshold,
  texts,
}: SwipeRowOptions): SwipeRow {
  const { move, duration, easing } = motion;
  const canDelete = onDelete !== undefined;
  const count = actions.length + (canDelete ? 1 : 0);
  const total = count * button;
  const { width: screen } = useWindowDimensions();

  const [stage, setStage] = useState<SwipeStage>(defaultStage ?? "closed");
  const [asking, setAsking] = useState(defaultStage === "confirm");
  const [leaving, setLeaving] = useState(false);

  /** 这一行往左走了多少，不大于 0 */
  const offset = useSharedValue(restOffset(stage, total, confirm));
  /** 删除按钮盖住了多少别的按钮，1 是全部 */
  const spread = useSharedValue(stage === "confirm" ? 1 : 0);
  const width = useSharedValue(0);
  const height = useSharedValue(0);
  /** 确认删除以后从 1 到 0 */
  const left = useSharedValue(1);
  const settled = useSharedValue<SwipeStage>(stage);

  const settle = (next: SwipeStage) => {
    "worklet";
    settled.set(next);
    offset.set(move(restOffset(next, total, confirm)));
    // 收回时不变，免得一边往回走一边又露出别的按钮
    if (next !== "closed") spread.set(move(next === "confirm" ? 1 : 0));
  };
  const go = (next: SwipeStage) => {
    settle(next);
    setStage(next);
    if (next !== "closed") setAsking(next === "confirm");
  };

  const latest = useRef(go);
  useEffect(() => {
    latest.current = go;
  });
  const [row] = useState<OpenRow>(() => ({ close: () => latest.current("closed") }));
  useEffect(() => {
    if (stage === "closed") releaseRow(row);
    else claimRow(row);
  }, [stage, row]);
  useEffect(() => () => releaseRow(row), [row]);

  /**
   * 手指按下的位置。滑了多远用它来算，不用 translationX：iOS 会丢掉认出横滑之前走的那一段，
   * 应用刚打开、正卡着的时候能丢掉大半，明明滑够了却又收回去
   */
  const down = useSharedValue(0);
  const from = useSharedValue(0);
  const ignored = useSharedValue(false);
  const half = useSharedValue(false);
  const full = useSharedValue(false);
  const start = () => {
    claimRow(row);
    if (stage === "closed") setAsking(false);
  };
  const cross = () => onThreshold?.();
  const gesture = usePanGesture({
    enabled: !disabled && !leaving && count > 0,
    // 竖着滑留给列表滚动；收着的时候往右滑也不管
    activeOffsetX: stage === "closed" ? -10 : [-10, 10],
    failOffsetX: stage === "closed" ? 10 : [-screen, screen],
    failOffsetY: [-10, 10],
    onBegin: (event) => {
      "worklet";
      down.set(event.absoluteX);
    },
    onActivate: (event) => {
      "worklet";
      ignored.set(startsAtEdge(down.get(), screen));
      if (ignored.get()) return;
      if (settled.get() === "closed") spread.set(0);
      from.set(swipeStart(offset.get(), event.absoluteX - down.get()));
      half.set(pastHalf(offset.get(), total));
      full.set(settled.get() === "confirm");
      scheduleOnRN(start);
    },
    onUpdate: (event) => {
      "worklet";
      if (ignored.get()) return;
      const wanted = from.get() + event.absoluteX - down.get();
      offset.set(swipeOffset(wanted, total, canDelete));

      const past = pastHalf(wanted, total);
      if (past !== half.get()) {
        half.set(past);
        if (past) scheduleOnRN(cross);
      }
      if (!canDelete || settled.get() === "confirm") return;
      const end = pastEnd(wanted, total, width.get());
      if (end === full.get()) return;
      full.set(end);
      spread.set(move(end ? 1 : 0));
      scheduleOnRN(setAsking, end);
    },
    onDeactivate: (event) => {
      "worklet";
      if (ignored.get()) return;
      const next = swipeRelease({
        velocity: event.velocityX,
        half: half.get(),
        full: full.get(),
      });
      settle(next);
      scheduleOnRN(setStage, next);
    },
  });

  const remove = () => {
    if (leaving) return;
    setLeaving(true);
    left.set(
      withTiming(0, { duration: duration.normal, easing: easing.exit }, (finished) => {
        if (finished) scheduleOnRN(finish);
      }),
    );
  };
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const finish = async () => {
    try {
      await onDelete?.();
    } catch {
      // 没删成，下面恢复原样；怎么提示由使用方决定
    }
    // 使用方删掉这一条以后，要等下一次渲染才会卸载
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!mounted.current) return;
        offset.set(0);
        left.set(move(1));
        settled.set("closed");
        setStage("closed");
        setLeaving(false);
      }),
    );
  };

  /** 手指按下的位置，用来判断是不是横着划过 */
  const touch = useRef({ x: 0, y: 0 });

  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));
  const shown = useAnimatedStyle(() => ({ width: Math.max(0, -offset.get()) }));
  const danger = useAnimatedStyle(() => {
    const begin = (1 - spread.get()) * (total - button);
    return { left: begin, width: Math.max(button, -offset.get() - begin) };
  });
  const collapse = useAnimatedStyle(() => ({
    opacity: left.get(),
    // 平时由内容撑开。不能只在删除时才加这个样式：拿掉以后高度会留在 0
    height: left.get() === 1 ? "auto" : left.get() * height.get(),
  }));

  const ask = () => {
    go("confirm");
    AccessibilityInfo.announceForAccessibilityWithOptions(texts.ask, { queue: true });
  };
  const rowActions: readonly RowAction[] = disabled
    ? []
    : stage === "confirm"
      ? [
          { name: "confirm-delete", label: texts.confirm, onPress: remove },
          { name: "cancel-delete", label: texts.cancel, onPress: () => go("closed") },
        ]
      : [
          ...actions.map(({ label, onPress }) => ({ name: label, label, onPress })),
          ...(canDelete ? [{ name: "delete", label: texts.remove, onPress: ask }] : []),
        ];

  const closed = stage === "closed";
  return {
    stage,
    asking,
    total,
    frame: [styles.frame, collapse],
    gesture,
    row: {
      collapsable: false,
      onTouchStart: ({ nativeEvent: { pageX, pageY } }) => {
        touch.current = { x: pageX, y: pageY };
        touchRow(row);
      },
      // 横着划过就由这一行接过触摸，取消条目的按压，不然松手会打开条目。不能只靠手势来取消：
      // 收着时往右滑、不能左滑时都没有手势，让手势也管这两种又会抢走外层的左右翻页
      onMoveShouldSetResponderCapture: ({ nativeEvent: { pageX, pageY } }) =>
        sweptSideways(pageX - touch.current.x, pageY - touch.current.y),
      onLayout: ({ nativeEvent: { layout } }) => {
        width.set(layout.width);
        // 外层收到 0 时，这里也会报 0，不能记下来
        if (left.get() === 1) height.set(layout.height);
      },
    },
    slide,
    rowActions,
    // 读屏用上面的操作，不念这一块
    cover: closed
      ? undefined
      : {
          accessible: false,
          importantForAccessibility: "no",
          onPress: () => go("closed"),
          style: StyleSheet.absoluteFill,
        },
    strip: {
      accessibilityElementsHidden: closed,
      importantForAccessibility: closed ? "no-hide-descendants" : "auto",
      style: [styles.strip, shown],
    },
    danger: [styles.danger, danger],
    press: (index) => {
      go("closed");
      actions[index]?.onPress();
    },
    pressDelete: stage === "confirm" ? remove : () => go("confirm"),
  };
}

const styles = StyleSheet.create({
  frame: { overflow: "hidden" },
  strip: { position: "absolute", top: 0, bottom: 0, right: 0, overflow: "hidden" },
  danger: { position: "absolute", top: 0, bottom: 0 },
});
