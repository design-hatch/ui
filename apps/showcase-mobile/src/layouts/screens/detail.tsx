import { useState } from "react";
import { PictureStatusBar } from "@/components/ui/status-bar";
import { soon } from "../../soon";
import { ActivityDetailPage } from "../activity-detail";
import { MePage } from "../me";
import type { Screens } from "../names";
import { ProfilePage } from "../profile";
import { ACTIVITY, POSTS } from "../sample-data";
import { TabFrame } from "../tab-frame";

export const DETAIL: Screens<"详情"> = {
  "详情_图文详情 · 未滚动": ({ onBack }) => <Detail onBack={onBack} />,
  "详情_图文详情 · 已滚动": ({ onBack }) => <Detail onBack={onBack} startAtEnd />,
  "详情_图文详情 · 已报名": ({ onBack }) => <Detail onBack={onBack} joined />,
  详情_资料页: ({ onBack }) => (
    <ProfilePage saved={POSTS} onBack={onBack} onMore={soon} onMessage={soon} onOpen={soon} />
  ),
  详情_个人中心: () => (
    <TabFrame value="me">
      <MePage onScan={soon} onSettings={soon} onProfile={soon} onOpen={soon} />
    </TabFrame>
  ),
};

export function Detail({
  onBack,
  joined = false,
  startAtEnd,
}: {
  onBack: () => void;
  joined?: boolean;
  startAtEnd?: boolean;
}) {
  const [covered, setCovered] = useState(true);
  return (
    <>
      <PictureStatusBar onPicture={covered} />
      <ActivityDetailPage
        activity={ACTIVITY}
        onCoverChange={setCovered}
        joinedOn={joined ? ACTIVITY.day : undefined}
        startAtEnd={startAtEnd}
        onBack={onBack}
        onSignUp={soon}
        onCancelSignUp={soon}
        onViewTicket={soon}
        onShare={soon}
        onSave={soon}
        onOpen={soon}
      />
    </>
  );
}
