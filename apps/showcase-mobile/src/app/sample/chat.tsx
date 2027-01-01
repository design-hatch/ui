import { useLocalSearchParams, useRouter } from "expo-router";
import { SampleDetail } from "../../sample-app/detail-views";

export default function ChatScreen() {
  const router = useRouter();
  const { person } = useLocalSearchParams<{ person: string }>();
  return <SampleDetail detail={{ name: "chat", params: { person } }} onBack={router.back} />;
}
