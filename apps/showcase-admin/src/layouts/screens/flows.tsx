import { useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { ACCOUNT } from "../../samples/account";
import { APPROVAL_QUEUE } from "../../samples/approvals";
import { fakeRequest, sampleNow } from "../../samples/fake-request";
import { CALENDARS, SCHEDULE } from "../../samples/schedule";
import { STAGES, TASK_OWNERS, TASKS } from "../../samples/board";
import { NOW } from "../../samples/workspace";
import { decide } from "../approval";
import { ApprovalPage } from "../approval-page";
import { KanbanPage } from "../kanban-page";
import { layoutHref, type Screens } from "../names";
import { Schedule } from "../schedule";
import type { ScheduleView } from "../schedule-time.ts";
import { inFrame } from "./in-frame";
import { useBack } from "./use-back";
import { markDecided } from "./use-messages";

const DESK = { label: "工作台", href: layoutHref("概览_工作台") };

/** 审批和拒绝是同一页，rejecting 是打开时就写好的原因 */
function Approving({ rejecting }: { rejecting?: string }) {
  const back = useBack();
  /** 从消息过来时，那边可能已经处理过了 */
  const decided = useLocation({ select: ({ state }) => state.decided });
  const [title, setTitle] = useState<string | undefined>(APPROVAL_QUEUE[0]?.title);
  const list = { label: "待审批", href: layoutHref("列表_主从分栏") };
  return inFrame(
    <ApprovalPage
      approvals={APPROVAL_QUEUE.map((one, index) =>
        index === 0 && decided ? decide(one, decided) : one,
      )}
      now={NOW}
      me={ACCOUNT.name}
      rejecting={rejecting}
      onDecide={async ({ id }, decision) => {
        const reason = await fakeRequest();
        if (reason) return reason;
        // 消息里的那一条跟着变成处理过的
        markDecided(id, { ...decision, by: ACCOUNT.name, at: sampleNow("14:30") });
      }}
      onComment={() => fakeRequest(600)}
      onShow={(approval) => setTitle(approval?.title)}
      onBack={back}
    />,
    {
      current: "workspace",
      crumbs: [DESK, list, ...(title ? [{ label: title }] : [])],
      // 手机上名称写在页面里，顶部栏写它属于哪里
      title: list.label,
    },
  );
}

const save = () => fakeRequest(600);

const board = () =>
  inFrame(
    <KanbanPage
      title="秋季活动"
      stages={STAGES}
      tasks={TASKS}
      owners={TASK_OWNERS}
      today={NOW.slice(0, 10)}
      me={ACCOUNT.name}
      onMove={save}
      onSave={save}
      onRemove={save}
      onRename={save}
      onRefresh={save}
    />,
    {
      crumbs: [{ label: "内容", href: layoutHref("列表_表格") }, { label: "秋季活动" }],
    },
  );

/** 月、周、日是同一页的三种看法 */
const schedule = (view: ScheduleView, day?: string) => () =>
  inFrame(
    <Schedule
      view={view}
      day={day}
      events={SCHEDULE}
      calendars={CALENDARS}
      now={NOW}
      onMove={save}
      onSave={save}
      onRemove={save}
    />,
    { current: "workspace", crumbs: [DESK, { label: "日程" }] },
  );

export const FLOWS = {
  流程_审批: () => <Approving />,
  流程_拒绝: () => <Approving rejecting="缺少 12-17 的餐饮发票，请补充后重新提交。" />,
  流程_看板: board,
  流程_日历月: schedule("month"),
  流程_日历周: schedule("week"),
  // 出差的那一周
  流程_日历周全天: schedule("week", "2026-12-16"),
  流程_日历日: schedule("day"),
} satisfies Screens;
