import type { ReactNode } from "react";
import type { Screens } from "./names";
import { CONTENT } from "./screens/content";

/** 已经做好的。每类登记在 screens/ 自己的文件里，加一行，目录里就能点开 */
export const SCREENS: Readonly<Record<string, (() => ReactNode) | undefined>> = {
  ...CONTENT,
} satisfies Screens;
