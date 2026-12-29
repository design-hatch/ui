import { useState } from "react";
import { THREAD } from "../../samples/comments";
import { soon } from "../../soon";
import { CommentsPage, type CommentsPageProps } from "../comments";
import type { Screens } from "../names";
import { NotificationsPage } from "../notifications";

export const INTERACTION: Screens<"互动"> = {
  互动_评论: ({ onBack }) => <Comments onBack={onBack} />,
  互动_写评论: ({ onBack }) => (
    <Comments startReplying={{ id: "chen", draft: "慢慢走，大约 3 小时" }} onBack={onBack} />
  ),
  互动_举报: ({ onBack }) => (
    <Comments startReporting={{ id: "spam", reason: "垃圾广告" }} onBack={onBack} />
  ),
  互动_通知: ({ onBack }) => <NotificationsPage onBack={onBack} onAllow={soon} onOpen={soon} />,
};

function Comments(props: Pick<CommentsPageProps, "startReplying" | "startReporting" | "onBack">) {
  const [thread, setThread] = useState(THREAD);
  return <CommentsPage {...props} thread={thread} onChange={setThread} onCopy={soon} />;
}
