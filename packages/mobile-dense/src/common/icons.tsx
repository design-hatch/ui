import type { ReactNode } from "react";
import Svg, { Circle, Path } from "react-native-svg";

/** 组件自带的图标，都取自 Lucide（ISC 许可），线宽 2；业务图标由项目自己传入 */
type IconProps = {
  /** 图标的边长 */
  size?: number;
  /** 图标的颜色，写色值，用 useColor 取 */
  color?: string;
};

function icon(name: string, children: ReactNode) {
  function Icon({ size = 20, color = "black" }: IconProps) {
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </Svg>
    );
  }
  Icon.displayName = name;
  return Icon;
}

export const CheckIcon = icon("CheckIcon", <Path d="M20 6 9 17l-5-5" />);
export const ChevronRightIcon = icon("ChevronRightIcon", <Path d="m9 18 6-6-6-6" />);
/** 展开：向下的箭头 */
export const ExpandIcon = icon("ExpandIcon", <Path d="m6 9 6 6 6-6" />);
export const CloseIcon = icon(
  "CloseIcon",
  <>
    <Path d="M18 6 6 18" />
    <Path d="m6 6 12 12" />
  </>,
);
export const RefreshIcon = icon(
  "RefreshIcon",
  <>
    <Path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
    <Path d="M21 3v5h-5" />
    <Path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
    <Path d="M8 16H3v5" />
  </>,
);
export const CircleAlertIcon = icon(
  "CircleAlertIcon",
  <>
    <Circle cx={12} cy={12} r={10} />
    <Path d="M12 8v4" />
    <Path d="M12 16h.01" />
  </>,
);
export const TrashIcon = icon(
  "TrashIcon",
  <>
    <Path d="M10 11v6" />
    <Path d="M14 11v6" />
    <Path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    <Path d="M3 6h18" />
    <Path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </>,
);
