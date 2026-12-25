import { startTransition, useEffect, useState } from "react";
import { type AccessibilityActionEvent, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { haptic } from "@/components/ui/haptics";
import { cx } from "@/components/ui/lib";
import { move, usePresence } from "@/components/ui/motion";
import { PopIn } from "@/components/ui/pop-in";
import { Text } from "@/components/ui/text";

/** 字母上下各留的空 */
const PADDING = 8;
/** 放大的字母的直径 */
const BUBBLE = 56;

export type IndexBarProps = {
  /** 只列出有内容的字母，不是字母开头的归到“#” */
  letters: readonly string[];
  /** 列表现在滚到了哪一组 */
  value?: string;
  /** 按到或者拖到另一个字母时调用，列表马上跳到那一组 */
  onValueChange?: (letter: string) => void;
  testID?: string;
};

/**
 * 索引条 IndexBar：放在按首字母分组的长列表右边，按住上下拖。
 * 和列表放在同一个容器里、写在列表后面，会自己贴在右边居中；列表的内容右边留 32
 */
export function IndexBar({ letters, value, onValueChange, testID }: IndexBarProps) {
  const count = letters.length;
  const [dragging, setDragging] = useState(false);
  // 拖动时以手指为准，列表跟上来要一点时间
  const [picked, setPicked] = useState(value);
  const current = dragging ? picked : value;

  const height = useSharedValue(0);
  const index = useSharedValue(-1);
  const pick = (next: number) => {
    const letter = letters[next];
    if (letter === undefined) return;
    setPicked(letter);
    setDragging(true);
    // 字母先跟上手指，使用方重新渲染整张列表的事往后放，不拖慢字母
    if (letter !== value) startTransition(() => onValueChange?.(letter));
  };
  // 和上面排在一起，免得松手时先闪回原来的字母
  const release = () => startTransition(() => setDragging(false));
  const follow = (y: number) => {
    "worklet";
    const each = (height.get() - PADDING * 2) / count;
    const next = Math.min(count - 1, Math.max(0, Math.floor((y - PADDING) / each)));
    if (next === index.get()) return;
    if (index.get() >= 0) scheduleOnRN(haptic, "tick");
    index.set(next);
    scheduleOnRN(pick, next);
  };
  const pan = usePanGesture({
    enabled: count > 0,
    // 一按下就算，不等手指移动，也不让外面的滚动抢走
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      index.set(-1);
      follow(event.y);
    },
    onUpdate: (event) => {
      "worklet";
      follow(event.y);
    },
    onFinalize: () => {
      "worklet";
      scheduleOnRN(release);
    },
  });

  // 读屏上下轻扫，一次换一个字母
  const step = ({ nativeEvent }: AccessibilityActionEvent) => {
    const at = value === undefined ? -1 : letters.indexOf(value);
    const next = letters[at + (nativeEvent.actionName === "increment" ? 1 : -1)];
    if (next !== undefined) onValueChange?.(next);
  };

  return (
    <View pointerEvents="box-none" className="absolute inset-y-0 right-0 justify-center">
      <GestureDetector gesture={pan}>
        <View
          collapsable={false}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="字母索引"
          accessibilityValue={{ text: value }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={step}
          onLayout={(event) => height.set(event.nativeEvent.layout.height)}
          testID={testID}
          // 索引条宽 24、离右边 4，点按区域往左扩大到 48
          className="max-h-full w-12 items-end pr-1"
        >
          <View
            collapsable={false}
            style={{ paddingVertical: PADDING }}
            className={cx(
              "w-6 shrink items-center rounded-ui-full transition-colors duration-100",
              dragging ? "bg-ui-bg-sunken" : "bg-transparent",
            )}
          >
            {letters.map((letter) => (
              <IndexLetter key={letter} letter={letter} active={letter === current} />
            ))}
          </View>
          <Bubble
            letter={dragging ? picked : undefined}
            at={picked === undefined ? 0 : letters.indexOf(picked)}
            count={count}
          />
        </View>
      </GestureDetector>
    </View>
  );
}

/** 索引条里的一个字母 IndexLetter。屏幕矮、放不下时一起变矮 */
export function IndexLetter({ letter, active = false }: { letter: string; active?: boolean }) {
  return (
    <View className="h-4.5 w-6 shrink items-center justify-center">
      <View
        collapsable={false}
        className={cx(
          "h-4.5 w-4.5 items-center justify-center rounded-ui-full transition-colors duration-100",
          active ? "bg-ui-brand-solid" : "bg-transparent",
        )}
      >
        <Text
          className={cx(
            "text-ui-2xs",
            active ? "font-semibold text-ui-brand-on-solid" : "font-medium text-ui-text-secondary",
          )}
        >
          {letter}
        </Text>
      </View>
    </View>
  );
}

/** 拖动时在旁边放大显示的字母，跟着上下移 */
function Bubble({ letter, at, count }: { letter?: string; at: number; count: number }) {
  const visible = letter !== undefined;
  const { mounted, progress } = usePresence(visible);
  const [shown, setShown] = useState(letter);
  if (visible && shown !== letter) setShown(letter);

  // 字母中心在整条里的位置，从 0 到 1
  const center = useSharedValue(0);
  const target = (at + 0.5) / count;
  useEffect(() => {
    // 刚出现时直接到位，不从别处滑过来
    center.set(progress.get() === 0 ? target : move(target, "fast"));
  }, [target, center, progress]);
  const follow = useAnimatedStyle(() => ({ top: `${center.get() * 100}%` }));

  return (
    mounted && (
      <View
        pointerEvents="none"
        style={{ position: "absolute", top: PADDING, bottom: PADDING, right: 44 }}
      >
        <Animated.View style={[{ position: "absolute", right: 0 }, follow]}>
          <PopIn progress={progress} style={{ marginTop: -BUBBLE / 2 }}>
            <View className="h-14 w-14 items-center justify-center rounded-ui-full bg-ui-brand-solid shadow-ui-lg">
              <Text className="text-ui-3xl font-semibold text-ui-brand-on-solid">{shown}</Text>
            </View>
          </PopIn>
        </Animated.View>
      </View>
    )
  );
}
