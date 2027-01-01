import { useRouter } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import { PageState } from "@ui/mobile-soft/page-state";
import { Skeleton } from "../components/skeletons";
import { toast } from "@ui/mobile-soft/toast";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { InboxIcon } from "@ui/mobile-soft/icons";
import { ActivityDetailPage } from "../layouts/activity-detail";
import { LoadFailedPage } from "../layouts/load-failed";
import { ChatPage } from "../layouts/support-chat";
import { ACTIVITY, POSTS, TODAY } from "../samples/data";
import type { SampleTab } from "../samples/tabs";
import { soon } from "../soon";
import { type Detail, useDetails, useOpenDetail } from "./details";
import { useLoad, useNetwork } from "./network";
import { useSaved, useSession } from "./session";
import { useTalks } from "./talks";

type Actions = {
  /** 右边一栏里不传，没有返回 */
  onBack?: () => void;
  onCoverChange?: (covered: boolean) => void;
};

/** 点开的那一条。路由和右边一栏都用它，换地方以后接着看 */
export function SampleDetail({ detail, ...actions }: Actions & { detail: Detail }) {
  return detail.name === "activity" ? (
    <SampleActivity {...actions} />
  ) : (
    // 换一个人就重新打开
    <SampleChat key={detail.params.person} {...detail.params} {...actions} />
  );
}

/** 右边一栏还没有内容 */
export function NoDetail() {
  return (
    <View className="flex-1 justify-center bg-soft-bg-page">
      <PageState icon={InboxIcon} title="还没有打开内容" message="在左边选一条，会显示在这里。" />
    </View>
  );
}

/** 只做了徒步这一个活动的详情，推荐里讲这条路线的文章也打开它 */
const READY = [ACTIVITY.title, POSTS[0]?.title];

/** 点开首页、发现、搜索和收藏里的一条。tab 见 useOpenDetail */
export function useOpenItem(tab?: SampleTab) {
  const open = useOpenDetail(tab);
  return ({ title }: { title: string }) =>
    READY.includes(title) ? open({ name: "activity" }) : soon();
}

function SampleActivity({ onBack, onCoverChange = () => {} }: Actions) {
  const router = useRouter();
  const { signedIn, account, update, need, thread } = useSession();
  const { request } = useNetwork();
  const { isSaved, toggle } = useSaved();
  const { position } = useDetails().noteOf({ name: "activity" });
  const { status, offline, load } = useLoad("activity");
  const ready = status === "done";
  // 封面图还没出来，状态栏先用普通的颜色
  useEffect(() => {
    if (!ready) onCoverChange(false);
  }, [ready, onCoverChange]);

  if (status === "failed")
    return <LoadFailedPage title="活动详情" offline={offline} onBack={onBack} onRetry={load} />;
  if (!ready)
    return (
      <View className="flex-1 bg-soft-bg-page">
        <Skeleton type="detail" />
        <TopBar
          surface="image"
          leading={onBack && <TopBarBack onPress={onBack} />}
          className="absolute inset-x-0 top-0"
        />
      </View>
    );
  return (
    <ActivityDetailPage
      activity={ACTIVITY}
      comments={thread.total}
      saved={isSaved(ACTIVITY.title)}
      joinedOn={signedIn ? account.joinedOn : undefined}
      today={TODAY}
      position={position}
      onCoverChange={onCoverChange}
      onBack={onBack}
      // 登录以后才知道，这个账号早就报过名：停在详情，按钮已经变成“已报名”
      onSignUp={() => need(({ joinedOn }) => joinedOn ?? router.push("/sample/sign-up"))}
      onCancelSignUp={async () => {
        await request("cancel-sign-up");
        update(() => ({ joinedOn: undefined }));
        toast.success("已取消报名");
        return undefined;
      }}
      onViewTicket={soon}
      onShare={soon}
      onSave={() => toggle({ ...ACTIVITY, description: `${ACTIVITY.place}集合` })}
      onOpen={(entry) => (entry === "comments" ? router.push("/sample/comments") : soon())}
    />
  );
}

function SampleChat({ person, onBack }: Actions & { person: string }) {
  const { talkWith, send, resend } = useTalks();
  const note = useDetails().noteOf({ name: "chat", params: { person } });
  return (
    <ChatPage
      agent={{ name: person, status: "在线" }}
      messages={talkWith(person)}
      today={TODAY}
      initialDraft={note.draft}
      onDraftChange={(draft) => {
        note.draft = draft;
      }}
      position={note.position}
      onBack={onBack}
      onMore={soon}
      onSend={(text) => send(person, text)}
      onAddImage={soon}
      onAddFile={soon}
      onResend={(id) => resend(person, id)}
      onCancel={() => {}}
      onOpen={soon}
    />
  );
}
