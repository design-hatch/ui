import { useRouter } from "expo-router";
import { toast } from "@ui/mobile-soft/toast";
import { NewPasswordPage } from "../../../layouts/new-password";
import { useNetwork } from "../../../sample-app/network";
import { useFinishLogin } from "../../../sample-app/session";

export default function NewPasswordScreen() {
  const router = useRouter();
  const { request } = useNetwork();
  const finish = useFinishLogin();
  return (
    <NewPasswordPage
      onBack={router.back}
      onSubmit={async () => {
        await request("new-password", 1500);
        finish();
        toast.success("新密码已保存，已登录");
        return undefined;
      }}
    />
  );
}
