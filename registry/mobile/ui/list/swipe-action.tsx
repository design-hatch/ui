import { type ReactNode, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { haptic } from "@/components/ui/haptics";
import { TrashIcon } from "@/components/ui/icons";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { DURATION, EASING, move } from "@/components/ui/motion";
import {
  claimRow,
  closeOpenRow,
  type OpenRow,
  releaseRow,
  touchRow,
} from "@/components/ui/parts/open-row";
import { PressLayer } from "@/components/ui/press-layer";
import { type RowAction, RowActions } from "@/components/ui/row-actions";
import { Text } from "@/components/ui/text";

/** 每个按钮的宽度 */
const BUTTON = 72;
/** “确认删除”的宽度 */
const CONFIRM = 160;
/** 从屏幕左右边缘这么近开始的横滑，留给系统返回 */
const EDGE = 30;
/** 甩得够快就不看滑了多远，单位是每秒 */
const FLING = 500;
/** 认出是横滑之前，手指一般已经走了这么多。这一段不算，不然这一行会突然跳一下 */
const SLOP = 20;
/** 没有删除时，滑过全部按钮以后越拉越紧 */
const RESISTANCE = 0.2;

export type SwipeButtonTone = "neutral" | "brand" | "danger";

const TONES: Record<
  SwipeButtonTone,
  { box: string; pressed?: string; text: string; icon: string }
> = {
  neutral: { box: "bg-ui-bg-sunken", text: "text-ui-text-primary", icon: "text-primary" },
  brand: { box: "bg-ui-brand-muted", text: "text-ui-brand-text", icon: "brand-text" },
  danger: {
    box: "bg-ui-error-solid",
    pressed: "bg-ui-error-solid-pressed",
    text: "text-ui-error-on-solid",
    icon: "error-on-solid",
  },
};

export type SwipeButtonProps = {
  /** 两个字，例如“已读” */
  label: string;
  icon: IconComponent;
  onPress: () => void;
  tone?: SwipeButtonTone;
};

/** 左滑露出的一个按钮 SwipeButton，铺满给它的地方 */
export function SwipeButton({ label, icon: Icon, onPress, tone = "neutral" }: SwipeButtonProps) {
  const look = TONES[tone];
  const color = useColor(look.icon);
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="flex-1">
      {({ pressed }) => (
        <View
          className={cx(
            "flex-1 items-center justify-center gap-1 transition-colors duration-100",
            pressed && look.pressed ? look.pressed : look.box,
          )}
        >
          {!look.pressed && <PressLayer pressed={pressed} />}
          <Icon size={20} color={color} />
          <Text numberOfLines={1} className={cx("text-ui-xs font-medium", look.text)}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

export type SwipeActionProps = {
  /** 从左到右排，加上删除最多三个。点了先收回，再调用 onPress */
  actions?: readonly (Omit<SwipeButtonProps, "tone"> & { tone?: "neutral" | "brand" })[];
  /**
   * 传了才有“删除”，在最右边。点删除或者一直滑到底，都先换成“确认删除”，再点一次、这一行收起以后才调用。
   * 没删成时返回会出错的 Promise，这一行会恢复原样
   */
  onDelete?: () => void | Promise<unknown>;
  /** 一开始就展开，停在操作按钮或“确认删除”上，用来告诉用户这里能左滑。之后由它自己记着 */
  defaultStage?: "open" | "confirm";
  /** 例如正在批量选择 */
  disabled?: boolean;
  /** 一条 ListItem 或 PhotoItem。自己写的条目要用 useRowActions，读屏才用得到这些操作 */
  children: ReactNode;
  testID?: string;
};

type Stage = "closed" | "open" | "confirm";

/**
 * 左滑操作 SwipeAction：包在一条列表项外面，放进 FlatList 或 ListGroup。同一时间只展开一行。
 * 点别处要收回：FlatList 自己会处理；别的页面在最外层写 onTouchStart={closeSwipeAction}，
 * 滚动的容器写 onScrollBeginDrag={closeSwipeAction}
 */
export function SwipeAction({
  actions = [],
  onDelete,
  defaultStage,
  disabled = false,
  children,
  testID,
}: SwipeActionProps) {
  const canDelete = onDelete !== undefined;
  const count = actions.length + (canDelete ? 1 : 0);
  const total = count * BUTTON;
  const { width: screen } = useWindowDimensions();

  /** 停在这个阶段时，这一行往左走了多少 */
  const restAt = (at: Stage) => {
    "worklet";
    return at === "closed" ? 0 : at === "open" ? -total : -CONFIRM;
  };
  const [stage, setStage] = useState<Stage>(defaultStage ?? "closed");
  /** 右边已经换成“确认删除”。收回的过程里不变回去，下次展开才换 */
  const [asking, setAsking] = useState(defaultStage === "confirm");
  const [leaving, setLeaving] = useState(false);

  /** 这一行往左走了多少，不大于 0 */
  const offset = useSharedValue(restAt(stage));
  /** 删除按钮盖住了多少别的按钮，1 是全部 */
  const spread = useSharedValue(stage === "confirm" ? 1 : 0);
  const width = useSharedValue(0);
  const height = useSharedValue(0);
  /** 确认删除以后从 1 到 0 */
  const left = useSharedValue(1);
  const settled = useSharedValue<Stage>(stage);

  const settle = (next: Stage) => {
    "worklet";
    settled.set(next);
    offset.set(move(restAt(next)));
    // 收回时不变，免得一边往回走一边又露出别的按钮
    if (next !== "closed") spread.set(move(next === "confirm" ? 1 : 0));
  };
  const go = (next: Stage) => {
    settle(next);
    setStage(next);
    if (next !== "closed") setAsking(next === "confirm");
  };

  const latest = useRef(go);
  useEffect(() => {
    latest.current = go;
  });
  const [row] = useState<OpenRow>(() => ({ close: () => latest.current("closed") }));
  useEffect(() => {
    if (stage === "closed") releaseRow(row);
    else claimRow(row);
  }, [stage, row]);
  useEffect(() => () => releaseRow(row), [row]);

  /**
   * 手指按下的位置。滑了多远用它来算，不用 translationX：iOS 会丢掉认出横滑之前走的那一段，
   * 应用刚打开、正卡着的时候能丢掉大半，明明滑够了却又收回去
   */
  const down = useSharedValue(0);
  const from = useSharedValue(0);
  const ignored = useSharedValue(false);
  const half = useSharedValue(false);
  const full = useSharedValue(false);
  const start = () => {
    claimRow(row);
    if (stage === "closed") setAsking(false);
  };
  const pan = usePanGesture({
    enabled: !disabled && !leaving && count > 0,
    // 竖着滑留给列表滚动；收着的时候往右滑也不管
    activeOffsetX: stage === "closed" ? -10 : [-10, 10],
    failOffsetX: stage === "closed" ? 10 : [-screen, screen],
    failOffsetY: [-10, 10],
    onBegin: (event) => {
      "worklet";
      down.set(event.absoluteX);
    },
    onActivate: (event) => {
      "worklet";
      const x = down.get();
      ignored.set(x < EDGE || x > screen - EDGE);
      if (ignored.get()) return;
      if (settled.get() === "closed") spread.set(0);
      from.set(offset.get() - Math.max(-SLOP, Math.min(SLOP, event.absoluteX - x)));
      half.set(-offset.get() > total / 2);
      full.set(settled.get() === "confirm");
      scheduleOnRN(start);
    },
    onUpdate: (event) => {
      "worklet";
      if (ignored.get()) return;
      const next = Math.min(0, from.get() + event.absoluteX - down.get());
      const extra = next + total;
      offset.set(extra < 0 && !canDelete ? extra * RESISTANCE - total : next);

      const past = -next > total / 2;
      if (past !== half.get()) {
        half.set(past);
        if (past) scheduleOnRN(haptic, "threshold");
      }
      if (!canDelete || settled.get() === "confirm") return;
      // 按钮全露出来以后还要再滑一段，才算滑到底
      const end = -next > Math.max(width.get() * 0.6, total + 40);
      if (end === full.get()) return;
      full.set(end);
      spread.set(move(end ? 1 : 0));
      scheduleOnRN(setAsking, end);
    },
    onDeactivate: (event) => {
      "worklet";
      if (ignored.get()) return;
      const fast = Math.abs(event.velocityX) > FLING;
      const opening = fast ? event.velocityX < 0 : half.get();
      const next = !opening ? "closed" : full.get() ? "confirm" : "open";
      settle(next);
      scheduleOnRN(setStage, next);
    },
  });

  const remove = () => {
    if (leaving) return;
    setLeaving(true);
    left.set(
      withTiming(0, { duration: DURATION.normal, easing: EASING.exit }, (finished) => {
        if (finished) scheduleOnRN(finish);
      }),
    );
  };
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const finish = async () => {
    try {
      await onDelete?.();
    } catch {
      // 没删成，下面恢复原样；怎么提示由使用方决定
    }
    // 使用方删掉这一条以后，要等下一次渲染才会卸载
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!mounted.current) return;
        offset.set(0);
        left.set(move(1));
        settled.set("closed");
        setStage("closed");
        setLeaving(false);
      }),
    );
  };

  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));
  const strip = useAnimatedStyle(() => ({ width: Math.max(0, -offset.get()) }));
  const danger = useAnimatedStyle(() => {
    const begin = (1 - spread.get()) * (total - BUTTON);
    return { left: begin, width: Math.max(BUTTON, -offset.get() - begin) };
  });
  const collapse = useAnimatedStyle(() => ({
    opacity: left.get(),
    // 平时由内容撑开。不能只在删除时才加这个样式：拿掉以后高度会留在 0
    height: left.get() === 1 ? "auto" : left.get() * height.get(),
  }));

  const ask = () => {
    go("confirm");
    AccessibilityInfo.announceForAccessibilityWithOptions("要删除，请再选“确认删除”", {
      queue: true,
    });
  };
  const spoken: RowAction[] = disabled
    ? []
    : stage === "confirm"
      ? [
          { name: "confirm-delete", label: "确认删除", onPress: remove },
          { name: "cancel-delete", label: "取消删除", onPress: () => go("closed") },
        ]
      : [
          ...actions.map(({ label, onPress }) => ({ name: label, label, onPress })),
          ...(canDelete ? [{ name: "delete", label: "删除", onPress: ask }] : []),
        ];

  return (
    <Animated.View style={[styles.clip, collapse]} testID={testID}>
      <GestureDetector gesture={pan}>
        <View
          collapsable={false}
          onTouchStart={() => touchRow(row)}
          onLayout={({ nativeEvent: { layout } }) => {
            width.set(layout.width);
            // 外层收到 0 时，这里也会报 0，不能记下来
            if (left.get() === 1) height.set(layout.height);
          }}
        >
          <Animated.View style={slide}>
            <RowActions actions={spoken}>{children}</RowActions>
            {stage !== "closed" && (
              // 展开时点这一行是收回，不是打开它。读屏用上面的操作，不念这一块
              <Pressable
                accessible={false}
                importantForAccessibility="no"
                onPress={() => go("closed")}
                style={StyleSheet.absoluteFill}
              />
            )}
          </Animated.View>
          <Animated.View
            accessibilityElementsHidden={stage === "closed"}
            importantForAccessibility={stage === "closed" ? "no-hide-descendants" : "auto"}
            style={[styles.strip, strip]}
          >
            <View className="absolute inset-y-0 left-0 w-full flex-row" style={{ minWidth: total }}>
              {actions.map((action, index) => (
                <View
                  key={action.label}
                  // 没有删除时，多滑出来的一段由最后一个按钮铺满
                  className={cx("w-18", !canDelete && index === count - 1 && "grow")}
                >
                  <SwipeButton
                    {...action}
                    onPress={() => {
                      go("closed");
                      action.onPress();
                    }}
                  />
                </View>
              ))}
            </View>
            {canDelete && (
              <Animated.View style={[styles.danger, danger]}>
                <SwipeButton
                  tone="danger"
                  icon={TrashIcon}
                  label={asking ? "确认删除" : "删除"}
                  onPress={stage === "confirm" ? remove : () => go("confirm")}
                />
              </Animated.View>
            )}
          </Animated.View>
        </View>
      </GestureDetector>
    </Animated.View>
  );
}

/** 收回展开的那一行。按下就落在那一行里时不收，所以可以放心写在页面最外层的 onTouchStart 上 */
export function closeSwipeAction() {
  closeOpenRow();
}

const styles = StyleSheet.create({
  clip: { overflow: "hidden" },
  strip: { position: "absolute", top: 0, bottom: 0, right: 0, overflow: "hidden" },
  danger: { position: "absolute", top: 0, bottom: 0 },
});
