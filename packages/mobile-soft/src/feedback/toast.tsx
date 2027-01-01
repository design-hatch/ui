import { toast as baseToast, type ToastItem, Toasts } from "@ui/base-native/toast";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { cx, useColor } from "../common/lib";
import { motion } from "../common/motion";
import { Text } from "../common/text";
import { FloatingPanel } from "../parts/floating-panel";
import { Spinner } from "./spinner";
import { StatusIcon } from "./status-icon";

export type { ToastTask, ToastType } from "@ui/base-native/toast";

/**
 * 在任意页面触发轻提示，应用最外层要放一个 <Toaster />。
 * 只说明结果，一行放下，最多 18 个字；必须处理的事情不要用它。
 * 底部弹层、对话框这些开着时会盖住它，看不见：先关掉它们再触发，或者把结果写在弹层里面
 */
export const toast = baseToast;

/** 轻提示显示的地方，放在应用最外层、SafeAreaProvider 里面的最后，整个应用只放一个 */
export function Toaster() {
  const { bottom } = useSafeAreaInsets();
  return (
    // 底部标签栏和操作栏高 72，再往上留 24
    <Toasts motion={motion} rest={bottom + 96} side={16} clear={24} bottom={bottom}>
      {(item, progress) => <Pill item={item} progress={progress} />}
    </Toasts>
  );
}

type PillProps = {
  /** 要显示的那一条 */
  item: ToastItem;
  /** 出现的进度：0 是没出现，1 是完全出现 */
  progress: SharedValue<number>;
};

function Pill({ item, progress }: PillProps) {
  const spinnerColor = useColor("border-selected");
  const rise = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: (1 - progress.get()) * 8 }],
  }));
  return (
    <Animated.View
      style={[{ position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center" }, rise]}
    >
      <FloatingPanel
        rounded="rounded-soft-full"
        className={cx(
          "min-h-12 flex-row items-center gap-2 bg-soft-bg-raised py-3",
          item.type === "text" ? "px-6" : "pl-3 pr-5",
        )}
      >
        {item.type === "loading" ? (
          <Spinner size={24} color={spinnerColor} />
        ) : (
          item.type !== "text" && <StatusIcon tone={item.type} size={24} />
        )}
        <Text className="shrink text-soft-md font-soft-medium text-soft-text-primary">
          {item.message}
        </Text>
      </FloatingPanel>
    </Animated.View>
  );
}
