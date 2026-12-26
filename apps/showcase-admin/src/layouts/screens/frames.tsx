import { Tabs } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { CONTENTS } from "../../samples/content";
import { CONTENT_MENU, topMenu } from "../../samples/menu";
import { ContentList } from "../content-list";
import { ContentListSkeleton } from "../content-list-skeleton";
import { layoutHref, type Screens } from "../names";
import { inFrame } from "./in-frame";

const TABS = ["全部内容", "分类", "标签", "回收站"].map((label) => ({ value: label, label }));

/** 侧栏收起没有。只有“侧栏收起”这一屏存和取，别的屏打开时不受影响 */
const COLLAPSED = "showcase-side-collapsed";

export const FRAMES = {
  框架_侧边导航: () => inFrame(<ContentList contents={CONTENTS} />),
  框架_已滚动: () => inFrame(<ContentList contents={CONTENTS} scrolled={204} />),
  框架_侧栏收起: () =>
    inFrame(<ContentList contents={CONTENTS} />, {
      defaultCollapsed: localStorage.getItem(COLLAPSED) !== "false",
      onCollapsedChange: (collapsed) => localStorage.setItem(COLLAPSED, String(collapsed)),
    }),
  框架_顶部导航: () =>
    inFrame(
      <ContentList
        contents={CONTENTS}
        tabs={
          <Tabs
            band
            label="内容分类"
            items={TABS}
            value="全部内容"
            onValueChange={() => toast.text("这里还没做")}
          />
        }
      />,
      { menu: undefined, top: { items: topMenu(layoutHref("框架_顶部导航")), current: "content" } },
    ),
  框架_混合导航: () =>
    inFrame(<ContentList contents={CONTENTS} />, {
      menu: CONTENT_MENU,
      top: { items: topMenu(layoutHref("框架_混合导航")), current: "content" },
    }),
  框架_首次加载: () => inFrame(<ContentListSkeleton />),
} satisfies Screens;
