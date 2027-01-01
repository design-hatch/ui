import { useRouter } from "expo-router";
import { WechatLogo } from "../../../components/social-logo";
import { AccountSecurityPage } from "../../../layouts/account-security";
import { useNetwork } from "../../../sample-app/network";
import { useSession } from "../../../sample-app/session";
import { soon } from "../../../soon";

export default function SecurityScreen() {
  const router = useRouter();
  const { account, update } = useSession();
  const { request } = useNetwork();
  const change = (wechat: boolean) => async () => {
    await request("bind-wechat", 1000);
    update(() => ({ wechat }));
    return undefined;
  };
  return (
    <AccountSecurityPage
      security={{
        phone: "138****5678",
        hasPassword: true,
        socials: [{ id: "wechat", name: "微信", logo: WechatLogo, bound: account.wechat }],
        devices: 3,
      }}
      onBack={router.back}
      onOpen={(entry) => (entry === "delete" ? router.push("/sample/settings/delete") : soon())}
      onBind={change(true)}
      onUnbind={change(false)}
    />
  );
}
