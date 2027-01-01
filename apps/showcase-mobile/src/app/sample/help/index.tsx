import { useRouter } from "expo-router";
import { Help } from "../../../layouts/screens/support";

export default function HelpScreen() {
  const router = useRouter();
  return (
    <Help
      onBack={router.back}
      onChat={() => router.push("/sample/help/chat")}
      onFeedback={() => router.push("/sample/help/feedback")}
    />
  );
}
