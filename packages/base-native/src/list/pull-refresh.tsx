import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  ScrollView,
  type ScrollViewProps,
} from "react-native";
import {
  GestureDetector,
  useNativeGesture,
  usePanGesture,
  useSimultaneousGestures,
} from "react-native-gesture-handler";
import Animated, {
  scrollTo,
  type SharedValue,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Motion } from "../motion/motion";
import { pullDown } from "./internal/pull-distance";

/** 结果停多久，单位毫秒 */
const STAY = 1000;
/** iOS 滚到头以后还能继续拉，直接用它；Android 拉不动，自己跟着手指挪 */
const BOUNCES = Platform.OS === "ios";

type ScrollRef = ComponentRef<typeof ScrollView>;

/**
 * 下拉刷新到哪一步，每一步那一行画什么由组件库定
 *
 * - `pulling`：正在往下拉，还没拉够，松手就收回去
 * - `ready`：拉够了，松手就开始刷新
 * - `refreshing`：正在刷新，停在状态那一行的高度
 * - `success`：更新了，停一下再收起
 * - `error`：没更新成，停一下再收起
 */
export type PullPhase = "pulling" | "ready" | "refreshing" | "success" | "error";

export type PullRefreshProps = Omit<ScrollViewProps, "refreshControl" | "bounces" | "ref"> & {
  /** 所在组件库的那一份动效：松手后停住、收起时用 */
  motion: Motion;
  /** 松手以后调用。返回的 Promise 完成是 success，出错是 error */
  onRefresh: () => Promise<unknown>;
  /** 一打开就刷新一次，之后再改不算 */
  defaultRefreshing?: boolean;
  /** 状态那一行多高。拉开超过这么多就可以松手，刷新时也停在这里 */
  statusHeight: number;
  /** 每个阶段的那一行画成什么样，高度是 statusHeight */
  status: (phase: PullPhase) => ReactNode;
  /** 拉到可以松手时调用，组件库在这里震一下。推回去再拉过来会再调用 */
  onReady?: () => void;
  /** 里面那个滚动区的引用，用来从外面滚动，例如回到顶部 */
  ref?: Ref<ScrollRef>;
};

/**
 * 能下拉刷新的 ScrollView：什么时候可以松手、刷新时停在哪、结果停多久。规格见 docs/mobile/behavior.md。
 * 返回叠着的两层，不带外框：外面要有一个有固定高度、裁掉多余部分的容器
 */
export function PullRefresh({
  motion,
  onRefresh,
  defaultRefreshing = false,
  statusHeight,
  status,
  onReady,
  ref,
  onScroll,
  onScrollBeginDrag,
  onScrollEndDrag,
  ...props
}: PullRefreshProps): ReactNode {
  const {
    move,
    duration: { normal },
  } = motion;
  const [phase, setPhase] = useState<PullPhase>(defaultRefreshing ? "refreshing" : "pulling");
  /** iOS 自己拉开了多少 */
  const native = useSharedValue(0);
  /** 我们撑开了多少：Android 跟着手指走，刷新时停在 statusHeight */
  const held = useSharedValue(defaultRefreshing ? statusHeight : 0);
  const offset = useSharedValue(0);
  const dragging = useSharedValue(false);
  const ready = useSharedValue(false);
  /** 正在刷新或者显示结果，这时再拉不会重来 */
  const busy = useSharedValue(defaultRefreshing);

  const latest = useRef(onRefresh);
  useEffect(() => {
    latest.current = onRefresh;
  }, [onRefresh]);
  const load = useCallback(() => {
    latest.current().then(
      () => setPhase("success"),
      () => setPhase("error"),
    );
  }, []);
  const refresh = () => {
    setPhase("refreshing");
    load();
  };
  // 只在一开始刷新一次，后面再改 defaultRefreshing 不算
  const started = useRef(!defaultRefreshing);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    load();
  }, [load]);
  const cross = (enough: boolean) => {
    setPhase(enough ? "ready" : "pulling");
    if (enough) onReady?.();
  };

  const finished = phase === "success" || phase === "error";
  useEffect(() => {
    if (!finished) return;
    const close = setTimeout(() => held.set(move(0)), STAY);
    const reset = setTimeout(() => {
      busy.set(false);
      setPhase("pulling");
    }, STAY + normal);
    return () => {
      clearTimeout(close);
      clearTimeout(reset);
    };
  }, [finished, held, busy, move, normal]);

  const track = (pulled: number) => {
    "worklet";
    const enough = pulled > statusHeight;
    if (busy.get() || enough === ready.get()) return;
    ready.set(enough);
    scheduleOnRN(cross, enough);
  };
  const release = () => {
    "worklet";
    if (busy.get()) return;
    if (ready.get()) {
      ready.set(false);
      busy.set(true);
      scheduleOnRN(refresh);
      held.set(BOUNCES ? statusHeight : move(statusHeight));
    } else held.set(move(0));
  };

  const scroller = useAnimatedRef<ScrollRef>();
  const attach = useCallback(
    (instance: ScrollRef | null) => {
      scroller(instance);
      if (typeof ref === "function") ref(instance);
      else if (ref) ref.current = instance;
    },
    [scroller, ref],
  );
  const events = useAnimatedScrollHandler({
    onBeginDrag: () => {
      dragging.set(true);
    },
    onScroll: ({ contentOffset: { y } }) => {
      offset.set(y);
      if (BOUNCES) {
        native.set(Math.max(0, -y));
        // 惯性滚到头也会弹出一截，那不算下拉
        if (dragging.get()) track(native.get());
      } else if (held.get() > 0 && y > 0 && !busy.get()) {
        // 拉开以后往回推，先收起空出来的这一截，列表不跟着滚
        scrollTo(scroller, 0, 0, false);
      }
    },
    onEndDrag: () => {
      dragging.set(false);
      if (BOUNCES) release();
    },
  });

  // 刷新时停住：系统往回弹多少，我们就补上多少，中间不会跳
  const list = useAnimatedStyle(() => ({
    transform: [{ translateY: Math.max(0, held.get() - native.get()) }],
  }));
  const row = useAnimatedStyle(() => ({
    transform: [{ translateY: Math.max(held.get(), native.get()) - statusHeight }],
  }));

  const content = (
    <Scroller
      {...props}
      ref={attach}
      scrollEventThrottle={1}
      // Android 滚到头的拉伸效果会和下拉叠在一起
      overScrollMode="never"
      listeners={{ onScroll, onScrollBeginDrag, onScrollEndDrag }}
      onScroll={events}
    />
  );
  return (
    <>
      <Animated.View
        style={[{ position: "absolute", top: 0, left: 0, right: 0, height: statusHeight }, row]}
      >
        {status(phase)}
      </Animated.View>
      <Animated.View style={[{ flex: 1 }, list]}>
        {BOUNCES ? (
          content
        ) : (
          <DragDown offset={offset} held={held} busy={busy} onPull={track} onRelease={release}>
            {content}
          </DragDown>
        )}
      </Animated.View>
    </>
  );
}

type DragDownProps = {
  /** 列表滚了多少 */
  offset: SharedValue<number>;
  /** 已经撑开多少 */
  held: SharedValue<number>;
  /** 正在刷新，或者结果还没收起，这时不能再拉 */
  busy: SharedValue<boolean>;
  /** 手指每动一下调用，参数是撑开了多少 */
  onPull: (pulled: number) => void;
  /** 松手时调用 */
  onRelease: () => void;
  /** 能滚动的内容 */
  children: ReactNode;
};

/** Android 用：列表滚到顶以后继续往下拖，跟着手指撑开 */
function DragDown({ offset, held, busy, onPull, onRelease, children }: DragDownProps) {
  /** 从手指走到哪里开始算下拉 */
  const from = useSharedValue(0);
  const scroll = useNativeGesture({ disallowInterruption: true, shouldCancelWhenOutside: false });
  const pan = usePanGesture({
    activeOffsetY: 10,
    failOffsetX: [-10, 10],
    onActivate: (event) => {
      "worklet";
      from.set(event.translationY);
    },
    onUpdate: (event) => {
      "worklet";
      if (busy.get()) return;
      const next = pullDown({
        translation: event.translationY,
        from: from.get(),
        held: held.get(),
        offset: offset.get(),
      });
      from.set(next.from);
      held.set(next.held);
      onPull(next.held);
    },
    onDeactivate: () => {
      "worklet";
      onRelease();
    },
  });
  const gesture = useSimultaneousGestures(pan, scroll);
  return <GestureDetector gesture={gesture}>{children}</GestureDetector>;
}

type ScrollListener = ((event: NativeSyntheticEvent<NativeScrollEvent>) => void) | undefined;

type ScrollerProps = Omit<ScrollViewProps, "ref"> & {
  /** 滚动区的引用 */
  ref?: Ref<ScrollRef>;
  /** 使用方和虚拟列表自己的滚动监听，按事件名传 */
  listeners: Record<"onScroll" | "onScrollBeginDrag" | "onScrollEndDrag", ScrollListener>;
};

/** 动画用的滚动事件会占掉 onScroll 这几个属性，使用方和虚拟列表自己的监听从 listeners 传进来 */
const Scroller = Animated.createAnimatedComponent(function Scroller({
  listeners,
  ...props
}: ScrollerProps) {
  return <ScrollView {...props} {...listeners} />;
});
