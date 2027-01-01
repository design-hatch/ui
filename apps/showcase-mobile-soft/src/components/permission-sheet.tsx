import { useRef } from "react";
import { Platform, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { Button } from "@ui/mobile-soft/button";
import { cx, type IconComponent, useColor } from "@ui/mobile-soft/lib";
import { Sheet } from "@ui/mobile-soft/sheet";
import { Text } from "@ui/mobile-soft/text";

export type PermissionSheetProps = {
  visible: boolean;
  /** 收起。点按钮、点遮罩、下拉和 Android 返回键都会调用；iOS 上申请前只有点“继续”才会 */
  onClose: () => void;
  icon: IconComponent;
  /** 申请前写要做什么、需要什么权限；已拒绝写哪个权限关着 */
  title: string;
  description: string;
  testID?: string;
} & (
  | {
      /** 申请前 */
      state?: "before";
      /** 点“继续”、弹层收完以后调用，必须在这里弹出系统授权框 */
      onContinue: () => void;
    }
  | {
      /** 已拒绝：系统不会再弹授权框，只能去系统设置里打开 */
      state: "denied";
      /** 弹层收完以后调用 */
      onOpenSettings: () => void;
      /** 不给权限也能用的办法，例如“选择城市”。弹层收完以后调用 */
      fallback?: { label: string; onPress: () => void };
    }
);

/**
 * 权限说明 PermissionSheet：用到功能时，先说清用途再申请权限；被拒绝以后引导去系统设置。
 * Android 申请前不用它，直接弹系统授权框，同时显示 PermissionNotice
 */
export function PermissionSheet(props: PermissionSheetProps) {
  const { visible, onClose, icon: Icon, title, description, testID } = props;
  const denied = props.state === "denied";
  const iconColor = useColor(denied ? "text-secondary" : "brand-text");
  // iOS 审核要求看完说明一定会弹出系统授权框，不能让人在这一步退出，所以点遮罩、下拉都不收起
  const locked = !denied && Platform.OS === "ios";
  // 等弹层收完再执行：接着弹的系统授权框、系统设置不会自己排队
  const chosen = useRef<(() => void) | null>(null);
  const choose = (run: () => void) => {
    // 正在收起时又点了一次，只算第一次
    if (chosen.current) return;
    chosen.current = run;
    onClose();
  };

  return (
    <Sheet
      visible={visible}
      onClose={() => {
        if (!locked) onClose();
      }}
      draggable={!locked}
      testID={testID}
      onClosed={() => {
        const run = chosen.current;
        chosen.current = null;
        run?.();
      }}
    >
      {(pan) => (
        <GestureDetector gesture={pan}>
          <View collapsable={false} className="items-center gap-6 px-4 pb-3 pt-8">
            <View
              className={cx(
                "h-16 w-16 items-center justify-center rounded-soft-full",
                denied ? "bg-soft-bg-sunken" : "bg-soft-brand-muted",
              )}
            >
              <Icon size={32} color={iconColor} />
            </View>
            <View className="w-full gap-2 px-4">
              <Text
                accessibilityRole="header"
                className="text-center text-soft-xl font-soft-semibold text-soft-text-primary"
              >
                {title}
              </Text>
              <Text className="text-center text-soft-md text-soft-text-secondary">
                {description}
              </Text>
            </View>
            <View className="w-full flex-row gap-3">
              {props.state === "denied" ? (
                <>
                  {props.fallback && (
                    <Button
                      variant="secondary"
                      label={props.fallback.label}
                      onPress={() => props.fallback && choose(props.fallback.onPress)}
                      className="flex-1"
                    />
                  )}
                  <Button
                    label="去设置"
                    onPress={() => choose(props.onOpenSettings)}
                    className="flex-1"
                  />
                </>
              ) : (
                <Button label="继续" onPress={() => choose(props.onContinue)} className="flex-1" />
              )}
            </View>
          </View>
        </GestureDetector>
      )}
    </Sheet>
  );
}
