import { Button } from "@ui/admin/button";
import { useEffect } from "react";
import { notify } from "@ui/admin/notification";
import { toast } from "@ui/admin/toast";
import { CONTENTS } from "../../samples/content";
import { NEWEST } from "../../samples/content-sets";
import { fakeRequest } from "../../samples/fake-request";
import { REMINDERS } from "../../samples/messages";
import { ContentList } from "../content-list";
import { MessageCenter } from "../message-center";
import type { Screens } from "../names";
import { Bell } from "./bell";
import { inFrame } from "./in-frame";
import { COMMON } from "./lists";
import { useGo } from "./use-go";
import { useMessages } from "./use-messages";

const Center = () => (
  <MessageCenter
    {...useMessages()}
    onLoadMore={() => fakeRequest()}
    reminders={REMINDERS}
    onRemind={() => fakeRequest(600)}
  />
);

/** 弹出和提醒叠在哪一页上都一样，设计稿画的是全部内容 */
const contents = <ContentList {...COMMON} contents={CONTENTS} sort={NEWEST} />;

/** 后台来了两条通知，后来的排在上面 */
function Reminded() {
  const go = useGo();
  useEffect(() => {
    const closes = [
      notify.success({
        title: "导出完成",
        message: "共 1,284 行，文件保留 7 天。",
        actions: (close) => (
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                close();
                toast.success("已开始下载“季度经营报表.xlsx”");
              }}
            >
              下载
            </Button>
            <Button variant="ghost" size="sm" onClick={close}>
              忽略
            </Button>
          </>
        ),
        // 不下载也没关系，去任务记录里还能找到
        persistent: false,
      }),
      notify.info({
        title: "李四提交了“差旅报销申请”",
        message: "合计 3,260 元，等你审批。",
        actions: (close) => (
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                close();
                go("流程_审批");
              }}
            >
              去审批
            </Button>
            <Button variant="ghost" size="sm" onClick={close}>
              忽略
            </Button>
          </>
        ),
      }),
    ];
    // 离开这一屏就收走，不跟到别的页面上
    return () => closes.forEach((close) => close());
  }, []);
  return inFrame(contents);
}

export const MESSAGES = {
  消息中心_消息页: () => inFrame(<Center />, { current: "", crumbs: [{ label: "消息中心" }] }),
  消息中心_顶部栏弹出: () => inFrame(contents, { bell: <Bell defaultOpen /> }),
  消息中心_实时提醒: () => <Reminded />,
} satisfies Screens;
