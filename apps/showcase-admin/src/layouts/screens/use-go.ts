import { useNavigate } from "@tanstack/react-router";
import type { ScreenName } from "../names";

/** 登录成功、点“下一步”这类要换一屏的：在 screens/ 里接上，页面自己不引用路由 */
export function useGo() {
  const navigate = useNavigate();
  return (name: ScreenName) => navigate({ to: "/layout/$name", params: { name } });
}
