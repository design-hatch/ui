import { Link } from "@tanstack/react-router";
import type { RenderLink } from "@/components/ui/nav-link";

/** 导航组件里的链接都走路由，不整页刷新 */
export const renderLink: RenderLink = (href) => <Link to={href} />;
