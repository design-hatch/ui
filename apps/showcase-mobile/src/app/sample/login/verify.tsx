import { useLocalSearchParams, useRouter } from "expo-router";
import { VerifyCodePage } from "../../../layouts/verify-code";
import { useNetwork } from "../../../sample-app/network";
import { useFinishLogin } from "../../../sample-app/session";

/** 注册和找回密码都要验证邮箱。通过以后，注册的直接登录，找回密码的去设新密码 */
export default function VerifyScreen() {
  const router = useRouter();
  const { email, purpose } = useLocalSearchParams<{
    email: string;
    purpose: "register" | "password";
  }>();
  const { request } = useNetwork();
  const finish = useFinishLogin();
  const registering = purpose === "register";
  return (
    <VerifyCodePage
      target={email}
      change={
        registering
          ? { label: "换一个邮箱", onPress: () => router.replace("/sample/login/register") }
          : undefined
      }
      onBack={router.back}
      // 验证码不检查，填什么都能过
      onSubmit={async () => {
        await request("verify-email");
        // “验证通过”停一下再走
        setTimeout(() => {
          if (registering) finish(true);
          else router.replace("/sample/login/new-password");
        }, 1000);
        return undefined;
      }}
      onResend={async () => {
        await request("resend-email");
        return undefined;
      }}
    />
  );
}
