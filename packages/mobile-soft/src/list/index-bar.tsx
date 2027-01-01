import { useEffect, useState } from "react";
import { View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { haptic } from "@ui/base-native/haptics";
import { useIndexBar } from "@ui/base-native/index-bar";
import { FadeLayer } from "../common/fade-layer";
import { cx } from "../common/lib";
import { move, usePresence } from "../common/motion";
import { PopIn } from "../common/pop-in";
import { Text } from "../common/text";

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
  /** 一开始就显示成按住的样子，放大的字母也在，用来告诉用户这里能拖。碰一下它就恢复 */
  defaultDragging?: boolean;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/**
 * 索引条 IndexBar：放在按首字母分组的长列表右边，按住上下拖。
 * 和列表放在同一个容器里、写在列表后面，会自己贴在右边居中；列表的内容右边留 32
 */
export function IndexBar({
  letters,
  value,
  onValueChange,
  defaultDragging = false,
  testID,
}: IndexBarProps) {
  const { gesture, bar, dragging, picked, current } = useIndexBar({
    letters,
    value,
    onValueChange,
    onTick: () => haptic("tick"),
    padding: PADDING,
    defaultDragging,
  });

  return (
    <View pointerEvents="box-none" className="absolute inset-y-0 right-0 justify-center">
      <GestureDetector gesture={gesture}>
        <View
          {...bar}
          testID={testID}
          // 索引条宽 24、离右边 4，点按区域往左扩大到 48
          className="max-h-full w-12 items-end pr-1"
        >
          <View style={{ paddingVertical: PADDING }} className="w-6 shrink items-center">
            <FadeLayer visible={dragging} className="rounded-soft-full bg-soft-bg-sunken" />
            {letters.map((letter) => (
              <IndexLetter key={letter} letter={letter} active={letter === current} />
            ))}
          </View>
          <Bubble
            letter={dragging ? picked : undefined}
            at={picked === undefined ? 0 : letters.indexOf(picked)}
            count={letters.length}
          />
        </View>
      </GestureDetector>
    </View>
  );
}

export type IndexLetterProps = {
  /** 显示的字母，或者“#” */
  letter: string;
  /** 是不是当前的字母，默认不是 */
  active?: boolean;
};

/** 索引条里的一个字母 IndexLetter。屏幕矮、放不下时一起变矮 */
export function IndexLetter({ letter, active = false }: IndexLetterProps) {
  return (
    <View className="h-4.5 w-6 shrink items-center justify-center">
      <View className="h-4.5 w-4.5 items-center justify-center">
        <FadeLayer visible={active} className="rounded-soft-full bg-soft-brand-solid" />
        <Text
          className={cx(
            "text-soft-2xs",
            active
              ? "font-soft-semibold text-soft-brand-on-solid"
              : "font-soft-medium text-soft-text-secondary",
          )}
        >
          {letter}
        </Text>
      </View>
    </View>
  );
}

type BubbleProps = {
  /** 放大显示的字母，没有时不画 */
  letter?: string;
  /** 它是第几个字母，用来算停在哪里 */
  at: number;
  /** 一共几个字母 */
  count: number;
};

/** 拖动时在旁边放大显示的字母，跟着上下移 */
function Bubble({ letter, at, count }: BubbleProps) {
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
            <View className="h-14 w-14 items-center justify-center rounded-soft-full bg-soft-brand-solid shadow-soft-lg">
              <Text className="text-soft-3xl font-soft-semibold text-soft-brand-on-solid">
                {shown}
              </Text>
            </View>
          </PopIn>
        </Animated.View>
      </View>
    )
  );
}
