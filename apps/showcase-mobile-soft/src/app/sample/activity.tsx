import { useRouter } from "expo-router";
import { useState } from "react";
import { PictureStatusBar } from "@ui/mobile-soft/status-bar";
import { SampleDetail } from "../../sample-app/detail-views";

export default function ActivityScreen() {
  const router = useRouter();
  const [covered, setCovered] = useState(true);
  return (
    <>
      <PictureStatusBar onPicture={covered} />
      <SampleDetail detail={{ name: "activity" }} onBack={router.back} onCoverChange={setCovered} />
    </>
  );
}
