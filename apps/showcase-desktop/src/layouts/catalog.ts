import type { ComponentType } from "react";
import type { Screens } from "./names";
import account from "./screens/account";
import accountSwitch from "./screens/account-switch";
import chat from "./screens/chat";
import contentFiles from "./screens/content-files";
import contentInbox from "./screens/content-inbox";
import editor from "./screens/editor";
import editorCanvas from "./screens/editor-canvas";
import errors from "./screens/errors";
import mainWindowFiles from "./screens/main-window-files";
import mainWindowInbox from "./screens/main-window-inbox";
import mainWindowReading from "./screens/main-window-reading";
import mainWindowToday from "./screens/main-window-today";
import platforms from "./screens/platforms";
import preferences from "./screens/preferences";
import resizing from "./screens/resizing";
import smallWindows from "./screens/small-windows";
import startup from "./screens/startup";
import system from "./screens/system";

/** 已经做好的。每一类登记在 screens/ 自己的文件里，加一行，目录里就能点开。这个文件不用再改 */
export const SCREENS: Readonly<Record<string, ComponentType | undefined>> = {
  ...mainWindowInbox,
  ...mainWindowFiles,
  ...mainWindowReading,
  ...mainWindowToday,
  ...resizing,
  ...platforms,
  ...startup,
  ...account,
  ...accountSwitch,
  ...contentInbox,
  ...contentFiles,
  ...chat,
  ...editor,
  ...editorCanvas,
  ...preferences,
  ...smallWindows,
  ...system,
  ...errors,
} satisfies Screens;
