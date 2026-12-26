import { useLocalSearchParams, useRouter } from "expo-router";
import { SampleDetail } from "../../sample-details";

export default function ChatScreen() {
  const router = useRouter();
  const { person } = useLocalSearchParams<{ person: string }>();
  return <SampleDetail detail={{ name: "chat", params: { person } }} onBack={router.back} />;
}
