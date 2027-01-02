"use client";

import {
  type ComponentProps,
  createContext,
  type ElementType,
  type ReactNode,
  use,
  useImperativeHandle,
  useRef,
} from "react";
import { MenuLinkContext } from "../parts/menu-link.ts";
import { useLocked } from "../parts/use-locked.ts";

type AnchorProps = ComponentProps<"a"> & { href: string };

const LinkContext = createContext<ElementType<AnchorProps>>("a");

export type LinkProviderProps = {
  /** 接住 href 和 <a> 的其他属性 */
  component: ElementType<AnchorProps>;
  children: ReactNode;
};

/**
 * 站内的链接换成路由库的，跳转时不整页刷新。在项目最外层包一次，所有组件里的链接都会用它。
 * Next.js 里写在一个 "use client" 的文件中：<LinkProvider component={Link}>，Link 从 next/link 引入
 */
export function LinkProvider({ component, children }: LinkProviderProps) {
  return <LinkContext value={component}>{children}</LinkContext>;
}

export type NavLinkProps = AnchorProps & {
  /** 在新窗口打开，读屏会说明。图标由用到它的组件画 */
  external?: boolean;
};

/**
 * 组件里的链接都用它，样子由组件给。只有站内的页面走路由，
 * 外站、邮箱、页内的锚点和带 download 的文件仍然是普通的 <a>。
 * 放在 <fieldset disabled> 里时去掉网址：键盘停不上去，也点不动。样子由组件写 lib.ts 的 lockedText
 */
export function NavLink({ href, external = false, children, ref, ...rest }: NavLinkProps) {
  const own = useRef<HTMLAnchorElement>(null);
  const locked = useLocked(own);
  const Component = use(LinkContext);
  const InMenu = use(MenuLinkContext);
  // 路由库会把安装包当成页面去打开。download 可以是空的，写了就算
  const file = (rest.download ?? false) !== false;
  const Anchor = !external && !file && !locked && /^\/(?!\/)/.test(href) ? Component : "a";
  useImperativeHandle(ref, () => own.current as HTMLAnchorElement, [Anchor]);
  const anchor = locked ? (
    <a {...rest} ref={own} role="link" aria-disabled tabIndex={undefined} onClick={undefined}>
      {children}
    </a>
  ) : (
    <Anchor
      {...rest}
      ref={own}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      href={href}
    >
      {children}
      {external && <span className="sr-only">（在新窗口打开）</span>}
    </Anchor>
  );
  return InMenu ? <InMenu render={anchor} /> : anchor;
}
