# 网站：装进项目

组件库是包 `@ui/web`，行为基础库是 `@ui/base-web`。包在空的 Next.js 16.5 项目里试装过（App Router、Turbopack），全部组件都从服务端的页面引入，能通过类型检查和正式构建。

包里不带品牌标志，顶部导航、抽屉和页脚里的由项目自己放，写法见 `apps/showcase-web/src/layouts/site-bar.tsx` 和[标志和商标](../logos.md#品牌商标)。页脚、价格卡这些成品也不在包里，要用时从展示应用的 `src/components/` 复制，见[组件清单](components.md#不在组件库里的成品)。

## 安装

1. 项目里要有 React 19 和 Tailwind CSS 4。用 `create-next-app` 新建的，选 TypeScript、Tailwind CSS 和 `src/` 目录就都有了。
2. 装组件库。

   包还没发布，先用本地打出的。在本仓库运行：

   ```bash
   pnpm install
   ```

   ```bash
   pnpm --silent pack:local base-web web
   ```

   把 `node_modules/.cache/ui-packages/` 里的 `ui-base-web-0.1.0.tgz` 和 `ui-web-0.1.0.tgz` 复制到项目的 `vendor/`，在项目里安装：

   ```bash
   npm install ./vendor/ui-base-web-0.1.0.tgz ./vendor/ui-web-0.1.0.tgz @base-ui/react lucide-react
   ```

3. 主题里的字体要由项目加载，不加载就用系统字体。中文按用到的字分块下载，不会一次下完：

   ```bash
   npm install @fontsource/noto-sans-sc @fontsource/manrope @fontsource/jetbrains-mono
   ```

   把 `src/app/globals.css` 换成下面这样，组件用到的类名由 `theme.css` 自己指明扫描位置。新项目自带的 `:root`、`@theme` 和 `body` 那几段要删掉，不然会盖住主题的底色和字体：

   ```css
   @import "tailwindcss";
   @import "@ui/web/theme.css";
   @import "@fontsource/noto-sans-sc/400.css";
   @import "@fontsource/noto-sans-sc/500.css";
   @import "@fontsource/noto-sans-sc/600.css";
   @import "@fontsource/noto-sans-sc/700.css";
   @import "@fontsource/manrope/400.css";
   @import "@fontsource/manrope/500.css";
   @import "@fontsource/manrope/600.css";
   @import "@fontsource/manrope/700.css";
   @import "@fontsource/jetbrains-mono/400.css";
   ```

   再把展示应用 `src/global.css` 里的 `@layer base` 整段复制到后面。底色、标题不被顶部导航挡住、手机底部的操作栏不挡住正在写的字，都靠它。

4. 建 `src/app/providers.tsx`，站内的链接才不会整页刷新。它的第一行必须是 `"use client"`，不能直接写在 `layout.tsx` 里：

   ```tsx
   "use client";

   import Link from "next/link";
   import type { ReactNode } from "react";
   import { LinkProvider } from "@ui/web/nav-link";
   import { Toaster } from "@ui/web/toast";
   import { TooltipProvider } from "@ui/web/tooltip";

   export function Providers({ children }: { children: ReactNode }) {
     return (
       <LinkProvider component={Link}>
         <TooltipProvider>
           {children}
           <Toaster />
         </TooltipProvider>
       </LinkProvider>
     );
   }
   ```

5. `src/app/layout.tsx` 写成下面这样。深色看 `<html>` 上有没有 `dark` 类，这段脚本让它跟随系统，在画出页面之前就运行，不会先闪一下浅色；`viewport` 让页面让开刘海和底部横条，Android 弹出键盘时底部的按钮也不会被挡住：

   ```tsx
   import type { Metadata, Viewport } from "next";
   import type { ReactNode } from "react";
   import "./globals.css";
   import { Providers } from "./providers";

   export const metadata: Metadata = { title: "网站名" };
   export const viewport: Viewport = {
     viewportFit: "cover",
     interactiveWidget: "resizes-content",
   };

   const THEME = `(() => {
     const system = matchMedia("(prefers-color-scheme: dark)");
     const apply = () => {
       document.documentElement.classList.toggle("dark", system.matches);
       document.documentElement.style.colorScheme = system.matches ? "dark" : "light";
     };
     apply();
     system.addEventListener("change", apply);
   })()`;

   export default function RootLayout({ children }: { children: ReactNode }) {
     return (
       <html lang="zh-CN" suppressHydrationWarning>
         <head>
           <script dangerouslySetInnerHTML={{ __html: THEME }} />
         </head>
         <body>
           <Providers>{children}</Providers>
         </body>
       </html>
     );
   }
   ```

6. 换成自己的品牌色，见[换肤](../theming.md)。

以后升级，见[升级装好的包](../updating.md)。

## 复制整页

49 屏页面不在包里。想直接用某一屏，就从 `apps/showcase-web/src/layouts/` 复制那个文件和它引用的同目录文件，用到的成品从旁边的 `src/components/` 一起复制，组件的引用不用改。`screens/` 里是给展示应用接示例数据和路由的，不用复制，照着它把页面接到自己的接口。另外要留意：

- `site-page.tsx`、`simple-page.tsx` 和 `home.tsx` 引用了 `src/samples/` 里的品牌、菜单、页脚和首页内容，换成自己的。`components/brand-logo.tsx` 是占位商标，换成自己的标志，顶部导航、页脚和登录页都用它。先带着示例看效果的，把 `src/assets/` 也复制过来，`samples/` 里 `<img>` 的 `src={图}` 改成 `src={图.src}`：Next.js 引入图片得到的是对象。
- 几个 `*-check.ts` 引用同目录文件时带着 `.ts`，在 `tsconfig.json` 的 `compilerOptions` 里加 `"allowImportingTsExtensions": true`。
- 图片用 `next/image`：页面收的是写好的图片，传 `<Image src={…} alt="" />` 就行，一打开就看得到的加 `loading="eager"`。只有文章卡片自己写了 `<img>`，在 `blocks/article-card.tsx` 里换。
- 提交用写了 `"use server"` 的函数，可以直接从服务端的页面传进去。没做成时返回原因，登录这类成功以后要换页的，在里面调用 `redirect()`：

  ```tsx
  // src/app/login/actions.ts
  "use server";

  import { redirect } from "next/navigation";
  import type { SignInData } from "@/layouts/account-check";

  export async function signIn({ email, password }: SignInData) {
    const ok = await checkPassword(email, password); // 换成自己的接口
    if (!ok) return { password: "密码不对，请再试一次" };
    redirect("/");
  }
  ```

  ```tsx
  // src/app/login/page.tsx
  import { SignIn } from "@/layouts/sign-in";
  import { signIn } from "./actions";

  export default function Page() {
    return <SignIn onSignIn={signIn} forgotHref="/forgot-password" signUpHref="/sign-up" />;
  }
  ```

- `status-page.tsx` 的 `NotFound` 放进 `not-found.tsx`；`ServerError` 放进 `error.tsx`，把 Next.js 给的 `retry` 直接传给 `onRetry`，`error.digest` 传给 `code`。
- 打开了 `cacheComponents` 的项目，离开的页面只是藏起来，状态还在。表单提交成功以后会自己清空，视频会自己停下；自己写的、回来时应该重新开始的状态，照 `use-submit.ts` 的 `useReturn` 处理。
