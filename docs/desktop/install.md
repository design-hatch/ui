# 桌面端：装进项目

下面的步骤在空的 Vite 8 项目里走过一遍，全部组件都装上，能通过类型检查和正式构建，TypeScript 5.9 到 7.1 都试过；示例窗口在 macOS 的 Electron 45 里跑过。真的 Windows 和 Tauri 还没跑过。

## 安装

1. 项目里要有 React 19 和 Tailwind CSS 4，TypeScript 的选项和路径别名 `@/` 照[管理后台](../admin/install.md#安装)的第 1 步。
2. 在根目录建 `components.json`，已经有的只加 `registries`。`css` 换成项目自己的全局 CSS：

   ```json
   {
     "style": "new-york",
     "rsc": false,
     "tsx": true,
     "tailwind": { "config": "", "css": "src/index.css", "baseColor": "neutral" },
     "aliases": { "components": "@/components", "utils": "@/lib/utils" },
     "registries": {
       "@ui-desktop": {
         "url": "https://raw.githubusercontent.com/design-hatch/ui/main/r/desktop/{name}.json"
       }
     }
   }
   ```

3. 安装，依赖的部件和包会自动带上。组件装到 `src/components/ui/`，主题装到 `src/ui-theme.css`。下面这些是后面的示例用到的：

   ```bash
   npx shadcn@4.24.1 add @ui-desktop/theme @ui-desktop/window-frame @ui-desktop/title-bar @ui-desktop/menu-bar @ui-desktop/dropdown-menu @ui-desktop/sidebar @ui-desktop/toolbar @ui-desktop/search-field @ui-desktop/scroll-bar @ui-desktop/button @ui-desktop/dialog @ui-desktop/toast @ui-desktop/tooltip
   ```

4. 主题里的字体要由项目加载，不加载就用系统字体：

   ```bash
   npm install @fontsource/noto-sans-sc @fontsource/manrope @fontsource/jetbrains-mono
   ```

   再把全局 CSS 写成这样：

   ```css
   @import "tailwindcss";
   @import "./ui-theme.css";
   @import "@fontsource/noto-sans-sc/400.css";
   @import "@fontsource/noto-sans-sc/500.css";
   @import "@fontsource/noto-sans-sc/600.css";
   @import "@fontsource/noto-sans-sc/700.css";
   @import "@fontsource/manrope/400.css";
   @import "@fontsource/manrope/600.css";
   @import "@fontsource/jetbrains-mono/400.css";

   @layer base {
     html {
       font-family: var(--font-ui-sans);
       color: var(--color-ui-text-primary);
       background-color: var(--color-ui-bg-page);
     }
     /* 页面和窗口一样大，整页不滚动，里面的各块自己滚 */
     html,
     body,
     #root {
       height: 100%;
       overflow: clip;
     }
     /* 界面上的字拖不出选区，和别的桌面应用一样。正文、消息这类要能选的写 select-text */
     body {
       user-select: none;
     }
     input,
     textarea,
     [contenteditable="true"] {
       user-select: text;
     }
   }
   ```

5. 建 `src/theme.ts`。深色看 `<html>` 上有没有 `dark` 类，这里让它跟随系统：

   ```ts
   const system = matchMedia("(prefers-color-scheme: dark)");

   export function followSystem() {
     const apply = () => {
       document.documentElement.classList.toggle("dark", system.matches);
       document.documentElement.style.colorScheme = system.matches ? "dark" : "light";
     };
     apply();
     system.addEventListener("change", apply);
   }
   ```

   要让人自己选深浅色的，不改这里，见[接到 Electron](#接到-electron)。再在 `src/main.tsx` 里，渲染之前调用一次，最外层套上 `TooltipProvider`：

   ```tsx
   import { StrictMode } from "react";
   import { createRoot } from "react-dom/client";
   import { TooltipProvider } from "@/components/ui/tooltip";
   import { App } from "./App";
   import { followSystem } from "./theme";
   import "./index.css";

   followSystem();

   createRoot(document.getElementById("root") as HTMLElement).render(
     <StrictMode>
       <TooltipProvider>
         <App />
       </TooltipProvider>
     </StrictMode>,
   );
   ```

6. 换成自己的品牌色，见[换肤](../theming.md)。

以后更新、再装别的组件，见[更新装好的组件](../updating.md)。

## 一个窗口

`src/App.tsx` 是最小的主窗口。组件自己看现在是哪个系统：macOS 的圆钮、前进后退和搜索在侧边栏顶上，Windows 有标题栏和菜单栏。`<Toaster />` 和 `<ConfirmHost />` 放在 `WindowFrame` 里面，提示和确认框才出现在这个窗口里。

```tsx
import { Folder, Inbox, Plus, Settings } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmHost } from "@/components/ui/dialog";
import { MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { MenuBar } from "@/components/ui/menu-bar";
import { usePlatform } from "@/components/ui/platform";
import { ScrollArea } from "@/components/ui/scroll-bar";
import { SearchField } from "@/components/ui/search-field";
import { Sidebar, SidebarAction, type SidebarGroup } from "@/components/ui/sidebar";
import { BackForward, TitleBar } from "@/components/ui/title-bar";
import { toast, Toaster } from "@/components/ui/toast";
import { Toolbar } from "@/components/ui/toolbar";
import { useShortcut } from "@/components/ui/use-shortcut";
import { WindowFrame } from "@/components/ui/window-frame";
import { useFullScreen } from "./shell";

const groups: SidebarGroup[] = [
  {
    key: "main",
    items: [
      { key: "inbox", label: "收件箱", icon: Inbox, count: 12 },
      { key: "files", label: "文件", icon: Folder },
    ],
  },
];

export function App() {
  const mac = usePlatform() === "mac";
  const fullScreen = useFullScreen();
  const [current, setCurrent] = useState("inbox");
  const [query, setQuery] = useState("");
  const create = () => toast.success("已新建");
  // 菜单、按钮上的 shortcut 只是写出来，按键要另外接。搜索框、前进后退自己接好了
  useShortcut("mod+n", create);

  const nav = <BackForward />;
  const search = (
    <SearchField
      on={mac ? "panel" : "page"}
      shortcut="mod+f"
      placeholder="搜索"
      value={query}
      onValueChange={setQuery}
    />
  );
  return (
    <WindowFrame
      native={!!window.shell}
      fullScreen={fullScreen}
      onControlsMove={window.shell?.moveControls}
      // macOS 的圆钮、前进后退和搜索都在侧边栏顶上，没有单独的标题栏
      titleBar={!mac && <TitleBar nav={nav} search={search} />}
      menuBar={
        <MenuBar
          menus={[
            {
              label: "文件(F)",
              content: (
                <>
                  <MenuItem shortcut="mod+n" onSelect={create}>
                    新建(N)
                  </MenuItem>
                  <MenuDivider />
                  <MenuItem onSelect={() => window.close()}>退出(X)</MenuItem>
                </>
              ),
            },
          ]}
        />
      }
    >
      <Sidebar
        groups={groups}
        current={current}
        onSelect={setCurrent}
        nav={mac && nav}
        search={mac && search}
        actions={<SidebarAction icon={Settings} label="偏好设置" />}
      />
      <main className="flex min-w-0 flex-1 flex-col gap-3">
        <Toolbar
          title={current === "inbox" ? "收件箱" : "文件"}
          action={
            <Button size="lg" icon={Plus} onClick={create}>
              新建
            </Button>
          }
        />
        <section className="flex min-h-0 flex-1 flex-col overflow-clip rounded-ui-xl bg-ui-bg-surface shadow-ui-sm forced-colors:outline">
          <ScrollArea className="min-h-0 flex-1" label="内容">
            <p className="p-6">内容放在这里，只有这张卡片滚动。</p>
          </ScrollArea>
        </section>
      </main>
      <Toaster />
      <ConfirmHost />
    </WindowFrame>
  );
}
```

`src/shell.ts` 是外壳交给页面的几样，在浏览器里打开时没有，窗口的圆角和按钮就由组件自己画：

```ts
import { useEffect, useState } from "react";

/** 外壳给页面的，和 electron/preload.cjs 里的一样。在浏览器里打开时没有 */
type Shell = {
  moveControls: (at: { x: number; y: number }) => void;
  onFullScreen: (run: (fullScreen: boolean) => void) => () => void;
};
declare global {
  interface Window {
    shell?: Shell;
  }
}

export function useFullScreen() {
  const [fullScreen, setFullScreen] = useState(false);
  useEffect(() => window.shell?.onFullScreen(setFullScreen), []);
  return fullScreen;
}
```

在普通浏览器里打开时，`Ctrl+N`、`⌘N` 归浏览器，要到外壳里试。

想看另一个平台的样子，在 `src/main.tsx` 里给 `<App />` 包一层，看完去掉：

```tsx
<PlatformProvider platform="windows">
  <App />
</PlatformProvider>
```

`PlatformProvider` 从 `@/components/ui/platform` 引入。在 Mac 上看 Windows 的样子时，按住 `Ctrl` 点仍然是右键，要选几项就用 `Shift` 或者点复选框。

侧边栏能拖宽、窗口窄了收成图标栏、菜单和快捷键共用一张命令表，这些都接好的完整外框，见 `apps/showcase-desktop/src/layouts/app-window.tsx` 和 `commands.tsx`。要拿来用，连同它们引用的同目录文件一起复制，那些文件不引用别的目录。只要窄窗口收成图标栏的，用 `useWindowWidth()` 判断，给 `Sidebar` 传 `collapsed`；收起以后 macOS 的搜索框不在了，还要传 `onSearch`，点了先展开再搜。

## 接到 Electron

圆角、影子、macOS 的圆钮和 Windows 右上角的三个按钮都由系统画，页面只留出位置。先装 Electron：

```bash
npm install -D electron
```

`package.json` 里写上 `"main": "electron/main.ts"`，再确认有 `"type": "module"`，Vite 的模板自带。Electron 45 能直接运行 `.ts`，不用先编译。`tsconfig.node.json` 的 `include` 加上 `"electron"`，构建时才会检查主进程的类型。

主进程 `electron/main.ts`：

```ts
import { join } from "node:path";
import { app, BrowserWindow, ipcMain, Menu, nativeTheme, shell } from "electron";

const mac = process.platform === "darwin";

/** 和主题里的 bg-page、text-primary、text-disabled 一样，换肤时一起改 */
const COLORS = {
  light: { page: "#edf2f6", focused: "#1b2833", blurred: "#8595a1" },
  dark: { page: "#111a22", focused: "#f6f9fb", blurred: "#71818d" },
};

function createWindow() {
  const win = new BrowserWindow({
    width: 1104,
    height: 688,
    minWidth: 720,
    minHeight: 480,
    show: false,
    titleBarStyle: "hidden",
    trafficLightPosition: { x: 32, y: 25 },
    titleBarOverlay: !mac,
    // 窗口在后面时，点一下按钮就算数，不用先点一下切过来
    acceptFirstMouse: true,
    webPreferences: { preload: join(import.meta.dirname, "preload.cjs") },
  });

  // 窗口的底色，和 Windows 右上角由系统画的三个按钮，跟着主题和焦点换。标题栏里只有标题时高度写 40
  const paint = () => {
    const { page, focused, blurred } = COLORS[nativeTheme.shouldUseDarkColors ? "dark" : "light"];
    win.setBackgroundColor(page);
    if (mac) return;
    const symbolColor = win.isFocused() ? focused : blurred;
    win.setTitleBarOverlay({ color: page, symbolColor, height: 48 });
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
  if (process.env.DEV_URL) void win.loadURL(process.env.DEV_URL);
  else void win.loadFile(join(import.meta.dirname, "../dist/index.html"));
}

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
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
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

Windows 的 PowerShell 里写成 `$env:DEV_URL="http://localhost:5173"; npx electron .`。不带 `DEV_URL` 时读构建好的文件，`vite.config.ts` 里要写 `base: "./"`，先 `npm run build`，再 `npx electron .`。打成安装包还没试过。

另外要留意：

- macOS 的菜单在屏幕顶部，由系统画，用 `Menu.setApplicationMenu` 设置。不要设成空，不然复制、粘贴、全选的快捷键都没有了。要有哪些，照 `commands.tsx` 的 `APP_MENUS`。
- 页面和菜单里都有的快捷键，页面先拿到，处理过的菜单就不再触发。录快捷键时（`HotkeyField` 的 `onRecordingChange`）调一次 `webContents.setIgnoreMenuShortcuts(true)`，录完再改回来，不然按到菜单里有的就直接执行了。
- 要让人自己选深浅色的，在主进程里改 `nativeTheme.themeSource`，值是 `"system"`、`"light"`、`"dark"`。窗口底色、Windows 右上角的按钮和页面会一起换，`followSystem()` 不用改。
- 小窗口（登录、关于、偏好设置）给 `WindowFrame` 传 `resizable={false}`，`BrowserWindow` 也写 `resizable: false`。标题栏里只有标题时高 40，macOS 圆钮的位置由 `onControlsMove` 告诉外壳，不用自己算。
- 拖进来的文件要它在磁盘上的位置时，在 preload 里用 `webUtils.getPathForFile(file)`。
- 系统通知用 Electron 的 `Notification`。macOS 上没签名的应用不显示通知。

## 接到 Tauri

这一节照 Tauri 2 的文档写的，还没跑过。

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

`App.tsx` 里不再用 `useFullScreen`，把 `native`、`fullScreen`、`onControlsMove` 三行换成 `{...useShell(mac)}`。已经知道的两处不同：侧边栏收成图标栏时，macOS 的圆钮不会跟着挪，Tauri 没有这个接口；Windows 11 上把鼠标停在最大化按钮上，不会出现贴靠布局。
