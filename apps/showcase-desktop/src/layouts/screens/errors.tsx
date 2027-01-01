import { CloudOff, Folder, House, TriangleAlert } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { tabStopIn } from "@ui/base-web/focus-return";
import { Banner } from "@ui/desktop/banner";
import { Button } from "@ui/desktop/button";
import { toast } from "@ui/desktop/toast";
import { ConflictDialog, type Version } from "../../components/conflict-dialog";
import { DOCUMENTS } from "../../samples/documents";
import { fakeRequest } from "../../samples/fake-request";
import { CONFLICT, LOAD_DETAIL, OFFLINE_DOCUMENTS } from "../../samples/inbox-cases";
import { NOW } from "../../samples/now";
import { copyName, dayText, type DocumentItem, NO_FILTER } from "../documents";
import { fileSize } from "../file-size";
import { Forbidden } from "../forbidden";
import type { Screens } from "../names";
import { useKept } from "../use-kept";
import { useSubmit } from "../use-submit";
import { notYet } from "./in-window";
import { InboxView, InboxWindow } from "./inbox-window";
import { MAIN_GROUPS } from "./main-groups";
import { useSampleDocuments } from "./use-sample-documents";

/** 比平时多一个刚建的项目，里面还是空的 */
const WITH_BOOKS = MAIN_GROUPS.map((group) =>
  group.key === "projects"
    ? {
        ...group,
        items: [...(group.items ?? []), { key: "books", label: "旧书交换", icon: Folder }],
      }
    : group,
);

/** 头两次重试也不成功，第三次才好 */
const BAD_TIMES = 2;

function LoadFailed() {
  const [failed, setFailed] = useKept("failed", true);
  const [tried, setTried] = useKept("tried", 0);
  const retry = async () => {
    const reason = await fakeRequest();
    if (reason) return reason;
    setTried((times) => times + 1);
    if (tried < BAD_TIMES) return "连接超时";
    setFailed(false);
  };
  return <InboxWindow failed={failed ? { onRetry: retry, detail: LOAD_DETAIL } : undefined} />;
}

function NoAccess() {
  const [applied, setApplied] = useKept("applied", false);
  return (
    <InboxWindow
      frame={{ current: "design" }}
      instead={
        <Forbidden
          path={[
            { label: "项目", icon: House, onSelect: notYet },
            { label: "设计稿", onSelect: notYet },
            { label: "封面方案" },
          ]}
          owner="李四"
          applied={applied}
          onApply={async () => {
            const reason = await fakeRequest();
            if (!reason) setApplied(true);
            return reason;
          }}
        />
      }
    />
  );
}

/** 离线时改的先存在本机，马上就好，连上以后再一起交出去 */
function Offline() {
  const [offline, setOffline] = useKept("offline", true);
  const [waiting, setWaiting] = useKept("waiting", 0);
  const { page } = useSampleDocuments(OFFLINE_DOCUMENTS, async (wait) => {
    if (!offline) return fakeRequest(wait);
    setWaiting((count) => count + 1);
    return undefined;
  });
  const { status, submit } = useSubmit(async () => {
    const reason = await fakeRequest();
    if (reason) toast.error("还是没有连接到网络");
    else {
      setOffline(false);
      // 等连接的时候可能又改了几处，按现在的数
      let synced = 0;
      setWaiting((count) => {
        synced = count;
        return 0;
      });
      toast.success(synced ? `已连接，同步了 ${synced} 项改动` : "已连接到网络");
    }
    return reason;
  });
  // 系统说连上了就自己试一次，不用等人点“重新连接”
  const latest = useRef(submit);
  useLayoutEffect(() => {
    latest.current = submit;
  });
  useEffect(() => {
    if (!offline) return;
    const again = () => void latest.current();
    addEventListener("online", again);
    return () => removeEventListener("online", again);
  }, [offline]);
  return (
    <InboxView
      {...page}
      offline={offline}
      sync={
        offline
          ? {
              icon: CloudOff,
              label: waiting ? `离线，${waiting} 项改动还没同步` : "离线",
              title: "改动先存在这台电脑上，联网后同步",
            }
          : undefined
      }
      banner={
        offline && (
          <Banner
            tone="warning"
            title="没有连接到网络，正在显示已下载的内容。改动会在联网后同步"
            actions={
              <Button
                variant="ghost"
                size="sm"
                loading={status === "busy"}
                onClick={() => void submit()}
              >
                重新连接
              </Button>
            }
          />
        )
      }
    />
  );
}

/** 有冲突的那一份。处理完、删掉以后就没有了 */
const CONFLICTED = DOCUMENTS.find(({ name }) => name === CONFLICT.name)?.id;

const versionOf = ({
  owner,
  modified,
  size,
}: Pick<DocumentItem, "owner" | "modified" | "size">): Version => ({
  time: dayText(modified, NOW),
  detail: `${owner} · ${fileSize(size)}`,
});

function Conflict() {
  const { page, change } = useSampleDocuments(DOCUMENTS);
  const [solved, setSolved] = useKept("solved", false);
  const [open, setOpen] = useState(!solved);
  /** 打开这一屏时自己弹出来的，没有能回去的按钮 */
  const [byItself, setByItself] = useState(true);
  const mine = page.documents.find(({ id }) => id === CONFLICTED);
  const resolve = async (keep: "both" | "latest") => {
    if (!mine) return undefined;
    const name = copyName(
      mine.name,
      page.documents.map((item) => item.name),
    );
    const reason = await change((all) =>
      keep === "both"
        ? [...all, { ...mine, ...CONFLICT.theirs, id: crypto.randomUUID(), name }]
        : all,
    );
    if (reason) return `没有处理好：${reason}`;
    setSolved(true);
    toast.success(keep === "both" ? `两份都留下了，另一份叫“${name}”` : "留下了最新的一份");
    return undefined;
  };
  return (
    <InboxView
      {...page}
      sync={
        mine && !solved
          ? {
              icon: TriangleAlert,
              label: "1 项有冲突",
              onSelect: () => {
                setByItself(false);
                setOpen(true);
              },
            }
          : undefined
      }
    >
      {mine && (
        <ConflictDialog
          open={open}
          onOpenChange={setOpen}
          name={mine.name}
          mine={versionOf(mine)}
          theirs={versionOf(CONFLICT.theirs)}
          latest={mine.modified >= CONFLICT.theirs.modified ? "mine" : "theirs"}
          onResolve={resolve}
          // 处理完，“1 项有冲突”也没了，停到列表里
          focusAfterClose={
            solved || byItself ? () => tabStopIn(document.querySelector("main")) : undefined
          }
        />
      )}
    </InboxView>
  );
}

export default {
  异常_空状态: () => (
    <InboxWindow
      title="旧书交换"
      documents={[]}
      selected={[]}
      frame={{ groups: WITH_BOOKS, current: "books" }}
    />
  ),
  异常_没有结果: () => <InboxWindow query="秋游" filter={{ ...NO_FILTER, statuses: ["待审核"] }} />,
  异常_没有权限: NoAccess,
  异常_离线: Offline,
  异常_加载失败: LoadFailed,
  异常_同步冲突: Conflict,
} satisfies Screens;
