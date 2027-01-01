import { VariableContextProvider } from "nativewind";
import { type ReactNode, useState } from "react";
import { type ImageSourcePropType, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type CropArea, CropFrame } from "@ui/mobile-soft/crop-frame";
import { useColor } from "@ui/mobile-soft/lib";
import { toast } from "@ui/mobile-soft/toast";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { ToolsActionBar } from "../components/action-bars";
import { RotateCcwSquareIcon, Undo2Icon } from "../sample-icons";
import { attempt, type Outcome } from "./attempt";

/** 顶部栏和底部操作栏的高度，不算安全区 */
const TOP_BAR = 56;
const BOTTOM_BAR = 64;

/** 设计稿“设置_裁剪头像”：框不动，拖动和缩放下面的照片。状态栏的白字由外面设 */
export function CropAvatarPage({
  image,
  imageSize,
  onBack,
  onRotate,
  onUse,
}: {
  image: ImageSourcePropType;
  /** 原图的宽和高，单位是像素 */
  imageSize: { width: number; height: number };
  onBack: () => void;
  /** 把照片向左转 90 度，转好以后从 image 和 imageSize 传回来 */
  onRotate: () => void;
  /** 按这个范围裁好、开始上传。成功以后由外面离开这一页 */
  onUse: (area: CropArea) => Outcome;
}) {
  const insets = useSafeAreaInsets();
  const [area, setArea] = useState<CropArea>();
  const [busy, setBusy] = useState(false);
  // 换一个 key，照片就回到刚打开时的位置和大小
  const [round, setRound] = useState(0);
  const use = async () => {
    if (!area || busy) return;
    setBusy(true);
    const reason = await attempt(() => onUse(area), "没有裁剪成功，请重试");
    if (reason === undefined) return;
    setBusy(false);
    toast.error(reason);
  };

  return (
    <View className="flex-1 bg-soft-bg-media">
      <CropFrame
        key={round}
        image={image}
        imageSize={imageSize}
        onCropChange={setArea}
        insets={{ top: insets.top + TOP_BAR, bottom: insets.bottom + BOTTOM_BAR }}
        className="flex-1"
      />
      <TopBar
        surface="media"
        align="center"
        title="裁剪头像"
        leading={<TopBarBack onPress={onBack} />}
        className="absolute inset-x-0 top-0"
      />
      <OnMedia>
        <ToolsActionBar
          items={[
            { icon: RotateCcwSquareIcon, label: "旋转", onPress: onRotate, disabled: busy },
            {
              icon: Undo2Icon,
              label: "还原",
              onPress: () => setRound((now) => now + 1),
              disabled: busy,
            },
          ]}
          primary={{
            label: busy ? "正在处理" : "用这张",
            status: busy ? "loading" : "idle",
            onPress: use,
          }}
          className="absolute inset-x-0 bottom-0"
        />
      </OnMedia>
    </View>
  );
}

/** 画面一直是深色的，浅色主题下操作栏的字也要用白的，按下时变亮而不是变暗 */
function OnMedia({ children }: { children: ReactNode }) {
  return (
    <VariableContextProvider
      value={{
        "--color-soft-text-primary": useColor("text-on-media"),
        "--color-soft-bg-pressed": "#ffffff1e",
      }}
    >
      {children}
    </VariableContextProvider>
  );
}
