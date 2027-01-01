import type { ReactNode } from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";

/** 示例用的业务图标，取自 Lucide。组件自带的图标在 packages/mobile-dense/src/common/icons.tsx，不要混用 */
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

export const CalendarIcon = icon(
  "CalendarIcon",
  <>
    <Path d="M8 2v3" />
    <Path d="M16 2v3" />
    <Rect x={3} y={3} width={18} height={18} rx={2} />
    <Path d="M3 9h18" />
  </>,
);

export const FolderIcon = icon(
  "FolderIcon",
  <Path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />,
);

export const FolderInputIcon = icon(
  "FolderInputIcon",
  <>
    <Path d="M2 13h8" />
    <Path d="M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1" />
    <Path d="m7 16 3-3-3-3" />
  </>,
);

export const LockKeyholeIcon = icon(
  "LockKeyholeIcon",
  <>
    <Circle cx={12} cy={16} r={1} />
    <Rect x={3} y={10} width={18} height={12} rx={2} />
    <Path d="M7 10V7a5 5 0 0 1 10 0v3" />
  </>,
);

export const MailIcon = icon(
  "MailIcon",
  <>
    <Path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
    <Rect x={2} y={4} width={20} height={16} rx={2} />
  </>,
);

export const MailOpenIcon = icon(
  "MailOpenIcon",
  <>
    <Path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0z" />
    <Path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" />
  </>,
);

export const MoonIcon = icon(
  "MoonIcon",
  <Path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />,
);

export const PencilIcon = icon(
  "PencilIcon",
  <>
    <Path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
    <Path d="m15 5 4 4" />
  </>,
);

export const PinIcon = icon(
  "PinIcon",
  <>
    <Path d="M12 17v5" />
    <Path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
  </>,
);

export const ShareIcon = icon(
  "ShareIcon",
  <>
    <Path d="M12 2v13" />
    <Path d="m16 6-4-4-4 4" />
    <Path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
  </>,
);

export const SmartphoneIcon = icon(
  "SmartphoneIcon",
  <>
    <Rect x={6} y={2} width={12} height={20} rx={2} ry={2} />
    <Path d="M12 18h.01" />
  </>,
);

export const SunIcon = icon(
  "SunIcon",
  <>
    <Circle cx={12} cy={12} r={4} />
    <Path d="M12 2v2" />
    <Path d="M12 20v2" />
    <Path d="m4.93 4.93 1.41 1.41" />
    <Path d="m17.66 17.66 1.41 1.41" />
    <Path d="M2 12h2" />
    <Path d="M20 12h2" />
    <Path d="m6.34 17.66-1.41 1.41" />
    <Path d="m19.07 4.93-1.41 1.41" />
  </>,
);

export const UsersIcon = icon(
  "UsersIcon",
  <>
    <Path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <Path d="M16 3.128a4 4 0 0 1 0 7.744" />
    <Path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <Circle cx={9} cy={7} r={4} />
  </>,
);
