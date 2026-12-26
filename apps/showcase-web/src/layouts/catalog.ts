import type { ReactNode } from "react";
import type { Screens } from "./names";
import { BLOCKS } from "./screens/blocks";
import { CONTENT } from "./screens/content";
import { RESPONSIVE } from "./screens/responsive";
import { SITE } from "./screens/site";

/** 已经做好的。每类登记在 screens/ 自己的文件里，加一行，目录里就能点开 */
export const SCREENS: Readonly<Record<string, (() => ReactNode) | undefined>> = {
  ...BLOCKS,
  ...SITE,
  ...CONTENT,
  ...RESPONSIVE,
} satisfies Screens;
