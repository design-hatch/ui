import { type ComponentType, useState } from "react";
import { DETAIL, DETAIL_MEMBERS, PEOPLE } from "../../samples/content-detail";
import { ME, NOW } from "../../samples/content-sets";
import { ContentDetail, type ContentDetailProps } from "../content-detail";
import { ContentDetailDiscussed } from "../content-detail-discussed";
import { ContentDetailTabs } from "../content-detail-tabs";
import { layoutHref, type Screens } from "../names";
import { inFrame } from "./in-frame";
import { useGo } from "./use-go";

/** 三屏看的是同一条内容，返回都回到列表 */
function Shown({ as: Page }: { as: ComponentType<ContentDetailProps> }) {
  const go = useGo();
  const [name, setName] = useState(DETAIL.content.name);
  return inFrame(
    <Page detail={DETAIL} now={NOW} me={ME} onRename={setName} onBack={() => go("列表_表格")} />,
    {
      crumbs: [
        { label: "内容" },
        { label: "全部内容", href: layoutHref("列表_表格") },
        { label: name },
      ],
      // 手机上名称写在页面里，顶部栏写它属于哪里
      title: "全部内容",
    },
  );
}
const show = (page: ComponentType<ContentDetailProps>) => () => <Shown as={page} />;

const WithMembers = (props: ContentDetailProps) => (
  <ContentDetailTabs {...props} members={DETAIL_MEMBERS} people={PEOPLE} tab="members" />
);

export const DETAILS = {
  详情_基础: show(ContentDetail),
  详情_多标签: show(WithMembers),
  详情_带操作记录: show(ContentDetailDiscussed),
} satisfies Screens;
