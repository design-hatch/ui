import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ImageIcon } from "@ui/mobile-soft/icons";
import { PageState } from "@ui/mobile-soft/page-state";
import { ScanFrame, type ScanFrameState } from "../components/scan-frame";
import { ScanTool } from "../components/scan-tool";
import { StateArea } from "@ui/mobile-soft/state-area";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { Button } from "@ui/mobile-soft/button";
import { CameraOffIcon, FlashlightIcon } from "../sample-icons";

export type ScanPageProps = {
  /** 相机画面，铺满父级。识别也由外面做，结果写进 state */
  camera: ReactNode;
  /** 识别到了就停住相机，改成 detected，再打开结果。识别不了时相机继续扫 */
  state: ScanFrameState;
  /** 光线暗，提示打开手电筒 */
  dark?: boolean;
  torch: boolean;
  onTorchChange: (on: boolean) => void;
  onPickImage: () => void;
  onBack: () => void;
};

/** 设计稿“扫码”：扫描中、已识别、无法识别。画面铺到屏幕最上边，状态栏要用白字 */
export function ScanPage({
  camera,
  state,
  dark = false,
  torch,
  onTorchChange,
  onPickImage,
  onBack,
}: ScanPageProps) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-soft-bg-media">
      <View className="absolute inset-0">{camera}</View>
      <ScanFrame
        state={state}
        hint={
          state === "scanning" && dark && !torch ? "光线有点暗，可以打开下面的手电筒" : undefined
        }
      />
      <TopBar
        surface="media"
        align="center"
        title="扫一扫"
        leading={<TopBarBack onPress={onBack} />}
      />
      {/* 中间留给相机，例如点一下对焦 */}
      <View pointerEvents="none" className="flex-1" />
      <View
        pointerEvents="box-none"
        className="flex-row justify-center gap-16 px-4 pt-3"
        style={{ paddingBottom: insets.bottom + 32 }}
      >
        <ScanTool
          icon={FlashlightIcon}
          label="手电筒"
          on={torch}
          onPress={() => onTorchChange(!torch)}
        />
        <ScanTool icon={ImageIcon} label="相册" onPress={onPickImage} />
      </View>
    </View>
  );
}

export type ScanForbiddenPageProps = {
  onOpenSettings: () => void;
  onPickImage: () => void;
  onBack: () => void;
};

/** 设计稿“扫码 · 没有相机权限”：没有画面可看，换成普通页面，还能从相册选图 */
export function ScanForbiddenPage({ onOpenSettings, onPickImage, onBack }: ScanForbiddenPageProps) {
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar title="扫一扫" leading={<TopBarBack onPress={onBack} />} />
      <StateArea>
        <PageState
          tone="neutral"
          icon={CameraOffIcon}
          title="需要相机权限"
          message="打开相机后才能扫码，画面不会被保存。"
          actions={
            <>
              <Button label="去设置" onPress={onOpenSettings} />
              <Button variant="ghost" label="从相册选图" onPress={onPickImage} />
            </>
          }
        />
      </StateArea>
    </View>
  );
}
