import { DOCUMENTS } from "../../samples/documents";
import { fakeRequest } from "../../samples/fake-request";
import { NOW } from "../../samples/now";
import type { DocumentItem } from "../documents";
import { Inbox, type InboxProps } from "../inbox";
import { useKept } from "../use-kept";
import { InWindow, type InWindowProps, notYet } from "./in-window";
import { useGo } from "./use-go";

/** 设计稿里选中的那一份 */
const SELECTED = DOCUMENTS.filter(({ name }) => name === "会议记录").map(({ id }) => id);

type InboxWindowProps = Partial<Omit<InboxProps, "onClearQuery">> & {
  /** 外框上要改的，例如铃铛打开着 */
  frame?: Partial<InWindowProps>;
};

/**
 * 收件箱和它的窗口，用示例数据。十几屏都是它，只差开始时的样子。
 * 展示应用里每一屏一个窗口，后退回来是新的，所以数据和搜索词用 useKept 留着；真的应用里它们在更外面
 */
export function InboxWindow({
  query: first = "",
  documents: samples = DOCUMENTS,
  frame,
  ...page
}: InboxWindowProps) {
  const go = useGo();
  const [query, setQuery] = useKept("query", first);
  const [documents, setDocuments] = useKept("documents", samples);
  /** 假装去服务器改，成了再改这里的 */
  const change = async (
    next: (all: readonly DocumentItem[]) => readonly DocumentItem[],
    wait?: number,
  ) => {
    const reason = await fakeRequest(wait);
    if (!reason) setDocuments(next);
    return reason;
  };
  return (
    <InWindow search={{ value: query, onValueChange: setQuery }} {...frame}>
      <Inbox
        documents={documents}
        selected={SELECTED}
        query={query.trim()}
        onClearQuery={() => setQuery("")}
        now={NOW}
        onOpen={() => go("内容_详情")}
        onRename={(id, name) =>
          change((all) => all.map((item) => (item.id === id ? { ...item, name } : item)), 300)
        }
        onAdd={(copies) => change((all) => [...copies, ...all])}
        onRemove={(list) => change((all) => all.filter((item) => !list.includes(item)))}
        onMore={notYet}
        {...page}
      />
    </InWindow>
  );
}
