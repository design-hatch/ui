import type { Screens } from "./names";
import { ACCOUNT } from "./screens/account";
import { DETAIL } from "./screens/detail";
import { FILTER } from "./screens/filter";
import { FORM } from "./screens/form";
import { FRAME } from "./screens/frame";
import { INTERACTION } from "./screens/interaction";
import { LIST } from "./screens/list";
import { MAP } from "./screens/map";
import { MEDIA } from "./screens/media";
import { ONBOARDING } from "./screens/onboarding";
import { SCAN } from "./screens/scan";
import { SEARCH } from "./screens/search";
import { SETTINGS } from "./screens/settings";
import { STATUS } from "./screens/status";
import { SUPPORT } from "./screens/support";

/** 已经做好的。每类登记在 screens/ 自己的文件里，加一行，目录里就能点开 */
export const SCREENS: Screens = {
  ...FRAME,
  ...ONBOARDING,
  ...ACCOUNT,
  ...LIST,
  ...FILTER,
  ...SEARCH,
  ...DETAIL,
  ...FORM,
  ...INTERACTION,
  ...SETTINGS,
  ...SUPPORT,
  ...MEDIA,
  ...SCAN,
  ...MAP,
  ...STATUS,
};
