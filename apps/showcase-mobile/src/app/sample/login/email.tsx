import { useRouter } from "expo-router";
import { LoginPage } from "../../../layouts/login";
import { useNetwork } from "../../../sample-app/network";
import { useFinishLogin } from "../../../sample-app/session";

export default function EmailLoginScreen() {
  const router = useRouter();
  const { request } = useNetwork();
  const finish = useFinishLogin();
  return (
    <LoginPage
      // 上次用过的邮箱
      initialForm={{ email: "name@example.com", password: "" }}
      onBack={router.back}
      // 密码不检查，填什么都能过
      onSubmit={async () => {
        await request("login", 1500);
        finish();
        return undefined;
      }}
      onForgot={() =>
        router.push({
          pathname: "/sample/login/verify",
          params: { email: "name@example.com", purpose: "password" },
        })
      }
      onUseCode={() => router.replace("/sample/login/phone")}
      onRegister={() => router.replace("/sample/login/register")}
    />
  );
}
