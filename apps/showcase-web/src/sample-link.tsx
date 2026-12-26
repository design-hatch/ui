import { Link } from "@tanstack/react-router";
import type { ComponentProps } from "react";
import { SCREENS } from "./layouts/catalog";
import type { ScreenName } from "./layouts/names";

/** 示例网站的地址对应哪一屏，做好一屏就在这里接上 */
const PAGES: Record<string, ScreenName> = { "/": "响应式_首页" };

/** 样板页面里的链接：做好的那一屏点得开，没做的点了不动 */
export function SampleLink({ href, onClick, ...rest }: ComponentProps<"a"> & { href: string }) {
  const name = PAGES[href];
  if (name && name in SCREENS)
    return <Link {...rest} onClick={onClick} to="/layout/$name" params={{ name }} />;
  return (
    <a
      {...rest}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
      }}
    />
  );
}
