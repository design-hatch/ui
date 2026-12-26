import type { ReactNode } from "react";
import type { Screens } from "./names";
import { RESPONSIVE } from "./screens/responsive";

/** 已经做好的。每类登记在 screens/ 自己的文件里，加一行，目录里就能点开 */
export const SCREENS: Readonly<Record<string, (() => ReactNode) | undefined>> = {
  ...RESPONSIVE,
} satisfies Screens;
