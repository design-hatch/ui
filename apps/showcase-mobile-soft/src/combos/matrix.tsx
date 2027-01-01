import type { ReactNode } from "react";
import { View } from "react-native";
import { Environment, type Surface } from "@ui/mobile-soft/environment";
import { ImageFill } from "@ui/mobile-soft/image-fill";
import { cx } from "@ui/mobile-soft/lib";
import { SegmentedControl, type SegmentItem } from "@ui/mobile-soft/segmented-control";
import { Text } from "@ui/mobile-soft/text";
import { SAMPLE_IMAGE } from "../sample-image";

/** 矩阵里的一格：上面一行小字写这一格是什么 */
export function Case({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="text-soft-xs text-soft-text-secondary">{label}</Text>
      {children}
    </View>
  );
}

/** 矩阵的一个轴：换一个取值，下面的格子都跟着换 */
export function Axis<Value extends string>({
  label,
  items,
  value,
  onValueChange,
}: {
  label: string;
  items: readonly SegmentItem<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
}) {
  return (
    <View className="flex-row items-center gap-3">
      <Text className="w-10 text-soft-xs text-soft-text-secondary">{label}</Text>
      <SegmentedControl
        items={items}
        value={value}
        onValueChange={onValueChange}
        className="flex-1"
      />
    </View>
  );
}

export const SURFACE_NAMES: Record<Surface, string> = {
  page: "页面色 page",
  surface: "白色 surface",
  sunken: "凹陷 sunken",
  image: "图片上 image",
  media: "整屏画面上 media",
};

const SWATCHES: Record<Surface, string> = {
  page: "",
  surface: "bg-soft-bg-surface shadow-soft-sm",
  sunken: "bg-soft-bg-sunken",
  image: "",
  media: "bg-soft-bg-media",
};

/**
 * 一块某种底色的面板，里面的组件读到的就是这种底色。这是应用自己写容器时的做法：
 * 画上底色，再用 Environment 告诉里面
 */
export function Swatch({
  surface,
  className,
  children,
}: {
  surface: Surface;
  /** 里面怎么排：留白、间隔 */
  className?: string;
  children: ReactNode;
}) {
  return (
    <View className={cx("overflow-hidden rounded-soft-2xl", SWATCHES[surface])}>
      {surface === "image" && (
        <View className="absolute inset-0">
          <ImageFill source={SAMPLE_IMAGE} />
        </View>
      )}
      <View className={cx(surface !== "page" && "p-4", className)}>
        <Environment surface={surface}>{children}</Environment>
      </View>
    </View>
  );
}
