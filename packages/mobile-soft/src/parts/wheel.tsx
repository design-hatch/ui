import { memo } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { haptic } from "@ui/base-native/haptics";
import {
  type ByDistance,
  useWheel,
  useWheelRow,
  type WheelOptions,
  type WheelRows,
} from "@ui/base-native/wheel";
import { cx } from "../common/lib";
import { motion } from "../common/motion";
import { Text } from "../common/text";

/** 选中的一行 52，上下各两行，44 和 36，一共 212 */
const ROWS: WheelRows = [52, 44, 36];
/** 20 号字的行高 */
const LINE = 30;
/** 字号 20、16、14，都用 20 的字缩小 */
const SCALES: ByDistance = [1, 0.8, 0.7, 0.7];
const OPACITIES: ByDistance = [1, 1, 0.6, 0];
/** 单位占的宽度 */
const UNIT = 28;

const tick = () => haptic("tick");

export type WheelProps = Pick<WheelOptions, "items" | "index" | "onChange"> & {
  /** 写在选中行右边的单位，例如“时” */
  unit?: string;
  /** 文字的宽度，不含单位 */
  width: number;
  /**
   * 是不是靠边的一列，多出来的地方也能滑。中间的列不传
   *
   * - `left`：最左边的一列
   * - `right`：最右边的一列
   * - `both`：只有这一列，两边都算
   */
  edge?: "left" | "right" | "both";
};

/** 滚轮的一列，选择器用。选中行的底色由选择器画，几列共用一条 */
export function Wheel({ items, index, onChange, unit, width, edge }: WheelProps) {
  const { gesture, wheel, height, slots, position } = useWheel({
    motion,
    rows: ROWS,
    items,
    index,
    onChange,
    onTick: tick,
  });

  return (
    <GestureDetector gesture={gesture}>
      <View
        {...wheel}
        style={{
          flexBasis: width + (unit ? UNIT : 0),
          flexGrow: edge ? 1 : 0,
          flexShrink: 1,
          height,
        }}
        className={cx(
          "flex-row",
          edge === "left" ? "justify-end" : edge === "right" ? "justify-start" : "justify-center",
        )}
      >
        <View style={{ width }} className="shrink">
          {slots.map(({ slot, text, away }) => (
            <Row key={slot} slot={slot} position={position} text={text} far={away > 1} />
          ))}
        </View>
        {unit !== undefined && (
          <View style={{ width: UNIT }} className="justify-center">
            <Text className="text-soft-md text-soft-brand-text">{unit}</Text>
          </View>
        )}
      </View>
    </GestureDetector>
  );
}

type RowProps = {
  /** 第几行，来自 WheelSlot */
  slot: number;
  /** 滚到了第几项，来自 useWheel */
  position: SharedValue<number>;
  /** 前后没有内容时是 undefined */
  text: string | undefined;
  /** 最上和最下的一行，颜色更淡 */
  far: boolean;
};

/** 一行有灰字和选中的蓝字两份，按位置切换。不等 React 换类名：滚得快时会慢半拍，蓝字落在底色外面 */
const Row = memo(function Row({ slot, position, text, far }: RowProps) {
  const { row, chosen } = useWheelRow({
    slot,
    position,
    rows: ROWS,
    height: LINE,
    scales: SCALES,
    opacities: OPACITIES,
  });
  const strong = useAnimatedStyle(() => ({ opacity: chosen.get() }));
  const plain = useAnimatedStyle(() => ({ opacity: 1 - chosen.get() }));
  return (
    <Animated.View style={row}>
      <Animated.View style={[StyleSheet.absoluteFill, plain]}>
        <Text
          numberOfLines={1}
          className={cx(
            "text-center text-soft-2xl",
            far ? "text-soft-text-tertiary" : "text-soft-text-secondary",
          )}
        >
          {text}
        </Text>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, strong]}>
        <Text
          numberOfLines={1}
          className="text-center text-soft-2xl font-soft-semibold text-soft-brand-text"
        >
          {text}
        </Text>
      </Animated.View>
    </Animated.View>
  );
});
