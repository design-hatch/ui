import { useRouter } from "expo-router";
import { toast } from "@ui/mobile-soft/toast";
import { DeleteAccountVerifyPage } from "../../../layouts/delete-account";
import { useNetwork } from "../../../sample-app/network";
import { useSession } from "../../../sample-app/session";

export default function DeleteAccountVerifyScreen() {
  const router = useRouter();
  const { signOut } = useSession();
  const { request } = useNetwork();
  return (
    <DeleteAccountVerifyPage
      target="138****5678"
      onBack={router.back}
      // 验证码不检查，填什么都能过
      onSubmit={async () => {
        await request("verify-phone");
        return undefined;
      }}
      onResend={async () => {
        await request("resend-phone");
        return undefined;
      }}
      onDelete={async () => {
        await request("delete-account", 1500);
        signOut(true);
        // 回到“我的”
        router.dismissAll();
        toast.success("已提交注销，账号已退出");
        return undefined;
      }}
    />
  );
}
