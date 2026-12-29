import { useNavigation, useRouter } from "expo-router";
import { Platform } from "react-native";
import { LoginMethodsPage } from "../../../layouts/login-methods";
import { AppleButton } from "../../../layouts/screens/account";
import { useNetwork } from "../../../sample-app/network";
import { useFinishLogin } from "../../../sample-app/session";
import { soon } from "../../../soon";

export default function LoginMethodsScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { request } = useNetwork();
  const finish = useFinishLogin();
  // 不会真的打开微信和 Apple 的登录，等一会儿就当作成功
  const visit = (name: string) => async () => {
    await request(name, 1500);
    finish();
    return undefined;
  };
  return (
    <LoginMethodsPage
      appName="示例应用"
      onClose={() => navigation.getParent()?.goBack()}
      onOpenAgreement={soon}
      onPhone={() => router.push("/sample/login/phone")}
      onWechat={visit("wechat")}
      onEmail={() => router.push("/sample/login/email")}
      onApple={visit("apple")}
      AppleButton={Platform.OS === "ios" ? AppleButton : undefined}
    />
  );
}
