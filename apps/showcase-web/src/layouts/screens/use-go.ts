import { useNavigate } from "@tanstack/react-router";
import type { ScreenName } from "../names";

/** 等接口的样子 */
export const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

/** 换到另一屏 */
export const useGo = () => {
  const navigate = useNavigate();
  return (name: ScreenName) => void navigate({ to: "/layout/$name", params: { name } });
};
