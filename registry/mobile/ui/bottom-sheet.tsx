import { type ReactNode, useEffect, useRef } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { CloseIcon } from "@/components/ui/icons";
import { cx } from "@/components/ui/lib";
import { move } from "@/components/ui/motion";
import { Overlay } from "@/components/ui/overlay";
import { PressLayer } from "@/components/ui/press-layer";
import { Text } from "@/components/ui/text";

type SheetAction = {
  /** 写具体动作，例如“查看 12 个结果” */
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export type BottomSheetProps = {
  visible: boolean;
  /** 点关闭、点遮罩、下拉和 Android 返回键都会调用 */
  onClose: () => void;
  title: string;
  /** 标题右边的文字操作，例如“重置”。传了就代替关闭按钮，这时下面只放一个主要按钮 */
  action?: { label: string; onPress: () => void; disabled?: boolean };
  primary?: SheetAction;
  secondary?: Omit<SheetAction, "loading">;
  /** 内容默认带左右边距和间隔；自己控制边距时关掉，例如通栏的列表和滚轮 */
  padded?: boolean;
  /** 内容自己会滚动时关掉，例如滚轮 */
  scrollable?: boolean;
  children: ReactNode;
  testID?: string;
};

/** 底部弹层 BottomSheet：放补充内容或少量选项。内容超过屏幕九成高时改用新页面 */
export function BottomSheet({ visible, onClose, ...panel }: BottomSheetProps) {
  return (
    <Overlay visible={visible} onDismiss={onClose} speed="slow" avoidKeyboard>
      {(progress) => <Panel {...panel} visible={visible} onClose={onClose} progress={progress} />}
    </Overlay>
  );
}

function Panel({
  visible,
  onClose,
  progress,
  title,
  action,
  primary,
  secondary,
  padded = true,
  scrollable = true,
  children,
  testID,
}: BottomSheetProps & { progress: SharedValue<number> }) {
  const insets = useSafeAreaInsets();
  const { height: screen } = useWindowDimensions();
  // 量出高度之前当作一整屏，先停在屏幕外面
  const height = useSharedValue(screen);
  const drag = useSharedValue(0);
  const latest = useRef(visible);
  useEffect(() => {
    latest.current = visible;
  }, [visible]);

  const release = () => {
    onClose();
    // 使用方可能先问一句“要离开吗”而没有关掉，这时回到原位
    requestAnimationFrame(() => {
      if (latest.current) drag.set(move(0));
    });
  };
  const pan = usePanGesture({
    activeOffsetY: [-10, 10],
    onUpdate: (event) => {
      "worklet";
      drag.set(Math.max(0, event.translationY));
    },
    onDeactivate: (event) => {
      "worklet";
      const far = event.translationY > height.get() / 3 || event.velocityY > 800;
      if (far && event.translationY > 0) scheduleOnRN(release);
      else drag.set(move(0));
    },
  });
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.get()) * height.get() + drag.get() }],
  }));

  const body = padded ? <View className="gap-4 px-4 pb-4 pt-2">{children}</View> : children;

  return (
    <View pointerEvents="box-none" className="flex-1 justify-end">
      <Animated.View
        onLayout={(event) => height.set(event.nativeEvent.layout.height)}
        style={[{ maxHeight: screen * 0.9 }, slide]}
        testID={testID}
      >
        <View className="shrink overflow-hidden rounded-t-ui-3xl bg-ui-bg-raised">
          <GestureDetector gesture={pan}>
            <View collapsable={false}>
              <View className="h-5 items-center justify-center">
                <View className="h-1 w-9 rounded-ui-full bg-ui-border-default" />
              </View>
              <View className="min-h-12 flex-row items-center pl-4 pr-1">
                <Text
                  accessibilityRole="header"
                  className="flex-1 text-ui-xl font-semibold text-ui-text-primary"
                >
                  {title}
                </Text>
                {action ? (
                  <TextAction {...action} />
                ) : (
                  <IconButton icon={CloseIcon} label="关闭" onPress={onClose} />
                )}
              </View>
            </View>
          </GestureDetector>
          {scrollable ? (
            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              style={{ flexGrow: 0, flexShrink: 1 }}
            >
              {body}
            </ScrollView>
          ) : (
            body
          )}
          {(primary || secondary) && (
            <View className="flex-row gap-3 px-4 py-3">
              {secondary && (
                <Button
                  variant="secondary"
                  label={secondary.label}
                  onPress={secondary.onPress}
                  disabled={secondary.disabled || primary?.loading}
                  className="flex-1"
                />
              )}
              {primary && (
                <Button
                  label={primary.label}
                  onPress={primary.onPress}
                  status={primary.loading ? "loading" : "idle"}
                  disabled={primary.disabled}
                  className="flex-1"
                />
              )}
            </View>
          )}
          <View style={{ height: insets.bottom }} />
        </View>
      </Animated.View>
    </View>
  );
}

/** 标题右边的文字操作：高 48，左右各留 12，比文字按钮窄，字也细一档 */
function TextAction({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View className="min-h-12 items-center justify-center px-3">
          <PressLayer pressed={pressed} className="rounded-ui-full" />
          <Text
            className={cx(
              "text-ui-lg font-medium",
              disabled ? "text-ui-text-disabled" : "text-ui-brand-text",
            )}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
