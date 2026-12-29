# 管理后台：装进项目

下面的步骤在空的 Vite 8 项目里走过一遍，全部组件都装上，能通过类型检查和正式构建；npm 和 pnpm、TypeScript 5.9 到 7.1 都试过。Next.js 还没试过。

## 安装

1. 项目里要有 React 19 和 Tailwind CSS 4，TypeScript 打开 `strict`，`lib` 写 ES2023 或更新；TypeScript 5 的 `lib` 还要有 `DOM.Iterable`。不支持 `exactOptionalPropertyTypes`。路径别名 `@/` 指向 `src/`，三处都要写，以 Vite 为例：

   | 写在哪里                             | 写什么                                                                                                                             |
   | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
   | `tsconfig.json`、`tsconfig.app.json` | `compilerOptions` 里加 `"paths": { "@/*": ["./src/*"] }`                                                                           |
   | `vite.config.ts`                     | `resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } }`，开头加 `import { fileURLToPath } from "node:url"` |

   还没有 Tailwind CSS 的 Vite 项目，先 `npm install tailwindcss @tailwindcss/vite`，在 `vite.config.ts` 里 `import tailwindcss from "@tailwindcss/vite"`，`plugins` 里加上 `tailwindcss()`。

   安装命令只看根目录的 `tsconfig.json`。那里漏写时不会报错，但组件会装进一个名字就叫 `@` 的文件夹。

2. 在根目录建 `components.json`，已经有的只加 `registries`。`css` 换成项目自己的全局 CSS：

   ```json
   {
     "style": "new-york",
     "rsc": false,
     "tsx": true,
     "tailwind": { "config": "", "css": "src/index.css", "baseColor": "neutral" },
     "aliases": { "components": "@/components", "utils": "@/lib/utils" },
     "registries": {
       "@ui-admin": {
         "url": "https://raw.githubusercontent.com/design-hatch/ui/main/r/admin/{name}.json"
       }
     }
   }
   ```

3. 安装，依赖的部件和包会自动带上。组件装到 `src/components/ui/`，主题装到 `src/ui-theme.css`：

   ```bash
   npx shadcn@4.24.1 add @ui-admin/theme @ui-admin/button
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
   @import "@fontsource/manrope/400.css";
   @import "@fontsource/manrope/600.css";
   @import "@fontsource/jetbrains-mono/400.css";

   @layer base {
     html {
       font-family: var(--font-ui-sans);
       color: var(--color-ui-text-primary);
       background-color: var(--color-ui-bg-page);
     }
     /* Tailwind 4 默认不给按钮小手 */
     button:not(:disabled),
     [role="button"]:not([aria-disabled="true"]) {
       cursor: pointer;
     }
   }
   ```

5. 应用最外层套上 `TooltipProvider`。用轻提示的，在它后面放一个 `<Toaster />`；用通知的，再放一个 `<Notifier />`。
6. 深色看 `<html>` 上有没有 `dark` 类，要不要跟随系统由项目决定。跟随系统的写法如下，在渲染之前调用一次；要让人自己选的，照展示应用的 `src/theme.ts`：

   ```ts
   const system = matchMedia("(prefers-color-scheme: dark)");

   export function followSystem() {
     const apply = () => {
       document.documentElement.classList.toggle("dark", system.matches);
       // 滚动条这类浏览器自己画的，也跟着变
       document.documentElement.style.colorScheme = system.matches ? "dark" : "light";
     };
     apply();
     system.addEventListener("change", apply);
   }
   ```

7. 自己写的 `<form>` 加上 `noValidate`，错误才会显示在 `FormItem` 里，不会先弹出浏览器自己的提示。
8. 富文本、代码编辑和图表比较大，放进用 `lazy` 按需加载的页面，不拖慢首页。
9. 换成自己的品牌色，见[换肤](../theming.md)。

以后更新、再装别的组件，见[更新装好的组件](../updating.md)。

## 外框和路由

侧边菜单、顶部栏和面包屑里的链接默认是普通的 `<a>`，点了会整页刷新。用路由库的，把它的链接传给 `renderLink`。下面是最小的外框，用的是 React Router：内容放在带圆角的面板里，表格自己滚动，整页不滚动；窗口窄于 768 时，侧边菜单换成从左边滑出来的抽屉。

```tsx
import { FileText, House, Menu } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Link, useLocation } from "react-router";
import { IconButton } from "@/components/ui/icon-button";
import { SideMenu, SideMenuDrawer, type SideMenuGroup } from "@/components/ui/side-menu";
import { TopBar } from "@/components/ui/top-bar";

const groups: SideMenuGroup[] = [
  {
    items: [
      { key: "/", label: "工作台", icon: House, href: "/" },
      { key: "/contents", label: "内容", icon: FileText, href: "/contents" },
    ],
  },
];

export function Shell({ title, children }: { title: string; children: ReactNode }) {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = {
    groups,
    current: pathname,
    renderLink: (href: string) => <Link to={href} />,
  };
  return (
    <div className="flex h-dvh">
      <div className="max-md:hidden">
        <SideMenu {...menu} collapsed={collapsed} onCollapsedChange={setCollapsed} />
      </div>
      <SideMenuDrawer {...menu} open={open} onOpenChange={setOpen} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar>
          <IconButton
            icon={Menu}
            label="打开菜单"
            onClick={() => setOpen(true)}
            className="md:hidden"
          />
          <span className="truncate font-semibold">{title}</span>
        </TopBar>
        <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden border-t border-ui-border-default bg-ui-bg-surface md:rounded-tl-ui-lg md:border-l">
          {children}
        </main>
      </div>
    </div>
  );
}
```

组织切换、全局搜索、消息和账号菜单都接好的完整外框，见 `apps/showcase-admin/src/layouts/admin-frame.tsx`。

## 复制整页

71 屏页面不在安装清单里。想直接用某一屏，就从 `apps/showcase-admin/src/layouts/` 复制那个文件和它引用的同目录文件，再把用到的组件装上。`screens/` 里是给展示应用接示例数据和路由的，不用复制，照着它把页面接到自己的接口。另外要留意：

- `schedule-time.ts` 直接引了组件源码，把开头的 `../../../../registry/admin/ui/common/date.ts` 换成 `@/components/ui/date`。
- `admin-frame.tsx` 用到上一级的 `theme.ts`，一起复制。
- 同目录的引用有的带 `.ts` 后缀，`tsconfig` 里要有 `allowImportingTsExtensions`，Vite 新建的项目默认就开着。

## 在手机上用

组件和页面都适配了窄屏，项目自己还要做两件事：

- `index.html` 里的 `viewport` 写成下面这样，页面才能让开刘海和底部横条，Android 弹出键盘时底部的按钮也不会被挡住：

  ```html
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"
  />
  ```

- iPhone 点进字号小于 16 的输入框会把整页放大，退出来也不缩回去。把展示应用 `src/global.css` 最后那段 `@supports (-webkit-touch-callout: none)` 复制到全局 CSS，写在 `@layer` 外面。
