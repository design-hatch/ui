import { useState } from "react";
import { PictureStatusBar } from "@ui/mobile-soft/status-bar";
import { THREAD } from "../../samples/comments";
import { ACTIVITY, POSTS, TODAY } from "../../samples/data";
import { wait } from "../../samples/fake-load";
import { PERSON, PHOTOS, UPDATES } from "../../samples/profile";
import { soon } from "../../soon";
import { ActivityDetailPage } from "../activity-detail";
import { MePage } from "../me";
import type { Screens } from "../names";
import { ProfilePage } from "../profile";
import { TabFrame } from "./tab-frame";

export const DETAIL: Screens<"详情"> = {
  "详情_图文详情 · 未滚动": ({ onBack }) => <Detail onBack={onBack} />,
  "详情_图文详情 · 已滚动": ({ onBack }) => <Detail onBack={onBack} startAtEnd />,
  "详情_图文详情 · 已报名": ({ onBack }) => <Detail onBack={onBack} joined />,
  详情_资料页: ({ onBack }) => (
    <ProfilePage
      person={PERSON}
      updates={UPDATES}
      photos={PHOTOS}
      saved={POSTS}
      onBack={onBack}
      onMore={soon}
      onMessage={soon}
      onOpen={soon}
    />
  ),
  详情_个人中心: () => (
    <TabFrame value="me">
      <MePage
        name="张三"
        saved={36}
        onScan={soon}
        onSettings={soon}
        onProfile={soon}
        onSaved={soon}
        onShortcut={soon}
        onOpen={soon}
      />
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
        comments={THREAD.total}
        today={TODAY}
        onCoverChange={setCovered}
        joinedOn={joined ? ACTIVITY.day : undefined}
        startAtEnd={startAtEnd}
        onBack={onBack}
        onSignUp={soon}
        // 单看这一屏时总是取消不成，用来看没成功的样子；在示例应用里能取消
        onCancelSignUp={async () => {
          await wait(1000);
          return "没有取消成功，请稍后再试";
        }}
        onViewTicket={soon}
        onShare={soon}
        onSave={soon}
        onOpen={soon}
      />
    </>
  );
}
