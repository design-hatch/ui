import { useRouter } from "expo-router";
import { View } from "react-native";
import { PageState } from "@/components/ui/page-state";
import { toast } from "@/components/ui/toast";
import { type Detail, useDetails } from "./details";
import { useJoined } from "./joined";
import { ActivityDetailPage } from "./layouts/activity-detail";
import { ACTIVITY, TODAY } from "./layouts/sample-data";
import { ChatPage } from "./layouts/support-chat";
import { soon } from "./soon";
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
    <View className="flex-1 justify-center bg-ui-bg-page">
      <PageState type="empty" title="还没有打开内容" message="在左边选一条，会显示在这里。" />
    </View>
  );
}

function SampleActivity({ onBack, onCoverChange = () => {} }: Actions) {
  const router = useRouter();
  const { joinedOn, setJoinedOn } = useJoined();
  const { position } = useDetails().noteOf({ name: "activity" });
  return (
    <ActivityDetailPage
      activity={ACTIVITY}
      joinedOn={joinedOn}
      today={TODAY}
      position={position}
      onCoverChange={onCoverChange}
      onBack={onBack}
      onSignUp={() => router.push("/sample/sign-up")}
      onCancelSignUp={async () => {
        setJoinedOn(undefined);
        toast.success("已取消报名");
        return undefined;
      }}
      onViewTicket={soon}
      onShare={soon}
      onSave={soon}
      onOpen={soon}
    />
  );
}

function SampleChat({ person, onBack }: Actions & { person: string }) {
  const { talkWith, send } = useTalks();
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
      onResend={() => {}}
      onCancel={() => {}}
      onOpen={soon}
    />
  );
}
