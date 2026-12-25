import type { ReactNode } from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";

/** 组件自带的图标。除了勾，都取自 Lucide（ISC 许可）；业务图标由项目自己传入 */
type IconProps = { size?: number; color?: string };

function icon(name: string, children: ReactNode, strokeWidth = 2) {
  function Icon({ size = 24, color = "black" }: IconProps) {
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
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

export const CheckIcon = icon("CheckIcon", <Path d="M5.3 12.4 9.55 16.6 18.7 7.45" />, 2.6);
export const ChevronRightIcon = icon("ChevronRightIcon", <Path d="m9 18 6-6-6-6" />);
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
export const InboxIcon = icon(
  "InboxIcon",
  <>
    <Path d="M22 12h-6l-2 3h-4l-2-3H2" />
    <Path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11" />
  </>,
);
export const WifiOffIcon = icon(
  "WifiOffIcon",
  <>
    <Path d="M12 20h.01" />
    <Path d="M8.5 16.429a5 5 0 0 1 7 0" />
    <Path d="M5 12.859a10 10 0 0 1 5.17-2.69" />
    <Path d="M19 12.859a10 10 0 0 0-2.007-1.523" />
    <Path d="M2 8.82a15 15 0 0 1 4.177-2.643" />
    <Path d="M22 8.82a15 15 0 0 0-11.288-3.764" />
    <Path d="m2 2 20 20" />
  </>,
);
export const CloudAlertIcon = icon(
  "CloudAlertIcon",
  <>
    <Path d="M12 12v4" />
    <Path d="M12 20h.01" />
    <Path d="M8.128 16.949A7 7 0 1 1 15.71 8h1.79a1 1 0 0 1 0 9h-1.642" />
  </>,
);
export const LockIcon = icon(
  "LockIcon",
  <>
    <Rect width={18} height={11} x={3} y={11} rx={2} ry={2} />
    <Path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </>,
);
export const HourglassIcon = icon(
  "HourglassIcon",
  <>
    <Path d="M5 22h14" />
    <Path d="M5 2h14" />
    <Path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
    <Path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
  </>,
);
export const ImageIcon = icon(
  "ImageIcon",
  <>
    <Rect width={18} height={18} x={3} y={3} rx={2} ry={2} />
    <Circle cx={9} cy={9} r={2} />
    <Path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
  </>,
);
export const UserIcon = icon(
  "UserIcon",
  <>
    <Path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <Circle cx={12} cy={7} r={4} />
  </>,
);
