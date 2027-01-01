"use client";

import { type ComponentProps, createContext, type ElementType, type ReactNode, use } from "react";

type AnchorProps = ComponentProps<"a"> & { href: string };

const LinkContext = createContext<ElementType<AnchorProps>>("a");

export type LinkProviderProps = {
  /** 接住 href 和 <a> 的其他属性。路由库的链接参数叫 to 时，自己包一层换个名字 */
  component: ElementType<AnchorProps>;
  children: ReactNode;
};

/**
 * 应用里的链接换成路由库的，跳转时不整页刷新。在项目最外层包一次，所有组件里的链接都会用它：
 * <LinkProvider component={Link}>
 */
export function LinkProvider({ component, children }: LinkProviderProps) {
  return <LinkContext value={component}>{children}</LinkContext>;
}

export type NavLinkProps = AnchorProps & {
  /** 外部网站：不在应用的窗口里打开，由外壳交给浏览器。读屏会说明，图标由用到它的组件画 */
  external?: boolean;
};

/**
 * 组件里的链接都用它，样子由组件给。只有应用里的页面走路由，
 * 外部网站、邮箱、页内的锚点和带 download 的文件仍然是普通的 <a>
 */
export function NavLink({ href, external = false, children, ...rest }: NavLinkProps) {
  const Component = use(LinkContext);
  // 路由库会把文件当成页面去打开。download 可以是空的，写了就算
  const file = (rest.download ?? false) !== false;
  const Anchor = !external && !file && /^\/(?!\/)/.test(href) ? Component : "a";
  return (
    <Anchor
      // 链接默认能拖出去，在桌面应用里没有用处，还会和框选、拖动条目抢
      draggable={false}
      {...rest}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      href={href}
    >
      {children}
      {external && <span className="sr-only">（在浏览器里打开）</span>}
    </Anchor>
  );
}
