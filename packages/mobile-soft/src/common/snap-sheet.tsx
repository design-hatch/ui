import { type ComponentRef, type ReactNode, useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { GestureDetector, useNativeGesture, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  scrollTo,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Environment } from "./environment";
import { SheetHeader } from "./sheet";
import { DURATION, EASING, move } from "./motion";
import { useSheetSides, WIDEST } from "./use-sides";

/**
 * 面板停在哪一档
 *
 * - `title`：只露出标题那一行
 * - `half`：露出一部分内容，多高由 half 参数定
 * - `full`：全部展开，离上边多远由 top 参数定
 */
export type SnapSheetLevel = "title" | "half" | "full";

export type SnapSheetProps = {
  /** 传文字用默认的字样，传节点原样放 */
  title: ReactNode;
  /** 停在 half 时露出多高的内容，不算标题行和安全区，例如正好四行列表的高度 */
  half: number;
  /** 全部展开时离父级的上边多远，给上面要一直露着的东西留出位置 */
  top: number;
  /** 一开始停在哪一档，默认 half。之后由它自己记着 */
  defaultLevel?: SnapSheetLevel;
  /** 改成 false 就滑出屏幕，例如要换成另一块内容。再显示时停在原来的地方 */
  visible?: boolean;
  /** 传一个 shared value，当前露出多高会一直写进去：悬浮在它上面的按钮跟着走，后面的画面也按它让开 */
  height?: SharedValue<number>;
  /** 列表项直接放，中间用分割线，不套 ListGroup */
  children: ReactNode;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

const LEVELS: readonly SnapSheetLevel[] = ["title", "half", "full"];
/** 松手时按现在的速度再走多久来决定停在哪里，单位秒 */
const GLIDE = 0.15;

/**
 * 停在几档的面板 SnapSheet：从底部露出来，不加遮罩，后面的画面照样能操作；没有关闭按钮，靠上下拖动展开和收起，
 * 能停在只留标题、露出一部分、全部展开三档。后面是地图、相机这类要一直能操作的画面时用；
 * 写在那个画面后面，铺满同一个父级
 */
export function SnapSheet(props: SnapSheetProps) {
  const [area, setArea] = useState(0);
  return (
    <View
      pointerEvents="box-none"
      onLayout={(event) => setArea(event.nativeEvent.layout.height)}
      className="absolute inset-0 items-center overflow-hidden"
    >
      {area > 0 && <SnapPanel {...props} area={area} />}
    </View>
  );
}

type SnapPanelProps = SnapSheetProps & {
  /** 父级有多高，用来算三档各停在哪里 */
  area: number;
};

function SnapPanel({
  title,
  half,
  top,
  defaultLevel = "half",
  visible = true,
  height,
  children,
  testID,
  area,
}: SnapPanelProps) {
  const insets = useSafeAreaInsets();
  const sides = useSheetSides();
  const [level, setLevel] = useState(defaultLevel);
  const [header, setHeader] = useState(68);
  // 量出来之前当作很长
  const [content, setContent] = useState(area);
  const shut = header + insets.bottom;
  const full = Math.max(shut, Math.min(area - top, shut + content));
  const stops = { title: shut, half: Math.min(shut + half, full), full };

  /** 拖到了多高 */
  const pulled = useSharedValue(stops[defaultLevel]);
  /** 0 是滑出了屏幕，1 是露出来 */
  const shown = useSharedValue(visible ? 1 : 0);
  // 屏幕、内容的高度变了，还停在原来那一档
  useEffect(() => pulled.set(stops[level]), [stops.title, stops.half, stops.full]);
  useEffect(() => {
    shown.set(
      visible
        ? withTiming(1, { duration: DURATION.slow, easing: EASING.enter })
        : withTiming(0, { duration: DURATION.normal, easing: EASING.exit }),
    );
  }, [visible, shown]);

  const showing = useDerivedValue(() => pulled.get() * shown.get());
  useAnimatedReaction(
    () => showing.get(),
    (value) => height?.set(value),
  );
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateY: area - showing.get() }],
  }));

  const scroller = useAnimatedRef<ComponentRef<typeof ScrollView>>();
  /** 列表滚过了多少 */
  const offset = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    offset.set(event.contentOffset.y);
    // 往下拉开以后手指又往上推：先把面板推回去，列表不跟着滚
    if (pulled.get() < full && event.contentOffset.y > 0) scrollTo(scroller, 0, 0, false);
  });

  const settle = (next: SnapSheetLevel) => {
    "worklet";
    pulled.set(move(stops[next]));
    // 没有全部展开时列表不能滚，回到最上面，前几条才看得到
    if (next !== "full") scrollTo(scroller, 0, 0, false);
    scheduleOnRN(setLevel, next);
  };

  const scroll = useNativeGesture({ disallowInterruption: true, shouldCancelWhenOutside: false });
  /** 手指按在标题上：不管列表滚到哪里，都是拖面板 */
  const onHeader = useSharedValue(false);
  const pan = usePanGesture({
    activeOffsetY: [-10, 10],
    simultaneousWith: scroll,
    onBegin: (event) => {
      "worklet";
      onHeader.set(event.y < header);
    },
    onUpdate: (event) => {
      "worklet";
      const now = pulled.get();
      // 全部展开后归列表滚；列表滚回顶上再往下拖，才收起面板
      const list = !onHeader.get() && now >= full && (offset.get() > 0 || event.changeY < 0);
      if (!list) pulled.set(Math.min(full, Math.max(shut, now - event.changeY)));
    },
    onDeactivate: (event) => {
      "worklet";
      const now = pulled.get();
      if (now >= full) {
        scheduleOnRN(setLevel, "full");
        return;
      }
      const to = now - event.velocityY * GLIDE;
      const distance = (each: SnapSheetLevel) => Math.abs(stops[each] - to);
      let nearest: SnapSheetLevel = "title";
      for (const each of LEVELS) if (distance(each) < distance(nearest)) nearest = each;
      settle(nearest);
    },
  });

  return (
    <Animated.View
      pointerEvents={visible ? "auto" : "none"}
      style={[
        { position: "absolute", top: 0, width: "100%", maxWidth: WIDEST, height: full },
        slide,
      ]}
      testID={testID}
    >
      <GestureDetector gesture={pan}>
        {/* 影子不往下偏，露在上边的才够明显 */}
        <View
          className="flex-1 rounded-t-soft-3xl bg-soft-bg-raised shadow-[0_0_40px_var(--soft-shadow-lg-color)]"
          style={sides}
        >
          <View onLayout={(event) => setHeader(event.nativeEvent.layout.height)}>
            <SheetHeader title={title} />
          </View>
          <GestureDetector gesture={scroll}>
            <Animated.ScrollView
              ref={scroller}
              bounces={false}
              overScrollMode="never"
              scrollEnabled={level === "full"}
              onScroll={onScroll}
              onContentSizeChange={(_, next) => setContent(next - insets.bottom)}
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingBottom: insets.bottom }}
            >
              <Environment surface="surface">{children}</Environment>
            </Animated.ScrollView>
          </GestureDetector>
        </View>
      </GestureDetector>
    </Animated.View>
  );
}
