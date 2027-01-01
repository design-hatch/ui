import { useRouter } from "expo-router";
import { PhoneLoginPage } from "../../../layouts/phone-login";
import { useNetwork } from "../../../sample-app/network";
import { useFinishLogin } from "../../../sample-app/session";
import { AREAS } from "../../../samples/account";
import { soon } from "../../../soon";

/** 手机号、邮箱和注册之间是互相换，不叠上去：点返回都回到选登录方式 */
export default function PhoneLoginScreen() {
  const router = useRouter();
  const { request } = useNetwork();
  const finish = useFinishLogin();
  return (
    <PhoneLoginPage
      areas={AREAS}
      initialForm={{ area: "+86", phone: "", code: "" }}
      // 选登录方式那一页要先同意才能进来
      initialAgreed
      onBack={router.back}
      onSendCode={async () => {
        await request("send-code");
        return undefined;
      }}
      // 验证码不检查，填什么都能过
      onSubmit={async () => {
        await request("login", 1500);
        finish();
        return undefined;
      }}
      onOpenAgreement={soon}
      onNoCode={() => router.push("/sample/help")}
      onUsePassword={() => router.replace("/sample/login/email")}
      onEmail={() => router.replace("/sample/login/email")}
    />
  );
}
