import { Overlay } from "@ui/base-native/overlay";
import { View } from "react-native";
import { type SharedValue, useAnimatedReaction } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { type IconComponent, useColor } from "@ui/mobile-soft/lib";
import { motion } from "@ui/mobile-soft/motion";
import { PopIn } from "@ui/mobile-soft/pop-in";
import { Text } from "@ui/mobile-soft/text";
import { WIDEST } from "@ui/mobile-soft/use-sides";

export type PermissionNoticeProps = {
  /** 用户在系统授权框里选完以后改成 false，不管有没有允许 */
  visible: boolean;
  /**
   * 完全显示出来以后调用，在这里申请权限。
   * 不要在改 visible 的同时申请：系统授权框一弹出，Android 就停止更新应用的画面，提示条会显示不出来
   */
  onShown: () => void;
  icon: IconComponent;
  /** 例如“位置权限使用说明” */
  title: string;
  /** 用来做什么，不允许会怎样 */
  description: string;
  testID?: string;
};

/**
 * 权限提示条 PermissionNotice：只用于 Android。系统授权框里没有用途说明，用它在状态栏下方同时说明。
 * iOS 申请前用 PermissionSheet
 */
export function PermissionNotice({ visible, ...notice }: PermissionNoticeProps) {
  return (
    // 说明时不响应点按和返回键，等用户在系统授权框里选
    <Overlay visible={visible} motion={motion}>
      {(progress) => <Notice {...notice} progress={progress} />}
    </Overlay>
  );
}

function Notice({
  onShown,
  icon: Icon,
  title,
  description,
  progress,
  testID,
}: Omit<PermissionNoticeProps, "visible"> & { progress: SharedValue<number> }) {
  const insets = useSafeAreaInsets();
  const iconColor = useColor("brand-text");
  useAnimatedReaction(
    () => progress.get() === 1,
    (shown, before) => {
      if (shown && !before) scheduleOnRN(onShown);
    },
  );

  return (
    <View className="absolute inset-x-0 items-center px-4" style={{ top: insets.top + 8 }}>
      <PopIn progress={progress} style={{ width: "100%", maxWidth: WIDEST - 32 }}>
        <View
          accessible
          accessibilityLabel={`${title}，${description}`}
          accessibilityLiveRegion="polite"
          testID={testID}
          className="flex-row gap-3 rounded-soft-2xl bg-soft-bg-raised p-4 shadow-soft-lg"
        >
          <View className="h-10 w-10 items-center justify-center rounded-soft-lg bg-soft-brand-muted">
            <Icon size={20} color={iconColor} />
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="text-soft-lg font-soft-semibold text-soft-text-primary">{title}</Text>
            <Text className="text-soft-sm text-soft-text-secondary">{description}</Text>
          </View>
        </View>
      </PopIn>
    </View>
  );
}
