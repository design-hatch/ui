import { useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { DOCUMENTS } from "../../samples/documents";
import { NOW } from "../../samples/now";
import type { DocumentItem } from "../documents";
import { Inbox, type InboxProps } from "../inbox";
import { useKept } from "../use-kept";
import { PerAccount } from "./account-switcher";
import { InWindow, type InWindowProps, notYet } from "./in-window";
import { useGo } from "./use-go";
import { useSampleDocuments } from "./use-sample-documents";

/** 按名称找示例里的几份，写 selected 用 */
export const idsOf = (...names: string[]) =>
  DOCUMENTS.filter(({ name }) => names.includes(name)).map(({ id }) => id);

/** 设计稿里选中的那一份 */
const SELECTED = idsOf("会议记录");

type InboxViewProps = Omit<InboxProps, "onClearQuery" | "now" | "onOpen" | "onMore"> & {
  /** 外框上要改的，例如铃铛打开着 */
  frame?: Partial<InWindowProps>;
  /** 收件箱之外还要放的，例如处理冲突的对话框 */
  children?: ReactNode;
  /** 没在搜索时不放收件箱，放这个，例如没有权限的说明。搜索时照样看到结果 */
  instead?: ReactNode;
};

/** 收件箱和它的窗口。文档从外面给，冲突、离线这几屏自己还要改它 */
export function InboxView({
  query: first = "",
  frame = {},
  children,
  instead,
  ...page
}: InboxViewProps) {
  const go = useGo();
  const asked = useRouterState({ select: ({ location }) => location.state.query });
  const [query, setQuery] = useKept("query", asked ?? first);
  const searching = query.trim() !== "";
  const { current = "inbox", ...rest } = frame;
  return (
    <InWindow
      search={{ value: query, onValueChange: setQuery }}
      {...rest}
      // 搜的是全部内容，这时不在侧边栏的哪一项里
      current={searching ? "" : current}
      onStay={() => setQuery("")}
    >
      {instead && !searching ? (
        instead
      ) : (
        <Inbox
          selected={SELECTED}
          query={query.trim()}
          onClearQuery={() => setQuery("")}
          now={NOW}
          onOpen={() => go("内容_详情")}
          onMore={notYet}
          {...page}
        />
      )}
      {children}
    </InWindow>
  );
}

type InboxWindowProps = Partial<InboxViewProps> & { documents?: readonly DocumentItem[] };

/** 用示例数据的收件箱。十几屏都是它，只差开始时的样子。documents 是一开始有哪几份，不写就跟着账号换 */
export function InboxWindow({ documents, ...rest }: InboxWindowProps) {
  if (documents) return <SampleInbox {...rest} documents={documents} />;
  return <PerAccount>{(own) => <SampleInbox {...rest} documents={own} />}</PerAccount>;
}

/** documents 只管一开始有哪几份，之后在里面改 */
function SampleInbox({
  documents,
  ...rest
}: InboxWindowProps & { documents: readonly DocumentItem[] }) {
  const { page } = useSampleDocuments(documents);
  return <InboxView {...page} {...rest} />;
}
