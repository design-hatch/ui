import { useEffect, useState } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { FloatingPanel } from "@/components/ui/parts/floating-panel";
import { cx, useColor } from "@/components/ui/lib";
import { usePresence } from "@/components/ui/motion";
import { Overlay } from "@/components/ui/overlay";
import { PopIn } from "@/components/ui/parts/pop-in";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";

/** 等待超过这么久才显示，单位毫秒。很快就好的不闪一下 */
const DELAY = 1000;

export type LoadingType = "inline" | "page" | "overlay";

export type LoadingProps = {
  /** inline 接在列表底部，page 占住整页的内容区，overlay 盖住整个屏幕、挡住操作 */
  type?: LoadingType;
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
  const [waited, setWaited] = useState(false);
  if (!visible && waited) setWaited(false);
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => setWaited(true), DELAY);
    return () => clearTimeout(timer);
  }, [visible]);

  const shown = visible && waited;
  if (type === "overlay") return <LoadingOverlay visible={shown} label={content.label} />;
  return visible && <LoadingArea type={type} shown={shown} {...content} />;
}

/** 列表底部和整页：一开始就占好位置，转圈出来时下面的内容不会跳 */
function LoadingArea({
  type,
  shown,
  label = "正在加载…",
  className,
}: {
  type: "inline" | "page";
  shown: boolean;
  label?: string;
  className?: string;
}) {
  const inline = type === "inline";
  const color = useColor(inline ? "text-secondary" : "border-selected");
  const { mounted, progress } = usePresence(shown);
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));
  return (
    <View
      accessibilityLiveRegion="polite"
      className={cx("items-center justify-center", inline ? "min-h-14" : "min-h-40", className)}
    >
      {mounted && (
        <Animated.View style={fade}>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={label}
            className={cx("items-center", inline ? "flex-row gap-2" : "gap-3")}
          >
            <Spinner size={inline ? 20 : 40} color={color} />
            <Text className="text-ui-md text-ui-text-secondary">{label}</Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

/** 遮挡操作：遮罩点了没有反应，Android 返回键也关不掉，等任务结束 */
function LoadingOverlay({ visible, label = "正在加载…" }: { visible: boolean; label?: string }) {
  const color = useColor("border-selected");
  return (
    <Overlay visible={visible}>
      {(progress) => (
        <View className="flex-1 items-center justify-center">
          <PopIn progress={progress}>
            <FloatingPanel rounded="rounded-ui-3xl" className="bg-ui-bg-raised">
              <View
                accessible
                accessibilityRole="progressbar"
                accessibilityLabel={label}
                className="min-h-32 w-32 items-center justify-center gap-3 p-3"
              >
                <Spinner size={40} color={color} />
                <Text className="text-center text-ui-md font-medium text-ui-text-primary">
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
