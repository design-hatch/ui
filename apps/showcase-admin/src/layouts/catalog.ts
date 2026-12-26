import type { ReactNode } from "react";
import type { Screens } from "./names";
import { ACCOUNTS } from "./screens/accounts";
import { DETAILS } from "./screens/details";
import { ERRORS } from "./screens/errors";
import { FILTERS } from "./screens/filters";
import { FORMS } from "./screens/forms";
import { FRAMES } from "./screens/frames";
import { LISTS } from "./screens/lists";
import { OVERVIEWS } from "./screens/overviews";

/** 已经做好的。每类登记在 screens/ 自己的文件里，加一行，目录里就能点开 */
export const SCREENS: Readonly<Record<string, (() => ReactNode) | undefined>> = {
  ...FRAMES,
  ...ACCOUNTS,
  ...OVERVIEWS,
  ...LISTS,
  ...FILTERS,
  ...DETAILS,
  ...FORMS,
  ...ERRORS,
} satisfies Screens;
