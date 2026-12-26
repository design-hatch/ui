import { entriesAt } from "../../samples/site";
import { Home } from "../home";
import type { Screens } from "../names";

/** 只有示例要按宽度决定先展开哪一种。服务端没有窗口，当作桌面 */
const isDesktop = () => typeof matchMedia === "undefined" || matchMedia("(width >= 75rem)").matches;

/** 首页，以及导航展开的样子：桌面是下拉大菜单，平板和手机是移动端菜单 */
export const RESPONSIVE = {
  官网_首页: () => <Home />,
  响应式_首页: () => <Home />,
  响应式_导航: () => (
    <Home
      header={
        isDesktop()
          ? { defaultOpen: "产品" }
          : { defaultMobileOpen: true, entries: entriesAt("项目进度") }
      }
    />
  ),
} satisfies Screens;
