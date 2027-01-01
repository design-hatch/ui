import { useState } from "react";
import { Image, type ImageSourcePropType, StyleSheet, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { type CropArea, useCrop } from "@ui/base-native/crop";
import { Cutout, type Frame, type Size } from "../common/cutout";
import { cx } from "../common/lib";
import { motion } from "../common/motion";
import { Text } from "../common/text";
import { WIDEST } from "../common/use-sides";

export type { CropArea } from "@ui/base-native/crop";

/** 框离屏幕左右的距离 */
const MARGIN = 16;
/** 框下面的提示占多高：间隔 24，一行字 21 */
const HINT = 45;

export type CropFrameProps = {
  /** 要裁的图，写法和系统 Image 的 source 一样 */
  image: ImageSourcePropType;
  /** 原图的宽和高，例如相册给的像素数 */
  imageSize: Size;
  /**
   * 框的形状，默认 circle
   *
   * - `circle`：圆形，头像用。交出来的也是正方形的范围
   * - `rect`：矩形，封面用，比例由 ratio 定
   */
  shape?: "circle" | "rect";
  /** 矩形的宽除以高，按最终显示的地方来定 */
  ratio?: number;
  /** 最多放大几倍，1 是刚好铺满框 */
  maxZoom?: number;
  /** 一开始调用一次，之后每次松手调用。用它去裁原图，组件自己不裁 */
  onCropChange: (area: CropArea) => void;
  /** 上下被顶部栏、底部操作栏盖住多高，框放在剩下的中间 */
  insets?: {
    /** 上边被盖住多高 */
    top?: number;
    /** 下边被盖住多高 */
    bottom?: number;
  };
  /** 框下面的提示，默认“拖动或双指缩放，调整到合适的位置” */
  hint?: string;
  /** 只用来排布。要有高度，例如 flex-1 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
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
      className={cx("overflow-hidden bg-soft-bg-media", className)}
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

type CropperProps = Omit<CropFrameProps, "className" | "testID"> & {
  /** 整块画面有多大，量出来以后才画 */
  area: Size;
};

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
}: CropperProps) {
  const circle = shape === "circle";
  const aspect = circle ? 1 : ratio;

  // 框在屏幕上的位置。屏幕太矮时框跟着缩小，提示才放得下
  const top = insets?.top ?? 0;
  const free = area.height - top - (insets?.bottom ?? 0);
  const width = Math.round(
    Math.min(Math.min(area.width, WIDEST) - MARGIN * 2, (free - HINT) * aspect),
  );
  const height = Math.round(width / aspect);
  const frame: Frame = {
    left: Math.round((area.width - width) / 2),
    top: Math.round(top + (free - HINT - height) / 2),
    width,
    height,
  };

  const crop = useCrop({ motion, imageSize, frame, aspect, maxZoom, onCropChange });
  // 先取出来：整个 crop 带进动画样式，会把手势也复制到界面线程
  const { touching } = crop;
  const lines = useAnimatedStyle(() => ({ opacity: touching.get() }));

  return (
    <>
      <GestureDetector gesture={crop.gesture}>
        <View {...crop.surface} style={StyleSheet.absoluteFill}>
          <Animated.View style={crop.picture}>
            <Image
              source={image}
              fadeDuration={0}
              resizeMode="stretch"
              style={{ width: "100%", height: "100%" }}
            />
          </Animated.View>
        </View>
      </GestureDetector>
      <Cutout area={area} frame={frame} radius={circle ? width / 2 : 0} />
      <View pointerEvents="none" style={[styles.fixed, frame]}>
        <Animated.View style={[StyleSheet.absoluteFill, lines]}>
          <Grid circle={circle} />
        </Animated.View>
        <View
          className={cx("flex-1 border-2 border-soft-text-on-media", circle && "rounded-soft-full")}
        />
      </View>
      <View
        pointerEvents="none"
        style={[styles.fixed, { left: MARGIN, right: MARGIN, top: frame.top + height + 24 }]}
      >
        <Text className="text-center text-soft-md text-soft-text-on-media">{hint}</Text>
      </View>
    </>
  );
}

type GridProps = {
  /** 框是不是圆形，网格线要裁在圆里面 */
  circle: boolean;
};

/** 横竖各两条，把框分成三等份 */
function Grid({ circle }: GridProps) {
  return (
    <View className={cx("flex-1 overflow-hidden", circle && "rounded-soft-full")}>
      <View className="absolute inset-y-0 left-1/3 w-px bg-soft-text-on-media opacity-60" />
      <View className="absolute inset-y-0 left-2/3 w-px bg-soft-text-on-media opacity-60" />
      <View className="absolute inset-x-0 top-1/3 h-px bg-soft-text-on-media opacity-60" />
      <View className="absolute inset-x-0 top-2/3 h-px bg-soft-text-on-media opacity-60" />
    </View>
  );
}

const styles = StyleSheet.create({ fixed: { position: "absolute" } });
