import { Mail as MailIcon } from "lucide-react";
import { MAILS } from "../../samples/chat-mails";
import { fakeRequest } from "../../samples/fake-request";
import { NAVIGATION } from "../../samples/navigation";
import { NOW } from "../../samples/now";
import { MailPage } from "../mail-page";
import type { Mail } from "../mails";
import { createStore } from "../store";
import { useKept } from "../use-kept";
import { InWindow, needsShell, notYet } from "./in-window";
import { navigationWith } from "./navigation-with";
import { useGo } from "./use-go";

const GROUPS = navigationWith({
  key: "mail",
  label: "邮件",
  icon: MailIcon,
  count: NAVIGATION[0]?.items?.[0]?.count,
});

/** 三栏的主窗口，用示例邮件 */
export function MailWindow({ mails = MAILS }: { mails?: readonly Mail[] }) {
  const go = useGo();
  const [query, setQuery] = useKept("query", "");
  const [store] = useKept("mails", () => createStore(mails));
  return (
    <InWindow
      threeColumns
      groups={GROUPS}
      current="mail"
      search={{ value: query, onValueChange: setQuery }}
    >
      <MailPage
        store={store}
        selected={mails[0]?.id}
        query={query}
        onClearQuery={() => setQuery("")}
        now={NOW}
        onUnreadChange={() => fakeRequest()}
        onArchive={() => fakeRequest()}
        onRemove={() => fakeRequest()}
        onWrite={notYet}
        onReply={notYet}
        onForward={notYet}
        onOpenWindow={needsShell}
        onOpenFile={() => go("内容_详情")}
        onSaveFile={needsShell}
      />
    </InWindow>
  );
}
