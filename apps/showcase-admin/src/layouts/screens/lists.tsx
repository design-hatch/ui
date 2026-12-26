import { renderLink } from "../../render-link";
import { APPROVALS } from "../../samples/approvals";
import { CONTENTS } from "../../samples/content";
import { CARD_CONTENTS } from "../../samples/content-cards";
import { ME, NEWEST, NOW, recordsOf, viewsOf } from "../../samples/content-sets";
import { DEPARTMENT_TREE, MEMBERS } from "../../samples/members";
import { ApprovalInbox } from "../approval-inbox";
import { ContentList, type ContentListProps } from "../content-list";
import type { Sort } from "../content-filter";
import { DepartmentMembers } from "../department-members";
import type { Member } from "../members";
import { layoutHref, type Screens } from "../names";
import { EXPORTS, exportRows } from "./exports";
import { inFrame } from "./in-frame";
import { useGo } from "./use-go";

/** 几屏都一样的：现在的时间、登录的人、点名称时在抽屉里看、点“导出”弹出对话框 */
export const COMMON = {
  now: NOW,
  me: ME,
  drawer: {
    records: recordsOf,
    detail: { hrefOf: () => layoutHref("详情_基础"), renderLink },
  },
  exports: EXPORTS,
} satisfies Partial<ContentListProps>;

/** 编号从大到小，新的在前 */
const BY_ID: Sort = { key: "id", direction: "desc" };

const exportMembers = exportRows<Member>("导出成员", {
  name: ["姓名", ({ name }) => name],
  email: ["邮箱", ({ email }) => email],
  title: ["职位", ({ title }) => title],
  role: ["角色", ({ role }) => role],
  enabled: ["状态", ({ enabled }) => (enabled ? "启用" : "停用")],
  joined: ["加入时间", ({ joined }) => joined],
});

function Departments() {
  const go = useGo();
  return (
    <DepartmentMembers
      departments={DEPARTMENT_TREE}
      members={MEMBERS}
      department="product"
      expanded={["hq", "product"]}
      onImport={() => go("数据_上传文件")}
      onInvite={() => go("系统_邀请成员")}
      onExport={exportMembers}
    />
  );
}

export const LISTS = {
  列表_表格: () => inFrame(<ContentList {...COMMON} contents={CONTENTS} sort={NEWEST} />),
  列表_宽表: () =>
    inFrame(
      <ContentList
        {...COMMON}
        contents={CONTENTS}
        wide
        views={viewsOf(BY_ID)}
        initial={{ view: "all" }}
      />,
    ),
  列表_批量选择: () =>
    inFrame(
      <ContentList
        {...COMMON}
        contents={CONTENTS}
        selected={CONTENTS.slice(0, 3).map(({ id }) => id)}
      />,
    ),
  列表_卡片: () =>
    inFrame(
      <ContentList
        {...COMMON}
        contents={CARD_CONTENTS}
        switchable
        initial={{ mode: "cards", pageSize: 8 }}
      />,
    ),
  列表_左树右表: () =>
    inFrame(<Departments />, {
      current: "departments",
      crumbs: [{ label: "成员" }, { label: "部门和成员" }],
    }),
  列表_主从分栏: () =>
    inFrame(<ApprovalInbox approvals={APPROVALS} now={NOW} />, {
      current: "workspace",
      crumbs: [{ label: "工作台", href: layoutHref("概览_工作台") }, { label: "待审批" }],
    }),
  列表_抽屉查看: () =>
    inFrame(
      <ContentList
        {...COMMON}
        contents={CONTENTS}
        sort={NEWEST}
        drawer={{ ...COMMON.drawer, viewing: CONTENTS[0]?.id }}
      />,
    ),
} satisfies Screens;
