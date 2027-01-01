import type { ReactNode } from "react";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";

/** 示例用的业务图标，取自 Lucide。组件自带的图标在 packages/mobile-soft/src/common/icons.tsx，不要混用 */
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

export const ArrowUpLeftIcon = icon(
  "ArrowUpLeftIcon",
  <>
    <Path d="M7 17V7h10" />
    <Path d="M17 17 7 7" />
  </>,
);
export const BarcodeIcon = icon(
  "BarcodeIcon",
  <>
    <Path d="M3 5v14" />
    <Path d="M8 5v14" />
    <Path d="M12 5v14" />
    <Path d="M17 5v14" />
    <Path d="M21 5v14" />
  </>,
);
export const BellIcon = icon(
  "BellIcon",
  <>
    <Path d="M10.268 21a2 2 0 0 0 3.464 0" />
    <Path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
  </>,
);
export const BellRingIcon = icon(
  "BellRingIcon",
  <>
    <Path d="M10.268 21a2 2 0 0 0 3.464 0" />
    <Path d="M22 8c0-2.3-.8-4.3-2-6" />
    <Path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
    <Path d="M4 2C2.8 3.7 2 5.7 2 8" />
  </>,
);
export const BookOpenIcon = icon(
  "BookOpenIcon",
  <>
    <Path d="M12 5v16" />
    <Path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" />
  </>,
);
export const BookmarkIcon = icon(
  "BookmarkIcon",
  <Path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" />,
);
/** 已收藏：实心的 BookmarkIcon */
export function BookmarkFilledIcon({ size = 24, color = "black" }: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" />
    </Svg>
  );
}
export const BrushCleaningIcon = icon(
  "BrushCleaningIcon",
  <>
    <Path d="m16 22-1-4" />
    <Path d="M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1" />
    <Path d="M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z" />
    <Path d="m8 22 1-4" />
  </>,
);
export const BuildingIcon = icon(
  "BuildingIcon",
  <>
    <Path d="M10 12h4" />
    <Path d="M10 8h4" />
    <Path d="M14 21v-3a2 2 0 0 0-4 0v3" />
    <Path d="M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2" />
    <Path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
  </>,
);
export const CakeIcon = icon(
  "CakeIcon",
  <>
    <Path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8" />
    <Path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1" />
    <Path d="M2 21h20" />
    <Path d="M7 8v3" />
    <Path d="M12 8v3" />
    <Path d="M17 8v3" />
    <Path d="M7 4h.01" />
    <Path d="M12 4h.01" />
    <Path d="M17 4h.01" />
  </>,
);
export const CalendarCheckIcon = icon(
  "CalendarCheckIcon",
  <>
    <Path d="M8 2v3" />
    <Path d="M16 2v3" />
    <Rect x={3} y={3} width={18} height={18} rx={2} />
    <Path d="M3 9h18" />
    <Path d="m9 15 2 2 4-4" />
  </>,
);
export const CalendarClockIcon = icon(
  "CalendarClockIcon",
  <>
    <Path d="M16 2v3" />
    <Path d="M17 15.5v1.7l1 .625" />
    <Path d="M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935" />
    <Path d="M3 9h9.873" />
    <Path d="M8 2v3" />
    <Circle cx={17} cy={17} r={5} />
  </>,
);
export const CalendarIcon = icon(
  "CalendarIcon",
  <>
    <Path d="M8 2v3" />
    <Path d="M16 2v3" />
    <Rect x={3} y={3} width={18} height={18} rx={2} />
    <Path d="M3 9h18" />
  </>,
);
export const CameraOffIcon = icon(
  "CameraOffIcon",
  <>
    <Path d="M14.564 14.558a3 3 0 1 1-4.122-4.121" />
    <Path d="m2 2 20 20" />
    <Path d="M20 20H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 .819-.175" />
    <Path d="M9.695 4.024A2 2 0 0 1 10.004 4h3.993a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v7.344" />
  </>,
);
export const CheckCheckIcon = icon(
  "CheckCheckIcon",
  <>
    <Path d="M18 6 7 17l-5-5" />
    <Path d="m22 10-7.5 7.5L13 16" />
  </>,
);
export const CircleIcon = icon("CircleIcon", <Circle cx={12} cy={12} r={10} />);
export const CircleCheckIcon = icon(
  "CircleCheckIcon",
  <>
    <Circle cx={12} cy={12} r={10} />
    <Path d="m16 9-5.5 5.5L8 12" />
  </>,
);
export const CircleQuestionMarkIcon = icon(
  "CircleQuestionMarkIcon",
  <>
    <Circle cx={12} cy={12} r={10} />
    <Path d="M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" />
    <Path d="M12 17h.01" />
  </>,
);
export const ClipboardListIcon = icon(
  "ClipboardListIcon",
  <>
    <Rect width={8} height={4} x={8} y={2} rx={1} />
    <Path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <Path d="M12 11h4" />
    <Path d="M12 16h4" />
    <Path d="M8 11h.01" />
    <Path d="M8 16h.01" />
  </>,
);
export const CoffeeIcon = icon(
  "CoffeeIcon",
  <>
    <Path d="M10 2v2" />
    <Path d="M14 2v2" />
    <Path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" />
    <Path d="M6 2v2" />
  </>,
);
export const CompassIcon = icon(
  "CompassIcon",
  <>
    <Circle cx={12} cy={12} r={10} />
    <Path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" />
  </>,
);
export const CookingPotIcon = icon(
  "CookingPotIcon",
  <>
    <Path d="M2 12h20" />
    <Path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" />
    <Path d="m4 8 16-4" />
    <Path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8" />
  </>,
);
export const CupSodaIcon = icon(
  "CupSodaIcon",
  <>
    <Path d="m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8" />
    <Path d="M5 8h14" />
    <Path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0" />
    <Path d="m12 8 1-6h2" />
  </>,
);
export const DownloadIcon = icon(
  "DownloadIcon",
  <>
    <Path d="M12 15V3" />
    <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <Path d="m7 10 5 5 5-5" />
  </>,
);
export const FileLockIcon = icon(
  "FileLockIcon",
  <>
    <Path d="M4 9.8V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-3" />
    <Path d="M14 2v5a1 1 0 0 0 1 1h5" />
    <Path d="M9 17v-2a2 2 0 0 0-4 0v2" />
    <Rect width={8} height={5} x={3} y={17} rx={1} />
  </>,
);
export const FilePenLineIcon = icon(
  "FilePenLineIcon",
  <>
    <Path d="M14.364 13.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 0 0-3.004-3.004z" />
    <Path d="M14.487 7.858A1 1 0 0 1 14 7V2" />
    <Path d="M20 19.645V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l2.516 2.516" />
    <Path d="M8 18h1" />
  </>,
);
export const FileXIcon = icon(
  "FileXIcon",
  <>
    <Path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
    <Path d="M14 2v5a1 1 0 0 0 1 1h5" />
    <Path d="m14.5 12.5-5 5" />
    <Path d="m9.5 12.5 5 5" />
  </>,
);
export const FlagIcon = icon(
  "FlagIcon",
  <Path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528" />,
);
export const FlashlightIcon = icon(
  "FlashlightIcon",
  <>
    <Path d="M12 13v1" />
    <Path d="M17 2a1 1 0 0 1 1 1v4a3 3 0 0 1-.6 1.8l-.6.8A4 4 0 0 0 16 12v8a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-8a4 4 0 0 0-.8-2.4l-.6-.8A3 3 0 0 1 6 7V3a1 1 0 0 1 1-1z" />
    <Path d="M6 6h12" />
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
export const FootprintsIcon = icon(
  "FootprintsIcon",
  <>
    <Path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0" />
    <Path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0" />
    <Path d="M16 17h4" />
    <Path d="M4 13h4" />
  </>,
);
export const ForwardIcon = icon(
  "ForwardIcon",
  <>
    <Path d="m15 17 5-5-5-5" />
    <Path d="M4 18v-2a4 4 0 0 1 4-4h12" />
  </>,
);
export const GlobeIcon = icon(
  "GlobeIcon",
  <>
    <Circle cx={12} cy={12} r={10} />
    <Path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
    <Path d="M2 12h20" />
  </>,
);
export const HeadsetIcon = icon(
  "HeadsetIcon",
  <>
    <Path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z" />
    <Path d="M21 16v2a4 4 0 0 1-4 4h-5" />
  </>,
);
export const HouseIcon = icon(
  "HouseIcon",
  <>
    <Path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
    <Path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </>,
);
export const ImagesIcon = icon(
  "ImagesIcon",
  <>
    <Path d="m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16" />
    <Path d="M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2" />
    <Circle cx={13} cy={7} r={1} fill="currentColor" />
    <Rect x={8} y={2} width={14} height={14} rx={2} />
  </>,
);
export const GridIcon = icon(
  "GridIcon",
  <>
    <Rect width={7} height={7} x={3} y={3} rx={1} />
    <Rect width={7} height={7} x={14} y={3} rx={1} />
    <Rect width={7} height={7} x={14} y={14} rx={1} />
    <Rect width={7} height={7} x={3} y={14} rx={1} />
  </>,
);
export const InfoIcon = icon(
  "InfoIcon",
  <>
    <Circle cx={12} cy={12} r={10} />
    <Path d="M12 16v-4" />
    <Path d="M12 8h.01" />
  </>,
);
export const LibraryIcon = icon(
  "LibraryIcon",
  <>
    <Path d="m16 6 4 14" />
    <Path d="M12 6v14" />
    <Path d="M8 8v12" />
    <Path d="M4 4v16" />
  </>,
);
export const ListIcon = icon(
  "ListIcon",
  <>
    <Path d="M3 5h.01" />
    <Path d="M3 12h.01" />
    <Path d="M3 19h.01" />
    <Path d="M8 5h13" />
    <Path d="M8 12h13" />
    <Path d="M8 19h13" />
  </>,
);
export const ListChecksIcon = icon(
  "ListChecksIcon",
  <>
    <Path d="M13 5h8" />
    <Path d="M13 12h8" />
    <Path d="M13 19h8" />
    <Path d="m3 17 2 2 4-4" />
    <Path d="m3 7 2 2 4-4" />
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
export const MapIcon = icon(
  "MapIcon",
  <>
    <Path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" />
    <Path d="M15 5.764v15" />
    <Path d="M9 3.236v15" />
  </>,
);
export const MenuIcon = icon(
  "MenuIcon",
  <>
    <Path d="M4 5h16" />
    <Path d="M4 12h16" />
    <Path d="M4 19h16" />
  </>,
);
export const MessageIcon = icon(
  "MessageIcon",
  <Path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />,
);
export const MessageSquareTextIcon = icon(
  "MessageSquareTextIcon",
  <>
    <Path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" />
    <Path d="M7 11h10" />
    <Path d="M7 15h6" />
    <Path d="M7 7h8" />
  </>,
);
export const MonitorSmartphoneIcon = icon(
  "MonitorSmartphoneIcon",
  <>
    <Path d="M10 14v4" />
    <Path d="M18 5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h7" />
    <Path d="M7 18h4" />
    <Rect x={15} y={9} width={7} height={12} rx={2} />
  </>,
);
export const MoonIcon = icon(
  "MoonIcon",
  <Path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />,
);
export const MusicIcon = icon(
  "MusicIcon",
  <>
    <Path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19" />
    <Circle cx={18} cy={16} r={3} />
    <Circle cx={6} cy={19} r={3} />
  </>,
);
export const PaletteIcon = icon(
  "PaletteIcon",
  <>
    <Path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" />
    <Circle cx={13.5} cy={6.5} r={0.5} />
    <Circle cx={17.5} cy={10.5} r={0.5} />
    <Circle cx={6.5} cy={12.5} r={0.5} />
    <Circle cx={8.5} cy={7.5} r={0.5} />
  </>,
);
export const PencilIcon = icon(
  "PencilIcon",
  <>
    <Path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
    <Path d="m15 5 4 4" />
  </>,
);
export const PhoneIcon = icon(
  "PhoneIcon",
  <Path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />,
);
export const PinIcon = icon(
  "PinIcon",
  <>
    <Path d="M12 17v5" />
    <Path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
  </>,
);
export const ReplyIcon = icon(
  "ReplyIcon",
  <>
    <Path d="M20 18v-2a4 4 0 0 0-4-4H4" />
    <Path d="m9 17-5-5 5-5" />
  </>,
);
export const RotateCcwSquareIcon = icon(
  "RotateCcwSquareIcon",
  <>
    <Path d="M20 9V7a2 2 0 0 0-2-2h-6" />
    <Path d="m15 2-3 3 3 3" />
    <Path d="M20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2" />
  </>,
);
export const ScanIcon = icon(
  "ScanIcon",
  <>
    <Path d="M3 7V5a2 2 0 0 1 2-2h2" />
    <Path d="M17 3h2a2 2 0 0 1 2 2v2" />
    <Path d="M21 17v2a2 2 0 0 1-2 2h-2" />
    <Path d="M7 21H5a2 2 0 0 1-2-2v-2" />
    <Path d="M7 12h10" />
  </>,
);
export const ScanTextIcon = icon(
  "ScanTextIcon",
  <>
    <Path d="M3 7V5a2 2 0 0 1 2-2h2" />
    <Path d="M17 3h2a2 2 0 0 1 2 2v2" />
    <Path d="M21 17v2a2 2 0 0 1-2 2h-2" />
    <Path d="M7 21H5a2 2 0 0 1-2-2v-2" />
    <Path d="M7 8h8" />
    <Path d="M7 12h10" />
    <Path d="M7 16h6" />
  </>,
);
export const SearchXIcon = icon(
  "SearchXIcon",
  <>
    <Path d="m13.5 8.5-5 5" />
    <Path d="m8.5 8.5 5 5" />
    <Circle cx={11} cy={11} r={8} />
    <Path d="m21 21-4.3-4.3" />
  </>,
);
export const ScanLineIcon = icon(
  "ScanLineIcon",
  <>
    <Path d="M3 7V5a2 2 0 0 1 2-2h2" />
    <Path d="M17 3h2a2 2 0 0 1 2 2v2" />
    <Path d="M21 17v2a2 2 0 0 1-2 2h-2" />
    <Path d="M7 21H5a2 2 0 0 1-2-2v-2" />
    <Path d="M7 12h10" />
  </>,
);
export const SettingsIcon = icon(
  "SettingsIcon",
  <>
    <Path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />
    <Circle cx={12} cy={12} r={3} />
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
export const Share2Icon = icon(
  "Share2Icon",
  <>
    <Circle cx={18} cy={5} r={3} />
    <Circle cx={6} cy={12} r={3} />
    <Circle cx={18} cy={19} r={3} />
    <Line x1={8.59} x2={15.42} y1={13.51} y2={17.49} />
    <Line x1={15.41} x2={8.59} y1={6.51} y2={10.49} />
  </>,
);
export const SheetIcon = icon(
  "SheetIcon",
  <>
    <Rect width={18} height={18} x={3} y={3} rx={2} ry={2} />
    <Line x1={3} x2={21} y1={9} y2={9} />
    <Line x1={3} x2={21} y1={15} y2={15} />
    <Line x1={9} x2={9} y1={9} y2={21} />
    <Line x1={15} x2={15} y1={9} y2={21} />
  </>,
);
export const ShieldCheckIcon = icon(
  "ShieldCheckIcon",
  <>
    <Path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    <Path d="m9 12 2 2 4-4" />
  </>,
);
export const ShirtIcon = icon(
  "ShirtIcon",
  <Path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23" />,
);
export const SlidersHorizontalIcon = icon(
  "SlidersHorizontalIcon",
  <>
    <Path d="M10 5H3" />
    <Path d="M12 19H3" />
    <Path d="M14 3v4" />
    <Path d="M16 17v4" />
    <Path d="M21 12h-9" />
    <Path d="M21 19h-5" />
    <Path d="M21 5h-7" />
    <Path d="M8 10v4" />
    <Path d="M8 12H3" />
  </>,
);
export const SmartphoneIcon = icon(
  "SmartphoneIcon",
  <>
    <Rect x={6} y={2} width={12} height={20} rx={2} ry={2} />
    <Path d="M12 18h.01" />
  </>,
);
export const SquarePenIcon = icon(
  "SquarePenIcon",
  <>
    <Path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <Path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
  </>,
);
export const StarIcon = icon(
  "StarIcon",
  <Path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" />,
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
export const TextQuoteIcon = icon(
  "TextQuoteIcon",
  <>
    <Path d="M17 5H3" />
    <Path d="M21 12H8" />
    <Path d="M21 19H8" />
    <Path d="M3 12v7" />
  </>,
);
export const TicketIcon = icon(
  "TicketIcon",
  <>
    <Path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
    <Path d="M13 5v2" />
    <Path d="M13 17v2" />
    <Path d="M13 11v2" />
  </>,
);
export const TreesIcon = icon(
  "TreesIcon",
  <>
    <Path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0" />
    <Path d="M7 16v6" />
    <Path d="M13 19v3" />
    <Path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5" />
  </>,
);
export const UmbrellaIcon = icon(
  "UmbrellaIcon",
  <>
    <Path d="M12 13v7a2 2 0 0 0 4 0" />
    <Path d="M12 2v2" />
    <Path d="M20.992 13a1 1 0 0 0 .97-1.274 10.284 10.284 0 0 0-19.923 0A1 1 0 0 0 3 13z" />
  </>,
);
export const Undo2Icon = icon(
  "Undo2Icon",
  <>
    <Path d="M9 14 4 9l5-5" />
    <Path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />
  </>,
);
export const UserRoundIcon = icon(
  "UserRoundIcon",
  <>
    <Circle cx={12} cy={8} r={5} />
    <Path d="M20 21a8 8 0 0 0-16 0" />
  </>,
);
export const UserRoundXIcon = icon(
  "UserRoundXIcon",
  <>
    <Path d="m16.5 16.5 5 5" />
    <Path d="M2 21a8 8 0 0 1 11.531-7.18" />
    <Path d="m21.5 16.5-5 5" />
    <Circle cx={10} cy={8} r={5} />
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
export const VenusAndMarsIcon = icon(
  "VenusAndMarsIcon",
  <>
    <Path d="M10 20h4" />
    <Path d="M12 16v6" />
    <Path d="M17 2h4v4" />
    <Path d="m21 2-5.46 5.46" />
    <Circle cx={12} cy={11} r={5} />
  </>,
);
export const WifiIcon = icon(
  "WifiIcon",
  <>
    <Path d="M12 20h.01" />
    <Path d="M2 8.82a15 15 0 0 1 20 0" />
    <Path d="M5 12.859a10 10 0 0 1 14 0" />
    <Path d="M8.5 16.429a5 5 0 0 1 7 0" />
  </>,
);
