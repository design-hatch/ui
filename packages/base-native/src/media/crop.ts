import { useEffect, useState } from "react";
import type { AccessibilityActionEvent, ViewProps, ViewStyle } from "react-native";
import {
  type ComposedGesture,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
} from "react-native-gesture-handler";
import {
  type AnimatedStyle,
  cancelAnimation,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import {
  type CropArea,
  coveredWidth,
  cropAreaOf,
  cropReach,
  settleCrop,
  type Size,
} from "./internal/crop-math";
import type { Motion } from "../motion/motion";
import { clamp, resist } from "../internal/range";

export type { CropArea, Size } from "./internal/crop-math";

export type CropTexts = {
  /** 读屏念的名字，例如“裁剪图片” */
  label: string;
  /** 读屏念的当前内容，zoom 已经留一位小数，例如“放大到 1.5 倍” */
  zoomed: (zoom: number) => string;
  /** 读屏操作的名字 */
  zoomIn: string;
  zoomOut: string;
  left: string;
  right: string;
  up: string;
  down: string;
};

export type CropOptions = {
  /** 所在组件库的那一份动效：松手后归位、拖动时显出网格线 */
  motion: Motion;
  /** 原图的宽和高 */
  imageSize: Size;
  /** 框在屏幕上的位置和大小，相对手势所在的那一块。放哪里由组件库定 */
  frame: Size & { left: number; top: number };
  /** 框的宽除以高。不从 frame 算：那里取整过，裁出来的比例会差一点 */
  aspect: number;
  /** 最多放大几倍，1 是刚好铺满框 */
  maxZoom: number;
  /** 一开始调用一次，之后每次松手调用 */
  onCropChange: (area: CropArea) => void;
  texts: CropTexts;
};

export type CropState = {
  /** 接在铺满的那一块上：拖动和双指缩放可以一起 */
  gesture: ComposedGesture;
  /** 展开到手势里面的那个 View 上 */
  surface: ViewProps;
  /** 放图片的 Animated.View 的 style：没放大时的位置和大小，加上跟着手指的变化 */
  picture: [ViewStyle, AnimatedStyle<ViewStyle>];
  /** 手指按着图片时走到 1，松开回到 0，网格线跟着它淡入淡出 */
  touching: SharedValue<number>;
};

/** 读屏每次放大、缩小多少倍，挪动框的几分之一 */
const ZOOM_STEP = 1.25;
const MOVE_STEP = 0.1;

/**
 * 框不动，拖动和双指缩放下面的图，松手后图片始终铺满框。规格见 docs/mobile/behavior.md。
 * 换图、换框的比例要换 key 重新挂载，这里不重新开始
 */
export function useCrop({
  motion,
  imageSize,
  frame,
  aspect,
  maxZoom,
  onCropChange,
  texts,
}: CropOptions): CropState {
  const { move } = motion;
  const middle = { x: frame.left + frame.width / 2, y: frame.top + frame.height / 2 };
  const covered = coveredWidth(imageSize, aspect);
  /** 没放大时，原图的 1 在屏幕上是多少 */
  const unit = frame.width / covered;
  /** 框的中心对着原图的哪一点。手指拖过头时会超出范围，显示时再打折 */
  const x = useSharedValue(imageSize.width / 2);
  const y = useSharedValue(imageSize.height / 2);
  const zoom = useSharedValue(1);

  const [zoomed, setZoomed] = useState(1);
  const report = (by: number, centerX: number, centerY: number) => {
    setZoomed(by);
    onCropChange(cropAreaOf(imageSize, aspect, { zoom: by, x: centerX, y: centerY }));
  };
  // 不拖也有一个范围，马上就能用。换了图会重新挂载，所以只在一开始调用
  useEffect(() => report(1, imageSize.width / 2, imageSize.height / 2), []);

  /** 归位到最近的、图片铺满框的地方，并交出范围 */
  const settle = (toZoom: number, toX: number, toY: number) => {
    "worklet";
    const to = settleCrop(imageSize, aspect, maxZoom, { zoom: toZoom, x: toX, y: toY });
    zoom.set(move(to.zoom));
    x.set(move(to.x));
    y.set(move(to.y));
    scheduleOnRN(report, to.zoom, to.x, to.y);
  };

  /** 几个手势正在进行：拖动和缩放可以一起 */
  const active = useSharedValue(0);
  /** 两指中间离框的中心多远 */
  const focus = useSharedValue({ x: 0, y: 0 });
  const grab = () => {
    "worklet";
    active.set(active.get() + 1);
    cancelAnimation(zoom);
    cancelAnimation(x);
    cancelAnimation(y);
  };
  /** 现在原图的 1 在屏幕上是多少 */
  const scaleAt = (by: number) => {
    "worklet";
    return unit * resist(by, 1, maxZoom);
  };
  /** 缩放到 next 倍时，框的中心该对着哪里：两指中间的那一点不动 */
  const around = (next: number) => {
    "worklet";
    const shift = 1 / scaleAt(zoom.get()) - 1 / scaleAt(next);
    return { x: x.get() + focus.get().x * shift, y: y.get() + focus.get().y * shift };
  };
  const release = () => {
    "worklet";
    active.set(active.get() - 1);
    if (active.get() > 0) return;
    const by = clamp(zoom.get(), 1, maxZoom);
    const to = around(by);
    settle(by, to.x, to.y);
  };

  const touching = useSharedValue(0);
  const pan = usePanGesture({
    // 一按下就算，外面能滚动时也不让它抢走
    minDistance: 0,
    onBegin: () => {
      "worklet";
      touching.set(move(1, "fast"));
    },
    onActivate: grab,
    onUpdate: (event) => {
      "worklet";
      const scale = scaleAt(zoom.get());
      x.set(x.get() - event.changeX / scale);
      y.set(y.get() - event.changeY / scale);
    },
    onDeactivate: release,
    onFinalize: () => {
      "worklet";
      touching.set(move(0, "fast"));
    },
  });
  const pinch = usePinchGesture({
    onActivate: grab,
    onUpdate: (event) => {
      "worklet";
      focus.set({ x: event.focalX - middle.x, y: event.focalY - middle.y });
      const next = zoom.get() * event.scaleChange;
      const to = around(next);
      zoom.set(next);
      x.set(to.x);
      y.set(to.y);
    },
    onDeactivate: release,
  });
  const gesture = useSimultaneousGestures(pan, pinch);

  const moved = useAnimatedStyle(() => {
    const by = resist(zoom.get(), 1, maxZoom);
    const { left, right, top, bottom } = cropReach(imageSize, aspect, by);
    const scale = unit * by;
    return {
      transform: [
        { translateX: (imageSize.width / 2 - resist(x.get(), left, right)) * scale },
        { translateY: (imageSize.height / 2 - resist(y.get(), top, bottom)) * scale },
        { scale: by },
      ],
    };
  });

  // 读屏时不能拖，换成几个操作
  const act = ({ nativeEvent: { actionName } }: AccessibilityActionEvent) => {
    const by = zoom.get();
    const step = (covered / by) * MOVE_STEP;
    if (actionName === "increment") settle(by * ZOOM_STEP, x.get(), y.get());
    else if (actionName === "decrement") settle(by / ZOOM_STEP, x.get(), y.get());
    else if (actionName === "left") settle(by, x.get() + step, y.get());
    else if (actionName === "right") settle(by, x.get() - step, y.get());
    else if (actionName === "up") settle(by, x.get(), y.get() + step);
    else if (actionName === "down") settle(by, x.get(), y.get() - step);
  };

  const width = imageSize.width * unit;
  const height = imageSize.height * unit;
  return {
    gesture,
    surface: {
      collapsable: false,
      accessible: true,
      accessibilityRole: "adjustable",
      accessibilityLabel: texts.label,
      accessibilityValue: { text: texts.zoomed(Math.round(zoomed * 10) / 10) },
      accessibilityActions: [
        { name: "increment", label: texts.zoomIn },
        { name: "decrement", label: texts.zoomOut },
        { name: "left", label: texts.left },
        { name: "right", label: texts.right },
        { name: "up", label: texts.up },
        { name: "down", label: texts.down },
      ],
      onAccessibilityAction: act,
    },
    picture: [
      {
        position: "absolute",
        left: middle.x - width / 2,
        top: middle.y - height / 2,
        width,
        height,
      },
      moved,
    ],
    touching,
  };
}
