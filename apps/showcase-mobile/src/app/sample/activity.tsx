import { useRouter } from "expo-router";
import { useState } from "react";
import { PictureStatusBar } from "@/components/ui/status-bar";
import { toast } from "@/components/ui/toast";
import { useJoined } from "../../joined";
import { ActivityDetailPage } from "../../layouts/activity-detail";
import { ACTIVITY, TODAY } from "../../layouts/sample-data";
import { soon } from "../../soon";

export default function ActivityScreen() {
  const router = useRouter();
  const { joinedOn, setJoinedOn } = useJoined();
  const [covered, setCovered] = useState(true);
  return (
    <>
      <PictureStatusBar onPicture={covered} />
      <ActivityDetailPage
        activity={ACTIVITY}
        joinedOn={joinedOn}
        today={TODAY}
        onCoverChange={setCovered}
        onBack={router.back}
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
    </>
  );
}
