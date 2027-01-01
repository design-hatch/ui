import { View } from "react-native";
import { PageState } from "@ui/mobile-soft/page-state";
import { StateArea } from "@ui/mobile-soft/state-area";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { CloudAlertIcon, WifiOffIcon } from "@ui/mobile-soft/icons";
import { Button } from "@ui/mobile-soft/button";
import { resultLook } from "./result-look";
import { RETRY, useRetry } from "./use-retry";

type LoadFailedProps = {
  /** 没有网络；不传就是服务那边出错 */
  offline?: boolean;
  /** 成功以后由外面换成内容；返回 false 是又没成功 */
  onRetry: () => Promise<boolean>;
};

/** 设计稿“状态”：断网、加载失败。只有内容的位置，顶部栏由页面自己留着 */
export function LoadFailed({ offline = false, onRetry }: LoadFailedProps) {
  const { status, retry } = useRetry(onRetry);
  return (
    <StateArea>
      <PageState
        {...(offline
          ? {
              tone: "neutral" as const,
              icon: WifiOffIcon,
              title: "网络已断开",
              message: "检查一下网络，恢复后会自动加载。",
            }
          : {
              tone: "neutral" as const,
              icon: CloudAlertIcon,
              title: "内容没有加载出来",
              message: "可能是服务繁忙，请稍后重试。",
            })}
        actions={<Button label={RETRY[status]} {...resultLook(status)} onPress={retry} />}
      />
    </StateArea>
  );
}

/** 带顶部栏的一整页，随时能返回。加载失败时先自动重试一次，还不行再显示 */
export function LoadFailedPage({
  title,
  onBack,
  ...props
}: LoadFailedProps & {
  title: string;
  /** 和列表并排时不传，没有返回 */
  onBack?: () => void;
}) {
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar title={title} leading={onBack && <TopBarBack onPress={onBack} />} />
      <LoadFailed {...props} />
    </View>
  );
}
