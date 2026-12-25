import { useEffect, useState } from "react";
import {
  type AccessibilityActionEvent,
  Image,
  type ImageSourcePropType,
  StyleSheet,
  View,
} from "react-native";
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
} from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { cx, useColor } from "@/components/ui/lib";
import { move } from "@/components/ui/motion";
import { Text } from "@/components/ui/text";

/** 框离屏幕左右的距离 */
const MARGIN = 16;
/** 框下面的提示占多高：间隔 24，一行字 21 */
const HINT = 45;
/** 拖过了边、缩放过了头以后，越拉越紧 */
const RESISTANCE = 0.3;
/** 读屏每次放大、缩小多少倍，挪动框的几分之一 */
const ZOOM_STEP = 1.25;
const MOVE_STEP = 0.1;

type Size = { width: number; height: number };
type Frame = Size & { left: number; top: number };

/** 裁剪范围：在原图上的位置和大小，单位和 imageSize 相同，都是整数 */
export type CropArea = Size & { x: number; y: number };

export type CropFrameProps = {
  image: ImageSourcePropType;
  /** 原图的宽和高，例如相册给的像素数 */
  imageSize: Size;
  /** 头像用圆形，封面用矩形。圆形交出来的也是正方形的范围 */
  shape?: "circle" | "rect";
  /** 矩形的宽除以高，按最终显示的地方来定 */
  ratio?: number;
  /** 最多放大几倍，1 是刚好铺满框 */
  maxZoom?: number;
  /** 一开始调用一次，之后每次松手调用。用它去裁原图，组件自己不裁 */
  onCropChange: (area: CropArea) => void;
  /** 上下被顶部栏、底部操作栏盖住多高，框放在剩下的中间 */
  insets?: { top?: number; bottom?: number };
  hint?: string;
  /** 只用来排布。要有高度，例如 flex-1 */
  className?: string;
  testID?: string;
};

/**
 * 裁剪框 CropFrame：框不动，拖动和双指缩放下面的图，松手后图片始终铺满框。
 * 铺满整个屏幕，顶部栏和底部操作栏叠在它上面。换一张图会重新开始；要还原就换一个 key
 */
export function CropFrame({ className, testID, ...props }: CropFrameProps) {
  const [area, setArea] = useState<Size>();
  const { image, imageSize, shape, ratio } = props;
  return (
    <View
      testID={testID}
      onLayout={(event) => setArea(event.nativeEvent.layout)}
      className={cx("overflow-hidden bg-ui-bg-media", className)}
    >
      {area && (
        <Cropper
          key={JSON.stringify([image, imageSize.width, imageSize.height, shape, ratio])}
          {...props}
          area={area}
        />
      )}
    </View>
  );
}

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

function Cropper({
  image,
  imageSize,
  shape = "circle",
  ratio = 4 / 3,
  maxZoom = 5,
  onCropChange,
  insets,
  hint = "拖动或双指缩放，调整到合适的位置",
  area,
}: Omit<CropFrameProps, "className" | "testID"> & { area: Size }) {
  const circle = shape === "circle";
  const aspect = circle ? 1 : ratio;

  // 框在屏幕上的位置。屏幕太矮时框跟着缩小，提示才放得下
  const top = insets?.top ?? 0;
  const free = area.height - top - (insets?.bottom ?? 0);
  const width = Math.round(Math.min(area.width - MARGIN * 2, (free - HINT) * aspect));
  const height = Math.round(width / aspect);
  const frame: Frame = {
    left: Math.round((area.width - width) / 2),
    top: Math.round(top + (free - HINT - height) / 2),
    width,
    height,
  };
  const middle = { x: frame.left + width / 2, y: frame.top + height / 2 };

  // 下面都按原图的单位算：没放大时框住多大一块，放大 zoom 倍就除以 zoom
  const whole = Math.min(imageSize.width, imageSize.height * aspect);
  /** 没放大时，原图的 1 在屏幕上是多少 */
  const unit = width / whole;
  /** 框的中心对着原图的哪一点。手指拖过头时会超出范围，显示时再打折 */
  const x = useSharedValue(imageSize.width / 2);
  const y = useSharedValue(imageSize.height / 2);
  const zoom = useSharedValue(1);

  /** 放大 by 倍时，框的中心能到的范围：离图片的边至少半个框 */
  const reach = (by: number) => {
    "worklet";
    const halfX = whole / by / 2;
    const halfY = whole / aspect / by / 2;
    return {
      left: halfX,
      right: imageSize.width - halfX,
      top: halfY,
      bottom: imageSize.height - halfY,
    };
  };

  const [zoomed, setZoomed] = useState(1);
  const report = (by: number, centerX: number, centerY: number) => {
    setZoomed(by);
    const cropWidth = Math.min(imageSize.width, Math.round(whole / by));
    const cropHeight = Math.min(imageSize.height, Math.round(whole / aspect / by));
    onCropChange({
      x: clamp(Math.round(centerX - cropWidth / 2), 0, imageSize.width - cropWidth),
      y: clamp(Math.round(centerY - cropHeight / 2), 0, imageSize.height - cropHeight),
      width: cropWidth,
      height: cropHeight,
    });
  };
  // 不拖也有一个范围，马上就能用。换了图会重新挂载，所以只在一开始调用
  useEffect(() => report(1, imageSize.width / 2, imageSize.height / 2), []);

  /** 归位到最近的、图片铺满框的地方，并交出范围 */
  const settle = (toZoom: number, toX: number, toY: number) => {
    "worklet";
    const by = clamp(toZoom, 1, maxZoom);
    const { left, right, top: up, bottom: down } = reach(by);
    const centerX = clamp(toX, left, right);
    const centerY = clamp(toY, up, down);
    zoom.set(move(by));
    x.set(move(centerX));
    y.set(move(centerY));
    scheduleOnRN(report, by, centerX, centerY);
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

  const grid = useSharedValue(0);
  const pan = usePanGesture({
    // 一按下就算，外面能滚动时也不让它抢走
    minDistance: 0,
    onBegin: () => {
      "worklet";
      grid.set(move(1, "fast"));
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
      grid.set(move(0, "fast"));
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

  const picture = useAnimatedStyle(() => {
    const by = resist(zoom.get(), 1, maxZoom);
    const { left, right, top: up, bottom: down } = reach(by);
    const scale = unit * by;
    return {
      transform: [
        { translateX: (imageSize.width / 2 - resist(x.get(), left, right)) * scale },
        { translateY: (imageSize.height / 2 - resist(y.get(), up, down)) * scale },
        { scale: by },
      ],
    };
  });
  const lines = useAnimatedStyle(() => ({ opacity: grid.get() }));

  // 读屏时不能拖，换成几个操作
  const act = ({ nativeEvent: { actionName } }: AccessibilityActionEvent) => {
    const by = zoom.get();
    const step = (whole / by) * MOVE_STEP;
    if (actionName === "increment") settle(by * ZOOM_STEP, x.get(), y.get());
    else if (actionName === "decrement") settle(by / ZOOM_STEP, x.get(), y.get());
    else if (actionName === "left") settle(by, x.get() + step, y.get());
    else if (actionName === "right") settle(by, x.get() - step, y.get());
    else if (actionName === "up") settle(by, x.get(), y.get() + step);
    else if (actionName === "down") settle(by, x.get(), y.get() - step);
  };

  const imageWidth = imageSize.width * unit;
  const imageHeight = imageSize.height * unit;
  return (
    <>
      <GestureDetector gesture={gesture}>
        <View
          collapsable={false}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="裁剪图片"
          accessibilityValue={{ text: `放大到 ${Math.round(zoomed * 10) / 10} 倍` }}
          accessibilityActions={[
            { name: "increment", label: "放大" },
            { name: "decrement", label: "缩小" },
            { name: "left", label: "图片左移" },
            { name: "right", label: "图片右移" },
            { name: "up", label: "图片上移" },
            { name: "down", label: "图片下移" },
          ]}
          onAccessibilityAction={act}
          style={StyleSheet.absoluteFill}
        >
          <Animated.View
            style={[
              {
                position: "absolute",
                left: middle.x - imageWidth / 2,
                top: middle.y - imageHeight / 2,
                width: imageWidth,
                height: imageHeight,
              },
              picture,
            ]}
          >
            <Image
              source={image}
              fadeDuration={0}
              resizeMode="stretch"
              accessible={false}
              style={{ width: "100%", height: "100%" }}
            />
          </Animated.View>
        </View>
      </GestureDetector>
      <Mask area={area} frame={frame} circle={circle} />
      <View pointerEvents="none" style={[styles.fixed, frame]}>
        <Animated.View style={[StyleSheet.absoluteFill, lines]}>
          <Grid circle={circle} />
        </Animated.View>
        <View
          className={cx("flex-1 border-2 border-ui-text-on-media", circle && "rounded-ui-full")}
        />
      </View>
      <View
        pointerEvents="none"
        style={[styles.fixed, { left: MARGIN, right: MARGIN, top: frame.top + height + 24 }]}
      >
        <Text className="text-center text-ui-md text-ui-text-on-media">{hint}</Text>
      </View>
    </>
  );
}

/** 框外面变暗。画成一整块，中间挖掉框的形状 */
function Mask({ area, frame, circle }: { area: Size; frame: Frame; circle: boolean }) {
  const color = useColor("bg-media-overlay");
  const { left, top, width, height } = frame;
  const radius = width / 2;
  const hole = circle
    ? `M${left} ${top + radius}a${radius} ${radius} 0 1 0 ${width} 0 ${radius} ${radius} 0 1 0 ${-width} 0z`
    : `M${left} ${top}h${width}v${height}h${-width}z`;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={area.width} height={area.height}>
        <Path
          d={`M0 0h${area.width}v${area.height}h${-area.width}z${hole}`}
          fill={color}
          fillRule="evenodd"
        />
      </Svg>
    </View>
  );
}

/** 横竖各两条，把框分成三等份 */
function Grid({ circle }: { circle: boolean }) {
  return (
    <View className={cx("flex-1 overflow-hidden", circle && "rounded-ui-full")}>
      <View className="absolute inset-y-0 left-1/3 w-px bg-ui-text-on-media opacity-60" />
      <View className="absolute inset-y-0 left-2/3 w-px bg-ui-text-on-media opacity-60" />
      <View className="absolute inset-x-0 top-1/3 h-px bg-ui-text-on-media opacity-60" />
      <View className="absolute inset-x-0 top-2/3 h-px bg-ui-text-on-media opacity-60" />
    </View>
  );
}

const styles = StyleSheet.create({ fixed: { position: "absolute" } });
