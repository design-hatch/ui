import {
  createContext,
  type ReactNode,
  type Ref,
  useContext,
  useImperativeHandle,
  useState,
} from "react";
import { Pressable, StyleSheet, View } from "react-native";
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
} from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { MapView } from "@ui/mobile-soft/map-view";
import { DURATION, EASING } from "@ui/mobile-soft/motion";
import { SAMPLE_MAP, SampleMap } from "../sample-map";

/** 地图上的一处。这里是占位底图上的坐标，换成真的地图就是经纬度 */
export type Spot = { x: number; y: number };
/** 上下被搜索栏、弹层和卡片盖住多高，和地图控件的内边距是一个意思 */
export type Covered = { top: number; bottom: number };

export type MapCanvasHandle = {
  /** 把一处移到露出部分的正中间 */
  show: (spot: Spot, covered: Covered, options?: { zoom?: number; animated?: boolean }) => void;
  /** 露出部分的正中间是哪里 */
  spotAt: (covered: Covered) => Spot;
};

export type MapCanvasProps = {
  ref?: Ref<MapCanvasHandle>;
  /** 打开时屏幕正中间是哪里 */
  center: Spot;
  /** 手指开始拖动或缩放。用代码移动时不调用 */
  onDrag?: () => void;
  /** 停下来了，拖动和用代码移动都算；直接摆过去、没有动画的不算 */
  onStop?: () => void;
  /** 点了没有标记的地方 */
  onPress?: () => void;
  /** 标记，放在 MapPoint 里 */
  children?: ReactNode;
};

const MIN_ZOOM = 0.8;
const MAX_ZOOM = 2.5;
/** 底图不够大，四周还能多拖出去这么多，靠边的地方才移得到露出部分的中间 */
const EDGE = 140;
/** 松手后按现在的速度再滑多久，单位秒 */
const GLIDE = 0.15;

type Camera = Record<"x" | "y" | "zoom", SharedValue<number>>;
const CameraContext = createContext<Camera | null>(null);

function clamp(value: number, min: number, max: number) {
  "worklet";
  return Math.min(max, Math.max(min, value));
}

/**
 * 代替地图服务商的控件：一张画好的底图，能拖动和双指缩放。
 * 用到项目里时整个换掉，标记改用控件自己的自定义标记；ref 上的两个方法地图控件都有对应的
 */
export function MapCanvas(props: MapCanvasProps) {
  const [area, setArea] = useState<{ width: number; height: number }>();
  return (
    <MapView fullScreen className="absolute inset-0">
      <View onLayout={(event) => setArea(event.nativeEvent.layout)} style={StyleSheet.absoluteFill}>
        {area && <Canvas {...props} area={area} />}
      </View>
    </MapView>
  );
}

function Canvas({
  ref,
  center,
  onDrag,
  onStop,
  onPress,
  children,
  area,
}: MapCanvasProps & { area: { width: number; height: number } }) {
  /** 左上角能在的范围 */
  const inside = (toX: number, toY: number, by: number) => {
    "worklet";
    return {
      x: clamp(toX, area.width - SAMPLE_MAP.width * by - EDGE, EDGE),
      y: clamp(toY, area.height - SAMPLE_MAP.height * by - EDGE, EDGE),
    };
  };
  // 底图上的一点画在屏幕的 坐标 × zoom + (x, y)
  const zoom = useSharedValue(1);
  const x = useSharedValue(area.width / 2 - center.x);
  const y = useSharedValue(area.height / 2 - center.y);

  const moveTo = (toX: number, toY: number, by: number, animated = true) => {
    "worklet";
    const to = inside(toX, toY, by);
    if (!animated) {
      zoom.set(by);
      x.set(to.x);
      y.set(to.y);
      return;
    }
    const timing = { duration: DURATION.slow, easing: EASING.standard };
    zoom.set(withTiming(by, timing));
    x.set(withTiming(to.x, timing));
    y.set(
      withTiming(to.y, timing, (finished) => {
        // 半路又被手指按住，就不算停下
        if (finished && onStop) scheduleOnRN(onStop);
      }),
    );
  };

  useImperativeHandle(ref, () => ({
    show: (spot, { top, bottom }, { zoom: by = zoom.get(), animated = true } = {}) =>
      moveTo(
        area.width / 2 - spot.x * by,
        (top + area.height - bottom) / 2 - spot.y * by,
        by,
        animated,
      ),
    spotAt: ({ top, bottom }) => ({
      x: (area.width / 2 - x.get()) / zoom.get(),
      y: ((top + area.height - bottom) / 2 - y.get()) / zoom.get(),
    }),
  }));

  /** 几个手势正在进行：拖动和缩放可以一起 */
  const active = useSharedValue(0);
  const grab = () => {
    "worklet";
    active.set(active.get() + 1);
    for (const value of [zoom, x, y]) cancelAnimation(value);
    if (active.get() === 1 && onDrag) scheduleOnRN(onDrag);
  };
  const release = (velocity: { x: number; y: number }) => {
    "worklet";
    active.set(active.get() - 1);
    if (active.get() > 0) return;
    moveTo(x.get() + velocity.x * GLIDE, y.get() + velocity.y * GLIDE, zoom.get());
  };
  const pan = usePanGesture({
    onActivate: grab,
    onUpdate: (event) => {
      "worklet";
      const to = inside(x.get() + event.changeX, y.get() + event.changeY, zoom.get());
      x.set(to.x);
      y.set(to.y);
    },
    onDeactivate: (event) => {
      "worklet";
      release({ x: event.velocityX, y: event.velocityY });
    },
  });
  const pinch = usePinchGesture({
    onActivate: grab,
    onUpdate: (event) => {
      "worklet";
      const before = zoom.get();
      const by = clamp(before * event.scaleChange, MIN_ZOOM, MAX_ZOOM);
      // 两指中间的那一点不动
      const to = inside(
        event.focalX - ((event.focalX - x.get()) * by) / before,
        event.focalY - ((event.focalY - y.get()) * by) / before,
        by,
      );
      zoom.set(by);
      x.set(to.x);
      y.set(to.y);
    },
    onDeactivate: () => {
      "worklet";
      release({ x: 0, y: 0 });
    },
  });
  const gesture = useSimultaneousGestures(pan, pinch);

  const ground = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: zoom.get() }],
  }));

  return (
    <CameraContext value={{ x, y, zoom }}>
      <GestureDetector gesture={gesture}>
        <View collapsable={false} style={StyleSheet.absoluteFill}>
          <Pressable
            accessible={false}
            importantForAccessibility="no"
            onPress={onPress}
            style={StyleSheet.absoluteFill}
          >
            <Animated.View
              pointerEvents="none"
              style={[{ position: "absolute", ...SAMPLE_MAP, transformOrigin: "0 0" }, ground]}
            >
              <SampleMap area={`0 0 ${SAMPLE_MAP.width} ${SAMPLE_MAP.height}`} />
              {/* 底图右边是江，往外接着画，拖到头不会断开 */}
              <View
                className="absolute inset-y-0 bg-soft-info-muted"
                style={{ left: SAMPLE_MAP.width - 1, width: EDGE / MIN_ZOOM + 1 }}
              />
            </Animated.View>
          </Pressable>
          {children}
        </View>
      </GestureDetector>
    </CameraContext>
  );
}

/** 标记四周留出的地方，要放得下最大的标记，Android 上超出去的部分点不到 */
const BOX = 88;

/** 放在地图上的一处，大小不随缩放变。地点标记的尖端对准这里，合并的数字和我的位置用正中心对准 */
export function MapPoint({
  spot,
  anchor = "tip",
  raised = false,
  children,
}: {
  spot: Spot;
  anchor?: "tip" | "center";
  /** 盖住旁边的标记，选中的那个用 */
  raised?: boolean;
  children: ReactNode;
}) {
  const camera = useContext(CameraContext);
  if (!camera) throw new Error("MapPoint 要放在 MapCanvas 里");
  const { x, y, zoom } = camera;
  const place = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() + spot.x * zoom.get() - BOX / 2 },
      { translateY: y.get() + spot.y * zoom.get() - (anchor === "tip" ? BOX : BOX / 2) },
    ],
  }));
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        {
          position: "absolute",
          width: BOX,
          height: BOX,
          alignItems: "center",
          justifyContent: anchor === "tip" ? "flex-end" : "center",
          zIndex: raised ? 1 : 0,
        },
        place,
      ]}
    >
      {children}
    </Animated.View>
  );
}
