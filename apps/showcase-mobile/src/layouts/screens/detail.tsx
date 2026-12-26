import { useState } from "react";
import { soon } from "../../soon";
import { PictureStatusBar } from "../../status-bar";
import { ActivityDetailPage } from "../activity-detail";
import type { Screens } from "../names";
import { ACTIVITY } from "../sample-data";

export const DETAIL: Screens<"详情"> = {
  "详情_图文详情 · 未滚动": ({ onBack }) => <Detail onBack={onBack} />,
  "详情_图文详情 · 已滚动": ({ onBack }) => <Detail onBack={onBack} startAtEnd />,
  "详情_图文详情 · 已报名": ({ onBack }) => <Detail onBack={onBack} joined />,
};

function Detail({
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
