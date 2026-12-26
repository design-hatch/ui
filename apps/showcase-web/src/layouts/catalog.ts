import type { ReactNode } from "react";
import type { Screens } from "./names";
import { ACCOUNT } from "./screens/account";
import { BLOCKS } from "./screens/blocks";
import { CONTENT } from "./screens/content";
import { H5 } from "./screens/h5";
import { RESPONSIVE } from "./screens/responsive";
import { SITE } from "./screens/site";
import { STATUS } from "./screens/status";

/** 已经做好的。每类登记在 screens/ 自己的文件里，加一行，目录里就能点开 */
export const SCREENS: Readonly<Record<string, (() => ReactNode) | undefined>> = {
  ...BLOCKS,
  ...SITE,
  ...CONTENT,
  ...ACCOUNT,
  ...H5,
  ...STATUS,
  ...RESPONSIVE,
} satisfies Screens;
