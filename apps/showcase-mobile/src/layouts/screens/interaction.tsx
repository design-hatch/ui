import { soon } from "../../soon";
import { CommentsPage } from "../comments";
import type { Screens } from "../names";
import { NotificationsPage } from "../notifications";

export const INTERACTION: Screens<"互动"> = {
  互动_评论: ({ onBack }) => <CommentsPage onBack={onBack} onCopy={soon} />,
  互动_写评论: ({ onBack }) => (
    <CommentsPage
      startReplying={{ id: "chen", draft: "慢慢走，大约 3 小时" }}
      onBack={onBack}
      onCopy={soon}
    />
  ),
  互动_举报: ({ onBack }) => (
    <CommentsPage
      startReporting={{ id: "spam", reason: "垃圾广告" }}
      onBack={onBack}
      onCopy={soon}
    />
  ),
  互动_通知: ({ onBack }) => <NotificationsPage onBack={onBack} onAllow={soon} onOpen={soon} />,
};
