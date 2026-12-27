import { useRouter } from "expo-router";
import { DeleteAccountPage } from "../../../layouts/delete-account";
import { EFFECTS } from "../../../layouts/screens/settings";

export default function DeleteAccountScreen() {
  const router = useRouter();
  return (
    <DeleteAccountPage
      effects={EFFECTS}
      note="15 个工作日内处理完。依法要留的记录单独保存，到期后删除。"
      onBack={router.back}
      onContinue={() => router.push("/sample/settings/delete-verify")}
    />
  );
}
