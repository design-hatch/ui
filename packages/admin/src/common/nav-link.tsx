"use client";

import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement } from "react";

/** 把地址换成路由库的链接，例如 (href) => <Link to={href} />。不传时是普通的 <a> */
export type RenderLink = (href: string) => ReactElement;

/** 导航里的链接：样子和文字由组件给，跳转交给项目的路由 */
export function NavLink({
  href,
  renderLink,
  ...props
}: ComponentProps<"a"> & { href: string; renderLink?: RenderLink }) {
  return useRender({
    defaultTagName: "a",
    render: renderLink?.(href),
    props: renderLink ? props : { ...props, href },
  });
}
