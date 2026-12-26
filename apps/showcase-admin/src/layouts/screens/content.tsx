import type { ReactNode } from "react";
import { renderLink } from "../../render-link";
import { CONTENTS } from "../../samples/content";
import { MENU } from "../../samples/menu";
import { AdminFrame } from "../admin-frame";
import { ContentList } from "../content-list";
import type { Screens } from "../names";

const inFrame = (page: ReactNode) => (
  <AdminFrame
    menu={MENU}
    current="all"
    crumbs={[{ label: "内容" }, { label: "全部内容" }]}
    renderLink={renderLink}
  >
    {page}
  </AdminFrame>
);

/** 几屏用的是同一个内容列表，打开时的样子不同 */
export const CONTENT = {
  框架_侧边导航: () => inFrame(<ContentList contents={CONTENTS} />),
  列表_表格: () =>
    inFrame(<ContentList contents={CONTENTS} sort={{ key: "updated", direction: "desc" }} />),
  列表_批量选择: () =>
    inFrame(
      <ContentList contents={CONTENTS} selected={CONTENTS.slice(0, 3).map(({ id }) => id)} />,
    ),
  表单_弹窗: () => inFrame(<ContentList contents={CONTENTS} creating />),
} satisfies Screens;
