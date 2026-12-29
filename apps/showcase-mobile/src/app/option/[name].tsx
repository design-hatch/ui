import { useLocalSearchParams, useRouter } from "expo-router";
import { CloudAlertIcon, HourglassIcon, UserIcon, WifiOffIcon } from "@/components/ui/icons";
import { SettingsChoicePage } from "../../layouts/settings-choice";
import { NETWORKS, setNetworkChoice, useNetworkChoice } from "../../sample-app/network";
import { setStartChoice, STARTS, useStartChoice } from "../../sample-app/session";
import { SmartphoneIcon, UserRoundXIcon, WifiIcon } from "../../sample-icons";

const START_OPTIONS = [
  { value: "first", label: STARTS.first, icon: SmartphoneIcon },
  { value: "guest", label: STARTS.guest, icon: UserRoundXIcon },
  { value: "member", label: STARTS.member, icon: UserIcon },
] as const;

const NETWORK_OPTIONS = [
  { value: "normal", label: NETWORKS.normal, icon: WifiIcon },
  { value: "slow", label: NETWORKS.slow, icon: HourglassIcon },
  { value: "offline", label: NETWORKS.offline, icon: WifiOffIcon },
  { value: "error", label: NETWORKS.error, icon: CloudAlertIcon },
] as const;

/** 示例应用打开时的样子，从入口页点进来选 */
export default function OptionScreen() {
  const { back } = useRouter();
  const { name } = useLocalSearchParams<{ name: "start" | "network" }>();
  const start = useStartChoice();
  const network = useNetworkChoice();
  return name === "start" ? (
    <SettingsChoicePage
      title="从哪开始"
      note="登录时手机号、验证码和密码随便填，格式对就能过。不会真的发送，也不会保存。"
      options={START_OPTIONS}
      value={start}
      onChange={setStartChoice}
      onBack={back}
    />
  ) : (
    <SettingsChoicePage
      title="网络情形"
      note="慢：每件事要多等几秒。断网：首页还看得到上次的内容，别的都打不开，同一处重试两次就连上。出错：每件事第一次都不成功，再试一次就好。"
      options={NETWORK_OPTIONS}
      value={network}
      onChange={setNetworkChoice}
      onBack={back}
    />
  );
}
