import { useBlocker } from "@tanstack/react-router";
import { type ReactNode, useRef } from "react";
import { toast } from "@/components/ui/toast";
import { CONTENTS, DEPARTMENTS } from "../../samples/content";
import { fakeRequest, sampleNow } from "../../samples/fake-request";
import { type ContentDetail, type ContentForm, OWNERS } from "../content-form.ts";
import { ContentList } from "../content-list";
import { EditContent } from "../edit-content";
import { LeaveDialog } from "../leave-dialog";
import { layoutHref, type ScreenName, type Screens } from "../names";
import { NewContent } from "../new-content";
import { NewTeam, type TeamForm } from "../new-team";
import { inFrame } from "./in-frame";
import { useGo } from "./use-go";

/** 打开时草稿是这时候存的，也当作现在 */
const SAVED = "2026-12-23 14:32";

const FILLED: ContentForm = {
  name: "季度经营报表",
  category: "经营分析",
  owner: "张三",
  note: "四个季度的收入、成本和利润，按部门汇总。",
  start: "2026-12-24",
  end: "2027-03-31",
  scope: "all",
  members: [],
  comments: true,
};

const DETAIL: ContentDetail = {
  ...FILLED,
  price: 128,
  cost: 64,
  minOrder: 12,
  currency: "人民币",
  alert: true,
  minStock: 100,
  warehouse: "一号仓库",
  tags: ["季度", "经营"],
  order: 1,
  exportable: true,
};

const TEAM: TeamForm = {
  name: "增长团队",
  department: "市场部",
  note: "负责拉新和活动投放。",
  join: "approval",
  role: "可编辑",
  admin: "张三",
  canInvite: true,
  shared: false,
  members: [],
};

/** 示范怎么接路由：页面说有没有没保存的修改，有就拦下来问一声 */
function Guarded({
  children,
}: {
  children: (onUnsavedChange: (unsaved: boolean) => void) => ReactNode;
}) {
  const unsaved = useRef(false);
  // 刷新和关掉标签页由页面自己提醒，这里只管换页面
  const blocker = useBlocker({
    shouldBlockFn: () => unsaved.current,
    enableBeforeUnload: false,
    withResolver: true,
  });
  return (
    <>
      {children((next) => {
        unsaved.current = next;
      })}
      <LeaveDialog
        open={blocker.status === "blocked"}
        // 已经点了离开的，这一句不起作用
        onClose={() => blocker.reset?.()}
        onLeave={() => blocker.proceed?.()}
      />
    </>
  );
}

/** 单页、出错和分组接的是同一套 */
function useActions(list: ScreenName) {
  const go = useGo();
  return {
    now: SAVED,
    onSaveDraft: async () => {
      const error = await fakeRequest();
      return error ? { error } : { at: sampleNow() };
    },
    onPublish: () => fakeRequest(1200),
    onPublished: ({ name }: { name: string }) => {
      toast.success(`已发布“${name.trim()}”`);
      go(list);
    },
    onPreview: () => toast.text("这里还没做"),
    onBack: () => go(list),
  };
}

/** 窄屏适配_表单也用它，发布后回到手机上的列表 */
export function New({
  checked = false,
  list = "列表_表格",
}: {
  checked?: boolean;
  list?: ScreenName;
}) {
  const actions = useActions(list);
  return (
    <Guarded>
      {(onUnsavedChange) => (
        <NewContent
          initial={checked ? { ...FILLED, name: "", end: "2026-12-20" } : FILLED}
          checked={checked}
          savedAt={checked ? undefined : SAVED}
          {...actions}
          onUnsavedChange={onUnsavedChange}
        />
      )}
    </Guarded>
  );
}

function Edit() {
  const actions = useActions("列表_表格");
  return (
    <Guarded>
      {(onUnsavedChange) => (
        <EditContent
          initial={DETAIL}
          savedAt={SAVED}
          {...actions}
          onUnsavedChange={onUnsavedChange}
        />
      )}
    </Guarded>
  );
}

function Team() {
  const go = useGo();
  return (
    <Guarded>
      {(onUnsavedChange) => (
        <NewTeam
          initial={TEAM}
          step={1}
          departments={DEPARTMENTS}
          people={OWNERS.map(({ value }) => value)}
          onSaveDraft={() => fakeRequest()}
          onCreate={() => fakeRequest(1200)}
          onDone={() => go("列表_左树右表")}
          onBack={() => go("列表_左树右表")}
          onUnsavedChange={onUnsavedChange}
        />
      )}
    </Guarded>
  );
}

export const crumbs = (last: string, list: ScreenName = "列表_表格") => [
  { label: "内容" },
  { label: "全部内容", href: layoutHref(list) },
  { label: last },
];

export const FORMS = {
  表单_单页: () => inFrame(<New />, { crumbs: crumbs("新建内容") }),
  表单_分组: () => inFrame(<Edit />, { crumbs: crumbs("编辑内容") }),
  表单_校验出错: () => inFrame(<New checked />, { crumbs: crumbs("新建内容") }),
  表单_分步: () =>
    inFrame(<Team />, {
      current: "departments",
      crumbs: [{ label: "成员" }, { label: "新建团队" }],
      back: layoutHref("列表_左树右表"),
    }),
  表单_抽屉: () => inFrame(<ContentList contents={CONTENTS} editing={CONTENTS[0]?.id} />),
  表单_弹窗: () => inFrame(<ContentList contents={CONTENTS} creating />),
} satisfies Screens;
