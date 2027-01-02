# 管理后台：装进项目

组件库是包 `@ui/admin`，行为基础库是 `@ui/base-web`。包在空的 Vite 8 项目里试装过，全部组件都引入，能通过严格的类型检查（TypeScript 6.0 和 7.1）和正式构建。Next.js 还没试过。

## 安装

1. 项目里要有 React 19 和 Tailwind CSS 4。还没有 Tailwind CSS 的 Vite 项目，先 `npm install tailwindcss @tailwindcss/vite`，在 `vite.config.ts` 里 `import tailwindcss from "@tailwindcss/vite"`，`plugins` 里加上 `tailwindcss()`。
2. 装组件库。

   包还没发布，先用本地打出的。在本仓库运行：

   ```bash
   pnpm install
   ```

   ```bash
   pnpm --silent pack:local base-web admin
   ```

   把 `node_modules/.cache/ui-packages/` 里的 `ui-base-web-0.1.0.tgz` 和 `ui-admin-0.1.0.tgz` 复制到项目的 `vendor/`，在项目里安装：

   ```bash
   npm install ./vendor/ui-base-web-0.1.0.tgz ./vendor/ui-admin-0.1.0.tgz @base-ui/react lucide-react
   ```

3. 用到下面这些组件的，再装它们要的包，没用到的不用装：

   | 用到                       | 装                                                                                                                                   |
   | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
   | 日期框、日期面板、高级筛选 | `react-day-picker`                                                                                                                   |
   | 折线、面积、柱状、环形图   | `recharts`                                                                                                                           |
   | 富文本                     | `@tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extensions @tiptap/extension-table @tiptap/extension-image @tiptap/suggestion` |
   | 代码编辑                   | `@codemirror/commands @codemirror/lang-json @codemirror/language @codemirror/state @codemirror/view @lezer/highlight`                |

4. 主题里的字体要由项目加载，不加载就用系统字体：

   ```bash
   npm install @fontsource/noto-sans-sc @fontsource/manrope @fontsource/jetbrains-mono
   ```

   再把全局 CSS 写成这样。组件用到的类名由 `theme.css` 自己指明扫描位置，不用另外配置：

   ```css
   @import "tailwindcss";
   @import "@ui/admin/theme.css";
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

5. 应用最外层套上 `LinkProvider` 和 `TooltipProvider`。`LinkProvider` 把组件里站内的链接交给路由库，不套时是普通的 `<a>`，点了会整页刷新。用轻提示的放一个 `<Toaster />`，用通知的再放一个 `<Notifier />`。下面用的是 React Router：

   ```tsx
   import type { ComponentProps, ReactNode } from "react";
   import { Link } from "react-router";
   import { LinkProvider } from "@ui/admin/nav-link";
   import { Notifier } from "@ui/admin/notification";
   import { Toaster } from "@ui/admin/toast";
   import { TooltipProvider } from "@ui/admin/tooltip";

   const RouterLink = ({ href, ...rest }: ComponentProps<"a"> & { href: string }) => (
     <Link {...rest} to={href} />
   );

   export function Providers({ children }: { children: ReactNode }) {
     return (
       <LinkProvider component={RouterLink}>
         <TooltipProvider>{children}</TooltipProvider>
         <Toaster />
         <Notifier />
       </LinkProvider>
     );
   }
   ```

   轻提示里有站内链接时，这一层要放在路由库的 `Router` 里面。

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

7. 自己写的 `<form>` 加上 `noValidate`，错误才会显示在 `Field` 里，不会先弹出浏览器自己的提示。
8. 富文本、代码编辑和图表比较大，放进用 `lazy` 按需加载的页面，不拖慢首页。
9. 换成自己的品牌色，见[换肤](../theming.md)。

以后升级，见[升级装好的包](../updating.md)。

## 外框

下面是最小的外框，用的是 React Router：内容放在带圆角的面板里，表格自己滚动，整页不滚动；窗口窄于 768 时，侧边菜单换成从左边滑出来的抽屉。白色的面板是应用自己画的，要写上 `ground-ui-surface`，里面的头像、图标按钮才知道自己在白底上，见[放在哪种底上](../conventions.md#放在哪种底上)。

```tsx
import { FileText, House, Menu } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useLocation } from "react-router";
import { IconButton } from "@ui/admin/icon-button";
import { SideMenu, SideMenuDrawer, type SideMenuGroup } from "@ui/admin/side-menu";
import { TopBar } from "@ui/admin/top-bar";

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
  const menu = { groups, current: pathname };
  return (
    <div className="flex h-dvh">
      <div className="max-md:hidden">
        <SideMenu {...menu} collapsed={collapsed} onCollapsedChange={setCollapsed} />
      </div>
      <SideMenuDrawer {...menu} open={open} onOpenChange={setOpen} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          leading={
            <IconButton
              icon={Menu}
              label="打开菜单"
              onClick={() => setOpen(true)}
              className="md:hidden"
            />
          }
          title={title}
        />
        <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden border-t border-ui-border-default bg-ui-bg-surface ground-ui-surface md:rounded-tl-ui-lg md:border-l">
          {children}
        </main>
      </div>
    </div>
  );
}
```

组织切换、全局搜索、消息和账号菜单都接好的完整外框，见 `apps/showcase-admin/src/layouts/admin-frame.tsx`。

## 复制整页

71 屏页面不在包里。想直接用某一屏，就从 `apps/showcase-admin/src/layouts/` 复制那个文件，还有它引用的同目录文件和 `src/components/` 里的文件，组件的引用不用改。`screens/` 里是给展示应用接示例数据和路由的，不用复制，照着它把页面接到自己的接口。另外要留意：

- `admin-frame.tsx` 用到上一级的 `theme.ts`，一起复制。它带着让人自己选深浅色的功能，会换掉安装第 6 步自己写的那份，渲染之前改成调用它的 `startAppearance()`。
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
