"use client";

import { type ComponentProps, createContext, type ElementType, type ReactNode, use } from "react";

type AnchorProps = ComponentProps<"a"> & { href: string };

const LinkContext = createContext<ElementType<AnchorProps>>("a");

/**
 * 站内的链接换成路由库的，跳转时不整页刷新。在项目最外层包一次，所有组件里的链接都会用它。
 * Next.js 里写在一个 "use client" 的文件中：<LinkProvider component={Link}>，Link 从 next/link 引入
 */
export function LinkProvider({
  component,
  children,
}: {
  /** 接住 href 和 <a> 的其他属性 */
  component: ElementType<AnchorProps>;
  children: ReactNode;
}) {
  return <LinkContext value={component}>{children}</LinkContext>;
}

export type NavLinkProps = AnchorProps & {
  /** 在新窗口打开，读屏会说明。图标由用到它的组件画 */
  external?: boolean;
};

/** 组件里的链接都用它，样子由组件给。只有站内的地址走路由，外站、邮箱和页内的锚点仍然是普通的 <a> */
export function NavLink({ href, external = false, children, ...rest }: NavLinkProps) {
  const Component = use(LinkContext);
  const Anchor = !external && /^\/(?!\/)/.test(href) ? Component : "a";
  return (
    <Anchor
      {...rest}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      href={href}
    >
      {children}
      {external && <span className="sr-only">（在新窗口打开）</span>}
    </Anchor>
  );
}
