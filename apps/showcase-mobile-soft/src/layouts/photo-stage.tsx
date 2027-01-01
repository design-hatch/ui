import { type ReactNode, type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { type AccessibilityActionEvent, BackHandler, StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useCompetingGestures,
  useExclusiveGestures,
  useLongPressGesture,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { DURATION, EASING, move } from "@ui/mobile-soft/motion";

/** 两张图之间的空隙 */
const GAP = 16;
const MAX_ZOOM = 5;
/** 双击至少放大到几倍；竖屏里的横图会更大，直到铺满屏幕 */
const DOUBLE_TAP_ZOOM = 2;
/** 拖过了边、缩放过了头以后，越拉越紧 */
const RESISTANCE = 0.3;
/** 放大后松手，按现在的速度再滑多久，单位秒 */
const GLIDE = 0.15;
/** 甩一下就换图、就关闭的速度，单位每秒 */
const FLING = { page: 300, close: 800 };

type Size = { width: number; height: number };
/** 屏幕上的一块 */
export type Rect = Size & { x: number; y: number };

export type PhotoStageHandle = {
  /** 缩回原来的位置再关闭，返回按钮用 */
  close: () => void;
};

export type PhotoStageProps<Photo extends Size & { id: string }> = {
  ref?: Ref<PhotoStageHandle>;
  /** 宽和高只用来算比例 */
  photos: readonly Photo[];
  index: number;
  onIndexChange: (index: number) => void;
  /** 画一张图，铺满给它的地方 */
  renderPhoto: (photo: Photo) => ReactNode;
  /** 从哪里放大出来。不传就直接显示 */
  from?: Rect;
  /** 关闭时这张图要缩回哪里。量不到就原地淡出 */
  measure?: (index: number) => Promise<Rect | undefined>;
  /** 开始关了，状态栏可以还给原来的页面 */
  onClosing: () => void;
  /** 已经关上了，把整个看图页拿掉 */
  onClosed: () => void;
  onPress: () => void;
  onLongPress: () => void;
  onZoomedChange: (zoomed: boolean) => void;
  /** 打开时就放大着，x、y 是图上的哪一点在屏幕中间，从 0 到 1 */
  startZoom?: { zoom: number; x: number; y: number };
  /** 打开时正往下拖到一半，x、y 是离开了屏幕宽、高的几成 */
  startDrop?: { x: number; y: number };
  /** 正中间的提示，换图、拖动时先淡出 */
  center?: ReactNode;
  /** 四周的操作，一往下拖就先淡出，不压在图上 */
  children?: ReactNode;
  /** 读屏念这张图时用 */
  accessibilityLabel: string;
};

function clamp(value: number, min: number, max: number) {
  "worklet";
  return Math.min(max, Math.max(min, value));
}

/** 超出范围的部分打折 */
function resist(value: number, min: number, max: number) {
  "worklet";
  const inside = clamp(value, min, max);
  return inside + (value - inside) * RESISTANCE;
}

function mix(progress: number, from: number, to: number) {
  "worklet";
  return from + (to - from) * progress;
}

/** 图按原比例放到最大 */
function fit(photo: Size, area: Size): Size {
  const scale = Math.min(area.width / photo.width, area.height / photo.height);
  return { width: photo.width * scale, height: photo.height * scale };
}

/** 放大 zoom 倍以后，图的中心最多能离屏幕中心多远，边才不会离开屏幕 */
function reach(base: Size, area: Size, zoom: number) {
  "worklet";
  return {
    x: Math.max(0, (base.width * zoom - area.width) / 2),
    y: Math.max(0, (base.height * zoom - area.height) / 2),
  };
}

/**
 * 全屏看图的手势：左右滑换图，双指或双击放大，放大后拖着看，往下拖关闭，点一下和长按交给外面。
 * 盖在页面最上面，父级要铺满整个屏幕。不放在 Overlay 里：轻提示会被它盖住。
 * 打开时给下面的页面写 importantForAccessibility="no-hide-descendants"：Android 读屏才不会念到被盖住的
 */
export function PhotoStage<Photo extends Size & { id: string }>(props: PhotoStageProps<Photo>) {
  const [area, setArea] = useState<Size>();
  return (
    <View
      onLayout={(event) => setArea(event.nativeEvent.layout)}
      // 顶部栏自己提高了一层，这里不提高会被它盖住
      style={[StyleSheet.absoluteFill, { zIndex: 10 }]}
      accessibilityViewIsModal
      onAccessibilityEscape={() => props.onClosed()}
    >
      {area && <Stage {...props} area={area} />}
    </View>
  );
}

function Stage<Photo extends Size & { id: string }>({
  ref,
  photos,
  index,
  onIndexChange,
  renderPhoto,
  from,
  measure,
  onClosing,
  onClosed,
  onPress,
  onLongPress,
  onZoomedChange,
  startZoom,
  startDrop = { x: 0, y: 0 },
  center,
  children,
  accessibilityLabel,
  area,
}: PhotoStageProps<Photo> & { area: Size }) {
  const last = photos.length - 1;
  const step = area.width + GAP;
  const photo = photos[index];
  const base = photo ? fit(photo, area) : area;

  /** 正在看第几张。松手换图时先改它，React 的 index 随后跟上 */
  const current = useSharedValue(index);
  /** 一排图往左滑了多少 */
  const track = useSharedValue(index * step);
  /** 放大几倍，图的中心离屏幕中心多远。手指拖过头时会超出范围，显示时再打折 */
  const zoom = useSharedValue(startZoom?.zoom ?? 1);
  const x = useSharedValue(startZoom ? (0.5 - startZoom.x) * base.width * startZoom.zoom : 0);
  const y = useSharedValue(startZoom ? (0.5 - startZoom.y) * base.height * startZoom.zoom : 0);
  /** 往下拖着关闭时离开了多远 */
  const dropX = useSharedValue(startDrop.x * area.width);
  const dropY = useSharedValue(startDrop.y * area.height);
  /** 0 在原来的小图那里，1 全屏 */
  const open = useSharedValue(from ? 0 : 1);
  const origin = useSharedValue<Rect | null>(from ?? null);

  useEffect(() => {
    open.set(withTiming(1, { duration: DURATION.slow, easing: EASING.enter }));
  }, [open]);
  // 外面改了第几张，例如删掉了最后一张
  useEffect(() => {
    if (current.get() === index) return;
    current.set(index);
    track.set(index * step);
  }, [index]);
  useAnimatedReaction(
    () => zoom.get() > 1.01,
    (zoomed, before) => {
      if (before !== null && zoomed !== before) scheduleOnRN(onZoomedChange, zoomed);
    },
  );

  const closing = useRef(false);
  const close = async () => {
    if (closing.current) return;
    closing.current = true;
    const to = await measure?.(index).catch(() => undefined);
    onClosing();
    origin.set(to ?? null);
    open.set(
      withTiming(0, { duration: DURATION.normal, easing: EASING.exit }, (finished) => {
        if (finished) scheduleOnRN(onClosed);
      }),
    );
  };
  useImperativeHandle(ref, () => ({ close }));
  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      void close();
      return true;
    });
    return () => listener.remove();
  });

  /** 换到第几张，放大的先还原 */
  const go = (next: number) => {
    "worklet";
    const to = clamp(next, 0, last);
    zoom.set(1);
    x.set(0);
    y.set(0);
    track.set(move(to * step));
    if (to === current.get()) return;
    current.set(to);
    scheduleOnRN(onIndexChange, to);
  };
  /** 放大到几倍、停在哪里，图的边不离开屏幕 */
  const settle = (toZoom: number, toX: number, toY: number, speed: "normal" | "slow") => {
    "worklet";
    const by = clamp(toZoom, 1, MAX_ZOOM);
    const limit = reach(base, area, by);
    zoom.set(move(by, speed));
    x.set(move(clamp(toX, -limit.x, limit.x), speed));
    y.set(move(clamp(toY, -limit.y, limit.y), speed));
  };
  /** 从现在缩放到 next 倍，(atX, atY) 那一点不动时图的中心在哪里 */
  const around = (next: number, atX: number, atY: number) => {
    "worklet";
    const ratio = resist(next, 1, MAX_ZOOM) / resist(zoom.get(), 1, MAX_ZOOM);
    return { x: atX - (atX - x.get()) * ratio, y: atY - (atY - y.get()) * ratio };
  };

  /** 手指在做什么：第一下往哪边走就定下来，中途不变 */
  const mode = useSharedValue<"undecided" | "page" | "close" | "move" | "none">("undecided");
  const start = useSharedValue({ x: 0, y: 0 });
  /** 几个手势正在进行：拖动和缩放可以一起 */
  const active = useSharedValue(0);
  const focus = useSharedValue({ x: 0, y: 0 });
  const grab = () => {
    "worklet";
    active.set(active.get() + 1);
    for (const value of [zoom, x, y, track, dropX, dropY]) cancelAnimation(value);
  };
  const release = (velocity: { x: number; y: number }) => {
    "worklet";
    active.set(active.get() - 1);
    if (active.get() > 0) return;
    const now = mode.get();
    mode.set("undecided");
    if (now === "move") {
      const by = clamp(zoom.get(), 1, MAX_ZOOM);
      const to = around(by, focus.get().x, focus.get().y);
      settle(by, to.x + velocity.x * GLIDE, to.y + velocity.y * GLIDE, "normal");
      return;
    }
    if (
      now === "close" &&
      (velocity.y > FLING.close || (dropY.get() > area.height * 0.15 && velocity.y > -FLING.page))
    ) {
      scheduleOnRN(close);
      return;
    }
    dropX.set(move(0));
    dropY.set(move(0));
    const moved = track.get() / step - current.get();
    if (velocity.x < -FLING.page && moved > 0) go(current.get() + 1);
    else if (velocity.x > FLING.page && moved < 0) go(current.get() - 1);
    else go(current.get() + clamp(Math.round(moved), -1, 1));
  };

  const pan = usePanGesture({
    onBegin: (event) => {
      "worklet";
      start.set({ x: event.absoluteX, y: event.absoluteY });
    },
    onActivate: () => {
      "worklet";
      grab();
      if (mode.get() !== "undecided") return;
      if (zoom.get() > 1.01) mode.set("move");
      // 上一次换图还没停稳就又按住了
      else if (Math.abs(track.get() - current.get() * step) > 1) mode.set("page");
    },
    onUpdate: (event) => {
      "worklet";
      if (mode.get() === "undecided") {
        const right = Math.abs(event.absoluteX - start.get().x);
        const down = event.absoluteY - start.get().y;
        if (right === 0 && down === 0) return;
        mode.set(right > Math.abs(down) ? "page" : down > 0 ? "close" : "none");
      }
      const now = mode.get();
      if (now === "move") {
        x.set(x.get() + event.changeX);
        y.set(y.get() + event.changeY);
      } else if (now === "page") {
        track.set(track.get() - event.changeX);
      } else if (now === "close") {
        dropX.set(dropX.get() + event.changeX);
        dropY.set(dropY.get() + event.changeY);
      }
    },
    onDeactivate: (event) => {
      "worklet";
      // 缩放还在进行时，下一次松手才归位，那时两指中间就是图的中心
      focus.set({ x: x.get(), y: y.get() });
      release({ x: event.velocityX, y: event.velocityY });
    },
  });
  const pinch = usePinchGesture({
    onActivate: () => {
      "worklet";
      grab();
      mode.set("move");
      // 滑到一半、往下拖到一半时放上第二根手指：先归位，改成缩放
      track.set(move(current.get() * step));
      dropX.set(move(0));
      dropY.set(move(0));
    },
    onUpdate: (event) => {
      "worklet";
      const at = { x: event.focalX - area.width / 2, y: event.focalY - area.height / 2 };
      focus.set(at);
      const next = zoom.get() * event.scaleChange;
      const to = around(next, at.x, at.y);
      zoom.set(next);
      x.set(to.x);
      y.set(to.y);
    },
    onDeactivate: () => {
      "worklet";
      release({ x: 0, y: 0 });
    },
  });
  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    maxDelay: 250,
    onActivate: (event) => {
      "worklet";
      if (zoom.get() > 1.01) {
        settle(1, 0, 0, "normal");
        return;
      }
      const fill = Math.max(area.width / base.width, area.height / base.height);
      const next = clamp(fill, DOUBLE_TAP_ZOOM, MAX_ZOOM);
      const to = around(next, event.x - area.width / 2, event.y - area.height / 2);
      settle(next, to.x, to.y, "slow");
    },
  });
  const singleTap = useTapGesture({
    onActivate: () => {
      "worklet";
      scheduleOnRN(onPress);
    },
  });
  const hold = useLongPressGesture({
    minDuration: 500,
    onActivate: () => {
      "worklet";
      scheduleOnRN(onLongPress);
    },
  });
  const gesture = useCompetingGestures(
    useSimultaneousGestures(pan, pinch),
    hold,
    useExclusiveGestures(doubleTap, singleTap),
  );

  const strip = useAnimatedStyle(() => ({
    transform: [{ translateX: -resist(track.get(), 0, last * step) }],
  }));
  const backdrop = useAnimatedStyle(() => ({
    opacity: open.get() * (1 - clamp(dropY.get() / (area.height / 2), 0, 1)),
  }));
  const bars = useAnimatedStyle(() => ({
    opacity: open.get() * (1 - clamp(dropY.get() / (area.height / 10), 0, 1)),
  }));
  /** 图停在原位才显示正中间的提示 */
  const still = useAnimatedStyle(() => {
    const paged = Math.abs(track.get() - current.get() * step) / (area.width / 4);
    const dropped = dropY.get() / (area.height / 10);
    return { opacity: open.get() * (1 - clamp(Math.max(paged, dropped), 0, 1)) };
  });

  const act = ({ nativeEvent: { actionName } }: AccessibilityActionEvent) => {
    if (actionName === "increment") go(index + 1);
    else if (actionName === "decrement") go(index - 1);
    else if (actionName === "activate") onPress();
    else if (actionName === "longpress") onLongPress();
    else if (actionName === "zoom") {
      if (zoom.get() > 1.01) settle(1, 0, 0, "normal");
      else settle(DOUBLE_TAP_ZOOM, 0, 0, "slow");
    }
  };

  return (
    <>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, backdrop]}>
        <View className="flex-1 bg-soft-bg-media" />
      </Animated.View>
      <GestureDetector gesture={gesture}>
        <View
          collapsable={false}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={accessibilityLabel}
          accessibilityValue={{ text: `第 ${index + 1} 张，共 ${photos.length} 张` }}
          accessibilityActions={[
            { name: "increment", label: "下一张" },
            { name: "decrement", label: "上一张" },
            { name: "activate", label: "收起或显示操作" },
            { name: "zoom", label: "放大或还原" },
            { name: "longpress", label: "更多操作" },
          ]}
          onAccessibilityAction={act}
          style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
        >
          <Animated.View style={[StyleSheet.absoluteFill, strip]}>
            {photos.map(
              (item, at) =>
                // 只留左右各一张
                Math.abs(at - index) <= 1 && (
                  <View
                    key={item.id}
                    style={{
                      position: "absolute",
                      left: at * step,
                      width: area.width,
                      height: area.height,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Slide
                      at={at}
                      base={fit(item, area)}
                      area={area}
                      values={{ current, zoom, x, y, dropX, dropY, open, origin }}
                    >
                      {renderPhoto(item)}
                    </Slide>
                  </View>
                ),
            )}
          </Animated.View>
        </View>
      </GestureDetector>
      <Animated.View
        pointerEvents="box-none"
        style={[StyleSheet.absoluteFill, styles.middle, still]}
      >
        {center}
      </Animated.View>
      <Animated.View pointerEvents="box-none" style={[StyleSheet.absoluteFill, bars]}>
        {children}
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({ middle: { alignItems: "center", justifyContent: "center" } });

type Values = Record<
  "current" | "zoom" | "x" | "y" | "dropX" | "dropY" | "open",
  SharedValue<number>
> & {
  origin: SharedValue<Rect | null>;
};

/**
 * 一张图。大小不变，只用变换放大和挪动，图片不会重新加载。
 * 从小图放大出来时宽和高变得不一样快：外层压扁并裁切，里层反过来撑开，图本身不变形
 */
function Slide({
  at,
  base,
  area,
  values: { current, zoom, x, y, dropX, dropY, open, origin },
  children,
}: {
  at: number;
  base: Size;
  area: Size;
  values: Values;
  children: ReactNode;
}) {
  const place = useDerivedValue(() => {
    if (current.get() !== at) return { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1 };
    const by = resist(zoom.get(), 1, MAX_ZOOM);
    const limit = reach(base, area, by);
    // 往下拖得越远越小
    const scale = by * (1 - 0.5 * clamp(dropY.get() / area.height, 0, 1));
    const full = {
      x: resist(x.get(), -limit.x, limit.x) + dropX.get(),
      y: resist(y.get(), -limit.y, limit.y) + dropY.get(),
      scaleX: scale,
      scaleY: scale,
    };
    const small = origin.get();
    const progress = open.get();
    if (!small) return { ...full, opacity: progress };
    return {
      x: mix(progress, small.x + small.width / 2 - area.width / 2, full.x),
      y: mix(progress, small.y + small.height / 2 - area.height / 2, full.y),
      scaleX: mix(progress, small.width / base.width, scale),
      scaleY: mix(progress, small.height / base.height, scale),
      opacity: 1,
    };
  });
  const outer = useAnimatedStyle(() => {
    const { opacity, scaleX, scaleY, ...to } = place.get();
    return {
      opacity,
      transform: [{ translateX: to.x }, { translateY: to.y }, { scaleX }, { scaleY }],
    };
  });
  const inner = useAnimatedStyle(() => {
    const { scaleX, scaleY } = place.get();
    const cover = Math.max(scaleX, scaleY);
    return { transform: [{ scaleX: cover / scaleX }, { scaleY: cover / scaleY }] };
  });
  return (
    <Animated.View style={[base, { overflow: "hidden" }, outer]}>
      <Animated.View style={[StyleSheet.absoluteFill, inner]}>{children}</Animated.View>
    </Animated.View>
  );
}
