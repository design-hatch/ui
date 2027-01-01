import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useColor } from "./lib";

export type Size = {
  /** 宽 */
  width: number;
  /** 高 */
  height: number;
};

export type Frame = Size & {
  /** 左边离画面左边多远 */
  left: number;
  /** 上边离画面上边多远 */
  top: number;
};

export type CutoutProps = {
  /** 整块画面的大小 */
  area: Size;
  /** 挖出来的框，在画面里的位置和大小 */
  frame: Frame;
  /** 框的圆角，圆形就是宽的一半 */
  radius?: number;
};

/**
 * 压暗层 Cutout：盖在画面上，中间挖出一个框。裁剪框用它，应用自己做取景框这类也用它。
 * 画成一整块：用几块半透明的底色拼起来，Android 上接缝处会叠出一条线
 */
export function Cutout({ area, frame: { left, top, width, height }, radius = 0 }: CutoutProps) {
  const color = useColor("bg-media-overlay");
  // Android 上画布的大小会舍去零头，右边和下边会漏出一条 1 像素的线
  const fullWidth = Math.ceil(area.width);
  const fullHeight = Math.ceil(area.height);
  const across = width - radius * 2;
  const down = height - radius * 2;
  const corner = (x: number, y: number) => `a${radius} ${radius} 0 0 1 ${x * radius} ${y * radius}`;
  const hole = [
    `M${left + radius} ${top}h${across}${corner(1, 1)}`,
    `v${down}${corner(-1, 1)}`,
    `h${-across}${corner(-1, -1)}`,
    `v${-down}${corner(1, -1)}z`,
  ].join("");
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={fullWidth} height={fullHeight}>
        <Path
          d={`M0 0h${fullWidth}v${fullHeight}h${-fullWidth}z${hole}`}
          fill={color}
          fillRule="evenodd"
        />
      </Svg>
    </View>
  );
}
