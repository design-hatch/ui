import { type ReactNode, useState } from "react";
import { View } from "react-native";
import { PageState } from "@ui/mobile-soft/page-state";
import { StateArea } from "@ui/mobile-soft/state-area";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { CheckIcon, HourglassIcon, LockIcon } from "@ui/mobile-soft/icons";
import { Button } from "@ui/mobile-soft/button";
import { FileXIcon, StarIcon } from "../sample-icons";
import { resultLook } from "./result-look";

/** 顶部栏一直留着，随时能返回 */
function Frame({
  title,
  onBack,
  children,
}: {
  title: string;
  onBack: () => void;
  children: ReactNode;
}) {
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar title={title} leading={<TopBarBack onPress={onBack} />} />
      <StateArea>{children}</StateArea>
    </View>
  );
}

/** 设计稿“状态_空状态”：先说这里会放什么，再给一个按钮去做第一步 */
export function EmptySavedPage({ onBack, onBrowse }: { onBack: () => void; onBrowse: () => void }) {
  return (
    <Frame title="我的收藏" onBack={onBack}>
      <PageState
        icon={StarIcon}
        title="还没有收藏"
        message="看到喜欢的内容，点星星就会放到这里。"
        actions={<Button label="去看看" onPress={onBrowse} />}
      />
    </Frame>
  );
}

/** 设计稿“状态_内容已删除”：从分享链接、收藏或通知点进来，内容却没了 */
export function ActivityDeletedPage({
  onBack,
  onBrowse,
}: {
  onBack: () => void;
  onBrowse: () => void;
}) {
  return (
    <Frame title="活动详情" onBack={onBack}>
      <PageState
        tone="neutral"
        icon={FileXIcon}
        title="内容已经删除"
        message="看不到这个活动了，去看看别的吧。"
        actions={<Button label="看其他活动" onPress={onBrowse} />}
      />
    </Frame>
  );
}

const APPLY = {
  idle: "申请查看",
  loading: "正在申请",
  done: "已申请",
  failed: "没成功，点这里重试",
} as const;

/** 设计稿“状态_没有权限”：说明为什么看不到、找谁能看到 */
export function AlbumForbiddenPage({
  onBack,
  onApply,
}: {
  onBack: () => void;
  /** 返回 false 是没申请成功 */
  onApply: () => Promise<boolean>;
}) {
  const [status, setStatus] = useState<keyof typeof APPLY>("idle");
  const apply = async () => {
    setStatus("loading");
    setStatus((await onApply()) ? "done" : "failed");
  };
  return (
    <Frame title="共享相册" onBack={onBack}>
      <PageState
        tone="neutral"
        icon={LockIcon}
        title="这个相册没有共享给你"
        message="可以向小林申请，通过后会通知你。"
        actions={
          <>
            <Button
              label={APPLY[status]}
              // 申请过了没有可做的，变灰留在原处
              {...(status === "done" ? { icon: CheckIcon, disabled: true } : resultLook(status))}
              onPress={apply}
            />
            <Button variant="ghost" label="返回" onPress={onBack} />
          </>
        }
      />
    </Frame>
  );
}

/** 设计稿“状态_处理中”：要等 10 秒以上的事用它。可以放心离开，做完以后发通知 */
export function AlbumExportPage({
  onBack,
  onRefresh,
}: {
  onBack: () => void;
  /** 查一下还要几分钟，参数是上次查到的 */
  onRefresh: (minutes: number) => number;
}) {
  const [minutes, setMinutes] = useState(5);
  return (
    <Frame title="导出相册" onBack={onBack}>
      <PageState
        icon={HourglassIcon}
        title="正在打包 48 张照片"
        message={`大约 ${minutes} 分钟，做好以后会通知你。`}
        actions={
          <>
            <Button label="知道了" onPress={onBack} />
            <Button
              variant="ghost"
              label="刷新进度"
              onPress={() => setMinutes(onRefresh(minutes))}
            />
          </>
        }
      />
    </Frame>
  );
}
