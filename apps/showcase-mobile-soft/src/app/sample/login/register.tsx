import { useRouter } from "expo-router";
import { RegisterPage } from "../../../layouts/register";
import { useNetwork } from "../../../sample-app/network";
import { soon } from "../../../soon";

export default function RegisterScreen() {
  const router = useRouter();
  const { request } = useNetwork();
  return (
    <RegisterPage
      // 选登录方式那一页要先同意才能进来
      initialAgreed
      onBack={router.back}
      onSubmit={async ({ email }) => {
        await request("register", 1500);
        router.replace({
          pathname: "/sample/login/verify",
          params: { email: email.trim(), purpose: "register" },
        });
        return undefined;
      }}
      onOpenAgreement={soon}
      onLogin={() => router.replace("/sample/login/email")}
    />
  );
}
