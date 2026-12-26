import { defaultParseSearch, Link } from "@tanstack/react-router";
import type { ComponentProps } from "react";
import { SCREENS } from "./layouts/catalog";
import type { ScreenName } from "./layouts/names";

/** 示例网站的地址对应哪一屏，做好一屏就在这里接上 */
const PAGES: Record<string, ScreenName> = {
  "/": "响应式_首页",
  "/features": "官网_功能",
  "/pricing": "官网_价格",
  "/about": "官网_关于",
  "/contact": "官网_联系",
  "/download": "官网_下载",
  "/blog": "内容_文章列表",
  "/blog/weekly-meeting": "内容_文章详情",
  "/docs": "内容_文档",
  "/changelog": "内容_更新日志",
  "/help": "内容_帮助中心",
  "/search": "内容_站内搜索",
  "/privacy": "法律_隐私政策",
  "/terms": "法律_服务条款",
  "/login": "账号_登录",
  "/sign-up": "账号_注册",
  "/sign-up/verify": "账号_注册 · 验证邮箱",
  "/forgot-password": "账号_找回密码",
  "/reset-password": "账号_找回密码 · 设新密码",
  "/open-day": "H5_活动页",
  "/open-day/sign-up": "H5_表单收集",
};

/**
 * 样板页面里的链接：做好的那一屏点得开，没做的点了不动。
 * #editing 这样的页内跳转照常，/blog?page=2 里的查询会带过去
 */
export function SampleLink({ href, onClick, ...rest }: ComponentProps<"a"> & { href: string }) {
  const [address = "", hash] = href.split("#");
  if (!address) return <a {...rest} href={href} onClick={onClick} />;
  const [path = "", query = ""] = address.split("?");
  const name = PAGES[path];
  if (name && name in SCREENS)
    return (
      <Link
        {...rest}
        onClick={onClick}
        to="/layout/$name"
        params={{ name }}
        search={defaultParseSearch(query)}
        hash={hash}
        // 不写的话，同一页的几个分类、几个锚点都会被路由当成当前页
        activeOptions={{ exact: true, includeHash: true }}
      />
    );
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
