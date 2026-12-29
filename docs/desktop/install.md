# 桌面端：装进项目

下面的步骤在空的 Vite 8 项目里走过一遍，全部组件都装上，页面也都复制过去，能通过类型检查和正式构建，TypeScript 5.9 到 7.1 都试过。做完以后窗口在浏览器里就能看，装进 Electron 或 Tauri 见[接到外壳](shell.md)。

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

   要让人自己选深浅色的，不改这里，见[接到外壳](shell.md#接到-electron)。再在 `src/main.tsx` 里，渲染之前调用一次，最外层套上 `TooltipProvider`：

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
import { MenuItem } from "@/components/ui/dropdown-menu";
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
                <MenuItem shortcut="mod+n" onSelect={create}>
                  新建(N)
                </MenuItem>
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

declare global {
  /** 外壳给页面的，和 electron/preload.cjs 里的一样。在浏览器里打开时没有 */
  interface Shell {
    moveControls: (at: { x: number; y: number }) => void;
    onFullScreen: (run: (fullScreen: boolean) => void) => () => void;
  }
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

只要窄窗口里把侧边栏收成图标栏的，用 `useWindowWidth()` 判断，给 `Sidebar` 传 `collapsed`；收起以后 macOS 的搜索框不在了，还要传 `onSearch`，点了先展开再搜。能拖宽、能收起、菜单和快捷键共用一张命令表，这些都要的，直接用下面的 `app-window.tsx`。

## 复制整页

53 屏页面不在安装清单里。想直接用某一屏，就从 `apps/showcase-desktop/src/layouts/` 复制那个文件和它引用的同目录文件，放进 `src/layouts/`，漏了哪个类型检查会说，再把用到的组件装上。登录、更新、关于这些小窗口只有几个文件，主窗口的几屏要带上十几到二十几个。

`screens/` 里是给展示应用接示例数据和换屏的，不用复制，照着它把页面接到自己的接口；`catalog.ts` 和 `names.ts` 是展示应用的目录，也不用。另外要留意：

- 窗口的外框从两个里选：主窗口用 `app-window.tsx`，大小固定的小窗口用 `small-window.tsx`。每个窗口里放一份 `<Toaster />` 和 `<ConfirmHost />`，主窗口再放 `<AppPalette />`。放在哪里照 `screens/in-window.tsx`。
- 每一屏开多大的窗口，见 `apps/showcase-desktop/src/stage/screen-setup.ts`。
- 关窗口、缩放、全屏、新建窗口这些归外壳做，接法见[菜单和命令](shell.md#菜单和命令)。
- 编辑器的几屏另外要装正文编辑器：

  ```bash
  npm install @tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extensions @tiptap/extension-list @tiptap/extension-table @tiptap/extension-image
  ```

- 同目录的引用有的带 `.ts` 后缀，`tsconfig` 里要有 `allowImportingTsExtensions`，Vite 新建的项目默认就开着。
