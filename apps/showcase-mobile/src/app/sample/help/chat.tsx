import { useRouter } from "expo-router";
import { Chat } from "../../../layouts/screens/support";
import { Loaded } from "../../../sample-app/loaded";

export default function SupportChatScreen() {
  const router = useRouter();
  return (
    <Loaded name="support" title="在线客服" onBack={router.back}>
      <Chat start="queued" onBack={router.back} />
    </Loaded>
  );
}
