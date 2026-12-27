import { useRouter } from "expo-router";
import { Feedback } from "../../../layouts/screens/support";
import { useNetwork } from "../../../network";

export default function FeedbackScreen() {
  const router = useRouter();
  const { request } = useNetwork();
  return <Feedback onBack={router.back} send={() => request("feedback", 1500)} />;
}
