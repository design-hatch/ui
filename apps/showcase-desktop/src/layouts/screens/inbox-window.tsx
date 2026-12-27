import { useState } from "react";
import { DOCUMENTS } from "../../samples/documents";
import { fakeRequest } from "../../samples/fake-request";
import { NOW } from "../../samples/now";
import { Inbox, type InboxProps } from "../inbox";
import { InWindow, type InWindowProps, notYet } from "./in-window";
import { useGo } from "./use-go";

/** 设计稿里选中的那一份 */
const SELECTED = DOCUMENTS.filter(({ name }) => name === "会议记录").map(({ id }) => id);

type InboxWindowProps = Partial<Omit<InboxProps, "onClearQuery">> & {
  /** 外框上要改的，例如铃铛打开着 */
  frame?: Partial<InWindowProps>;
};

/** 收件箱和它的窗口，用示例数据。十几屏都是它，只差开始时的样子 */
export function InboxWindow({ query: first = "", frame, ...page }: InboxWindowProps) {
  const go = useGo();
  const [query, setQuery] = useState(first);
  return (
    <InWindow search={{ value: query, onValueChange: setQuery }} {...frame}>
      <Inbox
        documents={DOCUMENTS}
        selected={SELECTED}
        query={query.trim()}
        onClearQuery={() => setQuery("")}
        now={NOW}
        onOpen={() => go("内容_详情")}
        onRemove={() => fakeRequest()}
        onMore={notYet}
        {...page}
      />
    </InWindow>
  );
}
