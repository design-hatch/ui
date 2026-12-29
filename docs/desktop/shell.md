# 桌面端：接到外壳

先照[装进项目](install.md)装好组件，在浏览器里看得到窗口，再照这里接。圆角、影子、macOS 的圆钮和 Windows 右上角的三个按钮都由系统画，页面只留出位置。

Electron 的代码在 macOS 上用 Electron 45 跑过，托盘图标、全局快捷键和打成安装包还没试。Tauri 的照文档写，没有跑过。两种都没在真的 Windows 上跑过。

## 接到 Electron

先装 Electron：

```bash
npm install -D electron
```

`package.json` 里写上 `"main": "electron/main.ts"`，再确认有 `"type": "module"`，Vite 的模板自带。Electron 45 能直接运行 `.ts`，不用先编译。`tsconfig.node.json` 的 `include` 加上 `"electron"`，构建时才会检查主进程的类型。

主进程 `electron/main.ts`：

```ts
import { join } from "node:path";
import {
  app,
  BrowserWindow,
  type BrowserWindowConstructorOptions,
  ipcMain,
  Menu,
  nativeTheme,
  shell,
} from "electron";

const mac = process.platform === "darwin";

/** 和主题里的 bg-page、text-primary、text-disabled 一样，换肤时一起改 */
const COLORS = {
  light: { page: "#edf2f6", focused: "#1b2833", blurred: "#8595a1" },
  dark: { page: "#111a22", focused: "#f6f9fb", blurred: "#71818d" },
};

/** 打开页面。page 写在网址的 # 后面，开着几个窗口时靠它决定画什么 */
function load(win: BrowserWindow, page = "") {
  if (process.env.DEV_URL) void win.loadURL(`${process.env.DEV_URL}/#${page}`);
  else void win.loadFile(join(import.meta.dirname, "../dist/index.html"), { hash: page });
}

function createWindow(page = "", options: BrowserWindowConstructorOptions = {}) {
  /** 登录、关于这样大小固定的小窗口 */
  const small = options.resizable === false;
  const win = new BrowserWindow({
    width: 1104,
    height: 688,
    // 小窗口比这还小，不能写，写了会被撑大
    ...(!small && { minWidth: 720, minHeight: 480 }),
    show: false,
    titleBarStyle: "hidden",
    trafficLightPosition: { x: 32, y: 25 },
    titleBarOverlay: !mac,
    // 窗口在后面时，点一下按钮就算数，不用先点一下切过来
    acceptFirstMouse: true,
    webPreferences: {
      preload: join(import.meta.dirname, "preload.cjs"),
      // 放大主窗口时，别的窗口也会一起放大。小窗口大小固定，放大了放不下，单独算
      zoomMode: small ? "isolated" : "default",
    },
    ...options,
  });

  // Windows 右上角的三个按钮由系统画，和标题栏一样高。标题栏里只有标题的高 40，小窗口都是这样
  const height = small ? 40 : 48;
  // 它们和窗口的底色跟着主题、焦点换
  const paint = () => {
    const { page, focused, blurred } = COLORS[nativeTheme.shouldUseDarkColors ? "dark" : "light"];
    win.setBackgroundColor(page);
    if (mac) return;
    const symbolColor = win.isFocused() ? focused : blurred;
    win.setTitleBarOverlay({ color: page, symbolColor, height });
  };
  paint();
  win.on("focus", paint);
  win.on("blur", paint);
  nativeTheme.on("updated", paint);
  win.on("closed", () => nativeTheme.off("updated", paint));

  const tell = () => win.webContents.send("full-screen", win.isFullScreen());
  win.on("enter-full-screen", tell);
  win.on("leave-full-screen", tell);

  // 拖一个链接进来、点了网页链接，都不能把应用自己的页面换掉
  win.webContents.on("will-navigate", (event) => {
    if (event.url !== win.webContents.getURL()) event.preventDefault();
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) void shell.openExternal(url);
    return { action: "deny" };
  });

  win.once("ready-to-show", () => win.show());
  load(win, page);
  return win;
}

/** 只开一个的窗口，例如主窗口、偏好设置。已经开着就调到前面 */
const opened = new Map<string, BrowserWindow>();
function openOnce(page: string, options?: BrowserWindowConstructorOptions) {
  const before = opened.get(page);
  if (before?.isMinimized()) before.restore();
  if (before) return before.show();
  const win = createWindow(page, options);
  opened.set(page, win);
  win.on("closed", () => opened.delete(page));
}
/** 记住上次的位置、大小和最大化，靠 name 认出是哪个窗口。同时开着的窗口名字不能重复 */
const openMain = () => openOnce("", { name: "main", windowStatePersistence: true });

ipcMain.handle("full-screen", (event) =>
  BrowserWindow.fromWebContents(event.sender)?.isFullScreen(),
);
ipcMain.on("move-controls", (event, { x, y }: { x: number; y: number }) => {
  if (!mac) return;
  // 圆钮不跟着页面放大，一直是 14 高，对准放大以后那一行的中间
  const zoom = event.sender.getZoomFactor();
  BrowserWindow.fromWebContents(event.sender)?.setWindowButtonPosition({
    x: Math.round(x * zoom),
    y: Math.round((y + 7) * zoom - 7),
  });
});

void app.whenReady().then(() => {
  // Windows 的菜单栏画在页面里。系统自带的那份不拿掉，它的 Ctrl+W、Ctrl+R 会抢在页面前面
  if (!mac) Menu.setApplicationMenu(null);
  openMain();
  // macOS 上窗口都关了应用还开着，点程序坞里的图标再打开
  app.on("activate", () => {
    if (!opened.has("")) openMain();
  });
});
app.on("window-all-closed", () => {
  if (!mac) app.quit();
});
```

`electron/preload.cjs`，它只能写成 CommonJS：

```js
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("shell", {
  moveControls: (at) => ipcRenderer.send("move-controls", at),
  onFullScreen: (run) => {
    const listen = (_event, fullScreen) => run(fullScreen);
    ipcRenderer.on("full-screen", listen);
    void ipcRenderer.invoke("full-screen").then(run);
    return () => ipcRenderer.off("full-screen", listen);
  },
});
```

开发时先运行 `npm run dev`，再开一个终端，带上 Vite 的地址：

```bash
DEV_URL=http://localhost:5173 npx electron .
```

Windows 的 PowerShell 里写成 `$env:DEV_URL="http://localhost:5173"; npx electron .`。不带 `DEV_URL` 时读构建好的文件，`vite.config.ts` 里要写 `base: "./"`，先 `npm run build`，再 `npx electron .`。第一次运行时它才去 GitHub 下载程序本体，要等一会儿。

再开别的窗口，例如偏好设置，写 `openOnce("/preferences", { width: 880, height: 640, resizable: false })`，页面照 `location.hash` 决定画什么。用了路由库的选按 `#` 分的那一种：构建好的页面从文件打开，没有服务器帮忙转。

另外要留意：

- 小窗口（登录、关于、偏好设置）给 `WindowFrame` 也传 `resizable={false}`。macOS 圆钮的位置由 `onControlsMove` 告诉外壳，不用自己算。编辑器这种标题栏里只有标题的大窗口，Windows 上的三个按钮也是高 40，把 `createWindow` 里的 `height` 改一下。
- macOS 的菜单在屏幕顶部，由系统画。没有设置时是 Electron 自带的英文菜单，换成自己的见[菜单和命令](#菜单和命令)。不要设成空，不然复制、粘贴、全选的快捷键都没有了。
- 页面和菜单里都有的快捷键，页面先拿到，处理过的菜单就不再触发。录快捷键时（`HotkeyField` 的 `onRecordingChange`）调一次 `webContents.setIgnoreMenuShortcuts(true)`，录完再改回来，不然按到菜单里有的就直接执行了。
- 要让人自己选深浅色的，在主进程里改 `nativeTheme.themeSource`，值是 `"system"`、`"light"`、`"dark"`。窗口底色、Windows 右上角的按钮和页面会一起换，`followSystem()` 不用改。
- 拖进来的文件要它在磁盘上的位置时，在 preload 里用 `webUtils.getPathForFile(file)`。
- 系统通知用 Electron 的 `Notification`。有的系统不显示通知里的按钮，所以点通知本身也要能完成同一件事。macOS 上没签名的应用不显示通知。

### 关窗口前先问

有内容没存好时，关窗口、退出都要等它存完，存不了的要问一句。新建 `electron/before-close.ts`：

```ts
import { app, type BrowserWindow } from "electron";

/** 关以前要先问的窗口。页面卡住时问不到，先拿掉，好了再放回来 */
const windows = new Set<BrowserWindow>();

/** 等页面做完 beforeClose：没存好的存完、问完。选了取消就一直没有结果，后面的都不做 */
async function ask(win: BrowserWindow) {
  if (!windows.has(win) || win.webContents.isCrashed()) return;
  // 过一会儿还没好，多半是在问，把窗口调到前面
  const timer = setTimeout(() => windows.has(win) && win.show(), 300);
  // 正问着窗口没了，当作问完了
  await win.webContents.executeJavaScript("window.beforeClose?.()").catch(() => {});
  clearTimeout(timer);
}

let leaving = false;
/** 离开应用以前一个窗口一个窗口地问，都好了才做 then。有一个选了取消，别的窗口也都留着 */
export async function leaveApp(then: () => void) {
  for (const win of windows) await ask(win);
  leaving = true;
  then();
}
app.on("before-quit", (event) => {
  if (leaving) return;
  event.preventDefault();
  void leaveApp(() => app.quit());
});

export function askBeforeClose(win: BrowserWindow) {
  windows.add(win);
  win.on("unresponsive", () => windows.delete(win));
  win.on("responsive", () => windows.add(win));
  win.on("closed", () => windows.delete(win));
  win.on("close", (event) => {
    if (leaving) return;
    event.preventDefault();
    void ask(win).then(() => !win.isDestroyed() && win.destroy());
  });
}
```

在 `electron/main.ts` 里引入，`createWindow` 最后 `return win` 前面加一句 `askBeforeClose(win)`。主进程的文件互相引用时要写 `.ts`：

```ts
import { askBeforeClose } from "./before-close.ts";
```

重启装更新也要先问，写成 `leaveApp(() => autoUpdater.quitAndInstall())`。页面里的 `window.close()` 不经过这里，直接就关了，换成发给主进程，让它 `win.close()`。

页面这边新建 `src/before-close.ts`：

```ts
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    /** 外壳关窗口、退出前调它，有了结果才关 */
    beforeClose?: () => Promise<void>;
  }
}

/** 关窗口、退出前先做完 leave：存好了、问完了再调 then。选了取消就不调，窗口留着 */
export function useBeforeClose(leave: (then: () => void) => void) {
  const latest = useRef(leave);
  useEffect(() => {
    latest.current = leave;
  });
  useEffect(() => {
    window.beforeClose = () => new Promise((then) => latest.current(then));
    return () => {
      window.beforeClose = undefined;
    };
  }, []);
}
```

在有内容要存的那一屏调用，`confirm` 从 `@/components/ui/dialog` 引入：

```tsx
useBeforeClose(async (then) => {
  const primary = { label: "不保存" };
  if (saved || (await confirm({ title: "不保存就关掉吗？", danger: true, primary }))) then();
});
```

复制了编辑器、画布页面的，存和问都写好了，直接交给它们：编辑器写 `useBeforeClose((then) => (workspace.current ? workspace.current.leave(then) : then()))`，`workspace` 是传给 `EditorWorkspace` 的 `ref`；画布用 `use-canvas-save.ts` 的 `settle()`。

### 菜单和命令

复制了 `app-window.tsx` 外框的看这一节。关窗口、缩放、全屏这几条归外壳做，页面点了发给主进程；macOS 屏幕顶部的菜单由系统画，内容由页面发过去，能不能点、打没打勾才跟得上。新建 `electron/menu.ts`：

```ts
import { app, BrowserWindow, ipcMain, Menu, type MenuItemConstructorOptions } from "electron";

/** 归外壳做的几条命令，页面里点了菜单、按了快捷键都发到这里 */
const COMMANDS: Record<string, (win: BrowserWindow) => void> = {
  close: (win) => win.close(),
  minimize: (win) => win.minimize(),
  "full-screen": (win) => win.setFullScreen(!win.isFullScreen()),
  "zoom-in": ({ webContents }) => webContents.setZoomLevel(webContents.getZoomLevel() + 0.5),
  "zoom-out": ({ webContents }) => webContents.setZoomLevel(webContents.getZoomLevel() - 0.5),
  quit: () => app.quit(),
};

/** 用系统自带的：剪切、复制作用在光标所在的输入框上，隐藏、退出归系统 */
const ROLES: Record<string, MenuItemConstructorOptions["role"]> = {
  undo: "undo",
  redo: "redo",
  cut: "cut",
  copy: "copy",
  paste: "paste",
  "select-all": "selectAll",
  hide: "hide",
  "hide-others": "hideOthers",
  "show-all": "unhide",
  quit: "quit",
};

type Entry = {
  id: string;
  label: string;
  /** 页面里的写法，例如 mod+shift+n */
  shortcut?: string;
  enabled: boolean;
  checked?: boolean;
  /** 页面自己没有接，用系统自带的 */
  system: boolean;
};
type Menus = { label: string; groups: Entry[][] }[];

/** more 是不挑窗口的几条，例如新建窗口、打开偏好设置。窗口都关了也能点 */
export function connectMenu(more: Record<string, () => void>) {
  ipcMain.on("run", ({ sender }, id: string) => {
    const win = BrowserWindow.fromWebContents(sender);
    if (more[id]) more[id]();
    else if (win) COMMANDS[id]?.(win);
  });

  /** 换成这个窗口的菜单。不传窗口就是都关了 */
  const show = (menus: Menus, win?: BrowserWindow) => {
    const itemOf = (entry: Entry): MenuItemConstructorOptions => {
      const { id, label, shortcut, enabled, checked, system } = entry;
      if (system && ROLES[id]) return { role: ROLES[id], label };
      return {
        label,
        enabled: id in more || (!!win && enabled),
        ...(checked !== undefined && { type: "checkbox", checked: !!win && checked }),
        accelerator: shortcut?.replace(/\+\+$/, "+Plus").replace("mod", "CommandOrControl"),
        click: () => {
          if (more[id]) more[id]();
          else if (win && !win.isDestroyed()) win.webContents.send("menu", id);
        },
      };
    };
    const line = { type: "separator" } as const;
    const template = menus.map(({ label, groups }) => ({
      label,
      submenu: groups.flatMap((group, index) => [...(index ? [line] : []), ...group.map(itemOf)]),
    }));
    Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  };

  /** 每个窗口一份，焦点到哪个窗口就换成它的 */
  const kept = new Map<BrowserWindow, Menus>();
  ipcMain.on("menu", ({ sender }, menus: Menus) => {
    const win = BrowserWindow.fromWebContents(sender);
    if (process.platform !== "darwin" || !win) return;
    if (!kept.has(win)) {
      win.on("focus", () => show(kept.get(win) ?? menus, win));
      win.on("closed", () => {
        kept.delete(win);
        if (kept.size === 0) show(menus);
      });
    }
    kept.set(win, menus);
    const focused = BrowserWindow.getFocusedWindow();
    if (!focused || focused === win) show(menus, win);
  });
}
```

在 `electron/main.ts` 里引入 `connectMenu`，在 `whenReady` 里、`openMain()` 前面写：

```ts
connectMenu({
  "new-window": () => createWindow(),
  settings: () => openOnce("/preferences", { width: 880, height: 640, resizable: false }),
  about: () => openOnce("/about", { width: 320, height: 400, resizable: false }),
});
```

`electron/preload.cjs` 的 `shell` 里再加三样：

```js
  run: (id) => ipcRenderer.send("run", id),
  setMenu: (menus) => ipcRenderer.send("menu", menus),
  onMenu: (run) => {
    const listen = (_event, id) => run(id);
    ipcRenderer.on("menu", listen);
    return () => ipcRenderer.off("menu", listen);
  },
```

页面这边新建 `src/system-menu.tsx`：

```tsx
import { useEffect } from "react";
import {
  type Actions,
  APP_MENUS,
  type CommandId,
  commandOf,
  menuLabel,
  useShortcutOf,
} from "./layouts/commands";
import { useSystemMenu } from "./layouts/use-system-menu";

declare global {
  interface Shell {
    run: (id: string) => void;
    setMenu: (menus: unknown) => void;
    onMenu: (run: (id: string) => void) => () => void;
  }
}

const run = (id: CommandId) => () => window.shell?.run(id);
/** 归外壳做的几条命令，传给 SmallWindow 的 actions */
export const smallActions: Actions = {
  "new-window": run("new-window"),
  about: run("about"),
  close: run("close"),
  minimize: run("minimize"),
  quit: run("quit"),
};
/** 传给 AppWindow 的 actions，大小能变的才有缩放和全屏 */
export const shellActions: Actions = {
  ...smallActions,
  "full-screen": run("full-screen"),
  "zoom-in": run("zoom-in"),
  "zoom-out": run("zoom-out"),
};

/** 放在 AppWindow、SmallWindow 里面。告诉外壳屏幕顶部的菜单有哪几条、现在能不能点 */
export function SystemMenu() {
  const menu = useSystemMenu();
  const shortcutOf = useShortcutOf();
  const entryOf = (id: CommandId) => {
    const state = menu.states[id];
    const shortcut = shortcutOf(id);
    return {
      id,
      label: menuLabel(id, "mac", state?.label),
      shortcut: typeof shortcut === "object" ? shortcut.mac : shortcut,
      enabled: !!state && !state.disabled,
      checked: state?.checked,
      // 退出、隐藏一直用系统自带的
      system: !state || !!state.inField || commandOf(id).keys === "system",
    };
  };
  const menus = JSON.stringify(
    APP_MENUS.mac.map(({ label, groups }) => ({
      label,
      groups: groups.map((ids) => ids.map(entryOf)),
    })),
  );
  // 内容真的变了才发
  useEffect(() => window.shell?.setMenu(JSON.parse(menus)), [menus]);
  useEffect(() => window.shell?.onMenu((id) => menu.run(id as CommandId)));
  return null;
}
```

用的时候，`onSettings` 也交给外壳：

```tsx
<AppWindow
  native={!!window.shell}
  fullScreen={fullScreen}
  onControlsMove={window.shell?.moveControls}
  onSettings={() => window.shell?.run("settings")}
  actions={{
    ...shellActions,
    ...(fullScreen && {
      "full-screen": { label: "退出全屏幕", run: () => window.shell?.run("full-screen") },
    }),
  }}
  {...rest}
>
  {children}
  <SystemMenu />
  <Toaster />
  <ConfirmHost />
</AppWindow>
```

`commands.tsx` 里有四处写着“应用名”，换成自己的。打成安装包以前，最左边那个菜单显示的是 `Electron`，由系统按应用的名字写。

### 没有标题栏的小窗口

托盘菜单、托盘面板、快速输入、便签和计时条自己画圆角和影子，外壳给它们一个透明的窗口。新建 `electron/floating.ts`：

```ts
import { join } from "node:path";
import { BrowserWindow, ipcMain, type Rectangle, screen } from "electron";

const mac = process.platform === "darwin";

/** 先开好藏着，要用时 show，不用等它加载。便签这样要记住位置的传 name，名字不能重复 */
export function createFloating(name?: string) {
  return new BrowserWindow({
    ...(name && { name, windowStatePersistence: true }),
    // macOS 上打开它不会把整个应用带到前面，收起以后焦点还在刚才的应用里
    ...(mac && { type: "panel" }),
    show: false,
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    // 不写的话，给影子留的那一圈不能伸到菜单栏上，整个窗口会被往下挤
    enableLargerThanScreen: true,
    // 主窗口放大时不跟着放大
    webPreferences: { preload: join(import.meta.dirname, "preload.cjs"), zoomMode: "isolated" },
  });
}

/** 给影子留的地方，和 src/floating.tsx 里的一样 */
const ROOM = { side: 40, top: 24, bottom: 56 };

/** 放在鼠标所在的那块屏幕上，左右居中，离顶上三分之一 */
export function placeInMiddle(win: BrowserWindow) {
  const { workArea } = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  const x = workArea.x + (workArea.width - win.getBounds().width) / 2;
  const y = workArea.y + workArea.height / 3 - ROOM.top;
  win.setPosition(Math.round(x), Math.round(y));
}

/** 放到托盘图标旁边：macOS 在菜单栏下面，Windows 在任务栏上面，离它 gap，离屏幕右边至少 16 */
export function placeByTray(win: BrowserWindow, icon: Rectangle, gap: number) {
  const { workArea } = screen.getDisplayMatching(icon);
  const { width, height } = win.getBounds();
  const right = workArea.x + workArea.width - 16;
  const bottom = workArea.y + workArea.height - gap;
  const x = Math.min(icon.x, right - (width - 2 * ROOM.side)) - ROOM.side;
  const y = mac ? workArea.y + gap - ROOM.top : bottom + ROOM.bottom - height;
  win.setPosition(Math.round(x), Math.round(y));
}

ipcMain.on("resize", ({ sender }, { width, height }: { width: number; height: number }) =>
  BrowserWindow.fromWebContents(sender)?.setContentSize(Math.ceil(width), Math.ceil(height)),
);
ipcMain.on("pass-through", ({ sender }, on: boolean) =>
  BrowserWindow.fromWebContents(sender)?.setIgnoreMouseEvents(on, { forward: true }),
);
ipcMain.on("hide", ({ sender }) => BrowserWindow.fromWebContents(sender)?.hide());
```

`electron/preload.cjs` 的 `shell` 里再加三样：

```js
  resize: (size) => ipcRenderer.send("resize", size),
  passThrough: (on) => ipcRenderer.send("pass-through", on),
  hide: () => ipcRenderer.send("hide"),
```

页面这边新建 `src/floating.tsx`，每个小窗口最外面包一层：

```tsx
import { type ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { useCloseOnBlur } from "@/components/ui/platform";

declare global {
  interface Shell {
    resize: (size: { width: number; height: number }) => void;
    passThrough: (on: boolean) => void;
    hide: () => void;
  }
}

/** 底色透明，四周给影子留出位置，大小跟着内容告诉外壳。按 Esc、点了别处要收起的传 onClose */
export function Floating({ onClose, children }: { onClose?: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    document.documentElement.style.backgroundColor = "transparent";
    const element = box.current;
    if (!element) return;
    const tell = () =>
      window.shell?.resize({ width: element.offsetWidth, height: element.offsetHeight });
    const observer = new ResizeObserver(tell);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // 鼠标在影子那一圈上时，点得到后面的窗口
  useEffect(() => {
    let through = false;
    const look = ({ target }: PointerEvent) => {
      const outside = target === box.current || target === document.documentElement;
      if (outside !== through) window.shell?.passThrough((through = outside));
    };
    addEventListener("pointermove", look);
    return () => removeEventListener("pointermove", look);
  }, []);

  useCloseOnBlur(!!onClose, () => onClose?.());
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      // 收起里面的菜单时按的不算；拼音还没写完时也不算，那时 keyCode 是 229
      if (event.key === "Escape" && !event.defaultPrevented && event.keyCode !== 229) onClose?.();
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, [onClose]);

  // 影子往下偏，所以上面少留、下面多留
  return (
    <div ref={box} className="w-max px-10 pt-6 pb-14">
      {children}
    </div>
  );
}
```

快速输入和托盘面板传 `onClose={() => window.shell?.hide()}`。托盘菜单自己会收，这句写在它的 `onClose` 上，不用再传给 `Floating`。便签和计时条不传，点自己的关闭才收起。

在 `electron/main.ts` 里打开它们，`whenReady` 里 `openMain()` 后面调用一次。快速输入用全局快捷键，托盘菜单点图标。`globalShortcut`、`Tray` 从 `electron` 引入，前面写的三个函数从 `./floating.ts` 引入。图标自己准备：macOS 用 16 × 16 的单色图，文件名以 `Template` 结尾，才会跟着菜单栏变深浅，另放一张两倍大的 `trayTemplate@2x.png`；Windows 用彩色的 `.ico`：

```ts
/** 写在最外面，不然会被回收，图标就没了 */
let tray: Tray;

function openFloatings() {
  const quick = createFloating();
  load(quick, "/quick-entry");
  globalShortcut.register("CommandOrControl+Shift+K", () => {
    if (quick.isVisible()) return quick.hide();
    placeInMiddle(quick);
    quick.show();
  });

  const menu = createFloating();
  load(menu, "/tray-menu");
  let leftAt = 0;
  menu.on("blur", () => (leftAt = Date.now()));
  tray = new Tray(join(import.meta.dirname, "trayTemplate.png"));
  tray.on("click", (_event, icon) => {
    // 开着时又点图标：它先因为失去焦点收起了，不要再打开
    if (Date.now() - leftAt < 300) return;
    placeByTray(menu, icon, mac ? 1 : 12);
    menu.show();
  });
}
```

托盘面板离 macOS 的菜单栏是 8，不是 1。另外要留意：

- 藏着的小窗口也算开着的窗口，有了它们，`window-all-closed` 不会再来。有托盘图标的正好留在托盘里，退出走托盘菜单最后一项；没有托盘图标的，Windows 上在主窗口 `closed` 时自己 `app.quit()`。
- 全局快捷键被别的应用占着时，`register` 返回 `false`，要告诉人换一组。在偏好设置里改了以后，先 `unregister` 原来的。
- 便签的置顶照 `hide` 那样再加一条，主进程里调 `win.setAlwaysOnTop(pinned)`。拖到屏幕边上吸过去、移开几秒变半透明，数字照 `apps/showcase-desktop/src/layouts/screens/` 里的 `snap.ts` 和 `floating.tsx`，换成 `win.setPosition()` 和 `win.setOpacity(0.6)`。

## 接到 Tauri

这一节照 Tauri 2 的文档和源码写的，还没跑过。

macOS 写在 `src-tauri/tauri.conf.json` 里，圆钮由系统画：

```json
{
  "app": {
    "windows": [
      {
        "width": 1104,
        "height": 688,
        "minWidth": 720,
        "minHeight": 480,
        "center": true,
        "titleBarStyle": "Overlay",
        "hiddenTitle": true,
        "trafficLightPosition": { "x": 32, "y": 25 },
        "acceptFirstMouse": true,
        "dragDropEnabled": false
      }
    ]
  }
}
```

Windows 写在 `tauri.windows.conf.json` 里，去掉系统的标题栏，三个按钮由组件画：

```json
{
  "app": {
    "windows": [
      {
        "width": 1104,
        "height": 688,
        "minWidth": 720,
        "minHeight": 480,
        "center": true,
        "decorations": false,
        "dragDropEnabled": false,
        "browserAcceleratorKeys": false
      }
    ]
  }
}
```

`dragDropEnabled` 不关，Windows 上页面收不到拖进来的文件，列表里的拖动也不动；`browserAcceleratorKeys` 不关，`Ctrl+F`、`Ctrl+P`、`F5` 归 WebView2，页面接不到。

`src-tauri/capabilities/` 里的权限，在 `core:default` 之外再加四条：`core:window:allow-start-dragging`、`core:window:allow-close`、`core:window:allow-minimize`、`core:window:allow-toggle-maximize`。装上 `@tauri-apps/api`，`src/shell.ts` 换成这样：

```ts
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect, useState } from "react";

/** 在浏览器里打开时没有，窗口的圆角和按钮就由组件自己画 */
const win = isTauri() ? getCurrentWindow() : undefined;

/** 传给 WindowFrame 的。圆钮在 macOS 上由系统画，三个按钮在 Windows 上由组件画 */
export function useShell(mac: boolean) {
  const [state, setState] = useState({ maximized: false, fullScreen: false });
  useEffect(() => {
    if (!win) return;
    const look = async () =>
      setState({ maximized: await win.isMaximized(), fullScreen: await win.isFullscreen() });
    void look();
    const stop = win.onResized(look);
    return () => void stop.then((off) => off());
  }, []);
  if (!win) return {};
  return {
    native: true,
    ...state,
    ...(!mac && {
      onClose: () => void win.close(),
      onMinimize: () => void win.minimize(),
      onMaximizedChange: () => void win.toggleMaximize(),
    }),
  };
}
```

`App.tsx` 里不再用 `useFullScreen`，把 `native`、`fullScreen`、`onControlsMove` 三行换成 `{...useShell(mac)}`。

有内容要存的，页面里的 `src/before-close.ts` 和 [Electron 的](#关窗口前先问)一样，在 `useShell` 的 `useEffect` 里再登记一次。这个函数做完 Tauri 才关窗口，选了取消就一直没做完，窗口留着。权限再加一条 `core:window:allow-destroy`，不加的话登记以后窗口就关不掉了：

```ts
const asking = win.onCloseRequested(() => window.beforeClose?.());
```

和 Electron 不一样的几处：

- 侧边栏收成图标栏时，macOS 的圆钮不会跟着挪，Tauri 没有这个接口。
- Windows 11 上把鼠标停在最大化按钮上，不会出现贴靠布局。
- macOS 上系统自带的“退出”、`⌘Q` 和程序坞里的“退出”直接就退了，[不经过关窗口](https://github.com/tauri-apps/tauri/issues/9198)，没存好的来不及问。菜单里放一条自己的“退出”占住 `⌘Q`，先问完页面再退；从程序坞退出的拦不住。
- 屏幕顶部的菜单用 `@tauri-apps/api/menu` 建，内容照 [`SystemMenu`](#菜单和命令) 发的那一份，剪切、复制、隐藏这些用 `PredefinedMenuItem`。

## 两种外壳都要做的

设计稿里这些和系统有关，组件和页面做不了：

| 做什么                       | Electron                                                              | Tauri                                                    |
| ---------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------- |
| 记住窗口的位置和大小         | `windowStatePersistence`，上面写好了                                  | `tauri-plugin-window-state`                              |
| 小窗口不进任务栏             | `skipTaskbar`                                                         | `skipTaskbar`                                            |
| 便签、计时条一直在最上层     | `win.setAlwaysOnTop()`                                                | `win.setAlwaysOnTop()`                                   |
| 托盘图标                     | `Tray`                                                                | `TrayIcon`，Cargo 里打开 `tray-icon`                     |
| 在别的应用里也能用的快捷键   | `globalShortcut`                                                      | `tauri-plugin-global-shortcut`                           |
| 开机时启动                   | `app.setLoginItemSettings()`                                          | `tauri-plugin-autostart`                                 |
| 只开一份应用，认得自己的链接 | `app.requestSingleInstanceLock()`、`app.setAsDefaultProtocolClient()` | `tauri-plugin-single-instance`、`tauri-plugin-deep-link` |
| 系统通知                     | `Notification`                                                        | `tauri-plugin-notification`                              |
| 更新                         | `autoUpdater`                                                         | `tauri-plugin-updater`                                   |

打开和登录：

- 启动画面 480 × 300，1 秒内能打开主窗口的不显示，主窗口出来以后再关它。
- 登录成功先打开主窗口，再关登录窗口。反过来的话，中间有一会儿一个窗口也没有，Windows 上应用就退出了。
- 用浏览器登录的，网页最后跳到应用自己的链接。Electron 在 macOS 上从 `open-url` 拿到，要在 `whenReady` 以前登记；在 Windows 上是又开了一份应用，拿不到 `requestSingleInstanceLock()` 的那一份退出，先开的那一份从 `second-instance` 的参数里拿到。拿到以后把应用调到最前面。
- 首次引导只出现一次，看完、跳过都要记下来，在 `guide.tsx` 的 `onDone` 里做。

更新：

- 打开了自动更新的，发现新版本不弹窗口，直接在后台下载，好了给 `AppWindow` 传 `notice` 出一条横幅，退出时装上。
- 要弹“有新版本”窗口的，等人空闲下来再弹，也不抢焦点，不打断正在打的字。Electron 用 `powerMonitor.getSystemIdleTime()` 和 `win.showInactive()`。
- 装好重启以后，不管偏好设置里“打开应用时”选的是什么，都回到原来的窗口和位置。重启以前把开着哪几个窗口、停在哪一屏记下来，下次打开时先看有没有。

权限：

- 用到那个功能时才申请，不在第一次打开时一起要。macOS 上看有没有打开，屏幕录制用 `systemPreferences.getMediaAccessStatus("screen")`，辅助功能用 `isTrustedAccessibilityClient(false)`。人去系统设置里打开以后没有通知，窗口重新有焦点时再看一次，交给 `permissions.tsx`。
- Windows 不用申请这两项，权限引导不出现。

没有正常退出：

- 启动时写一个标记，正常退出时去掉。下次启动时标记还在，就是上次没有正常退出，打开 `recover.tsx` 的恢复窗口，列出自动保存下来的内容。
- Electron 在 `will-quit` 里去掉标记。Windows 关机、注销时没有这个事件，要在窗口的 `session-end` 里也去掉，不然每次关机以后都会问。
- 没有恢复的内容留 30 天。
