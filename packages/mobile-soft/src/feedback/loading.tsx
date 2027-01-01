import { useDelayed } from "@ui/base-native/delayed";
import { View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { FloatingPanel } from "../parts/floating-panel";
import { cx, useColor } from "../common/lib";
import { usePresence } from "../common/motion";
import { Overlay } from "../common/overlay";
import { PopIn } from "../common/pop-in";
import { Spinner } from "./spinner";
import { Text } from "../common/text";

/** 等待超过这么久才显示，单位毫秒。很快就好的不闪一下 */
const DELAY = 1000;

/**
 * 加载放在哪里，决定占多大地方、挡不挡操作
 *
 * - `inline`：接在列表底部的一行，不挡操作，默认
 * - `page`：占住整页的内容区，整页首次加载时用
 * - `overlay`：盖住整个屏幕，挡住操作，等任务结束
 */
export type LoadingType = "inline" | "page" | "overlay";

export type LoadingProps = {
  /** 加载放在哪里，默认 inline */
  type?: LoadingType;
  /** 是不是正在加载，默认是。超过 1 秒才真的显示出来 */
  visible?: boolean;
  /** 写正在做什么，例如“正在提交…” */
  label?: string;
  /** 只用来排布，例如 flex-1；overlay 不用 */
  className?: string;
};

/**
 * 加载 Loading：不知道进度时用，超过 1 秒才显示。整页首次加载优先用骨架屏。
 * overlay 在显示出来以前挡不住操作，触发它的按钮要自己先禁用
 */
export function Loading({ type = "inline", visible = true, ...content }: LoadingProps) {
  const shown = useDelayed(visible, DELAY);
  if (type === "overlay") return <LoadingOverlay visible={shown} label={content.label} />;
  return visible && <LoadingArea type={type} shown={shown} {...content} />;
}

type LoadingAreaProps = {
  /** 接在列表底部，还是占住整页的内容区 */
  type: Exclude<LoadingType, "overlay">;
  /** 转圈和文字要不要显示。位置一直占着 */
  shown: boolean;
  /** 写正在做什么，默认“正在加载…” */
  label?: string;
  /** 只用来排布，例如 flex-1 */
  className?: string;
};

/** 列表底部和整页：一开始就占好位置，转圈出来时下面的内容不会跳 */
function LoadingArea({ type, shown, label = "正在加载…", className }: LoadingAreaProps) {
  const inline = type === "inline";
  const color = useColor(inline ? "text-secondary" : "border-selected");
  const { mounted, progress } = usePresence(shown);
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));
  return (
    <View
      className={cx("items-center justify-center", inline ? "min-h-14" : "min-h-40", className)}
    >
      {mounted && (
        <Animated.View style={fade}>
          <View className={cx("items-center", inline ? "flex-row gap-2" : "gap-3")}>
            <Spinner size={inline ? 20 : 40} color={color} />
            <Text className="text-soft-md text-soft-text-secondary">{label}</Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

type LoadingOverlayProps = {
  /** 现在要不要盖住屏幕 */
  visible: boolean;
  /** 写正在做什么，默认“正在加载…” */
  label?: string;
};

/** 遮挡操作：遮罩点了没有反应，Android 返回键也关不掉，等任务结束 */
function LoadingOverlay({ visible, label = "正在加载…" }: LoadingOverlayProps) {
  const color = useColor("border-selected");
  return (
    <Overlay visible={visible}>
      {(progress) => (
        <View className="flex-1 items-center justify-center">
          <PopIn progress={progress}>
            <FloatingPanel rounded="rounded-soft-3xl" className="bg-soft-bg-raised">
              <View className="min-h-32 w-32 items-center justify-center gap-3 p-3">
                <Spinner size={40} color={color} />
                <Text className="text-center text-soft-md font-soft-medium text-soft-text-primary">
                  {label}
                </Text>
              </View>
            </FloatingPanel>
          </PopIn>
        </View>
      )}
    </Overlay>
  );
}
