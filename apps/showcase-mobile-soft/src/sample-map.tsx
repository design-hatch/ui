import Svg, { Path } from "react-native-svg";
import { useColor } from "@ui/mobile-soft/lib";

/** 整张底图的大小 */
export const SAMPLE_MAP = { width: 800, height: 1500 } as const;

/** 示例用的底图：自己画的水面、绿地和道路，代替地图服务商的控件。area 是显示哪一块，写法和 viewBox 一样 */
export function SampleMap({ area = "320 540 343 180" }: { area?: string }) {
  const water = useColor("info-muted");
  const green = useColor("success-muted");
  const road = useColor("bg-surface");
  const line = {
    fill: "none",
    stroke: road,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <Svg width="100%" height="100%" viewBox={area} preserveAspectRatio="xMidYMid slice">
      <Path
        fill={water}
        d="M640 0c-40 200 50 380 0 560s-80 200-30 340 90 200 40 360 40 160 20 240h130v-1500z"
      />
      <Path
        fill={green}
        d="M436 640h100q16 0 16 16v86q0 16-16 16h-100q-16 0-16-16v-86q0-16 16-16zm-90 220h122q16 0 16 16v114q0 16-16 16h-122q-16 0-16-16v-114q0-16 16-16zm-196-340h120q16 0 16 16v104q0 16-16 16h-120q-16 0-16-16v-104q0-16 16-16zm350 610h90q16 0 16 16v84q0 16-16 16h-90q-16 0-16-16v-84q0-16 16-16z"
      />
      <Path
        {...line}
        strokeWidth={6}
        d="M0 440h620m-320 260h104m164-10h32m-600 110h300m0 30h290m-590 200h620m-310 80h330m-580 190h590m-340-860v1060m190-720v720m68-1060v320m-368-60v800m-100-1500v1500m400-1500v560"
      />
      <Path
        {...line}
        strokeWidth={14}
        d="M0 640c140 0 240 50 330 30s190-110 310-80m-236-590v780c0 80-104 120-144 230s-20 290-10 490m10-490c100 60 260 50 390 70"
      />
    </Svg>
  );
}
