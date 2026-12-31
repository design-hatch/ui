import {
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import { KeyboardReady } from "../input/internal/keyboard-ready";
import type { Motion, PresenceSpeed } from "../motion/motion";
import { OverlayOpen } from "./internal/overlay-open";
import { cancelLeaving, gone, startLeaving, waitTurn } from "./internal/overlay-queue";
import { Outer, useOverlayScope } from "./internal/overlay-scope";

export type OverlayProps = {
  visible: boolean;
  /** 所在组件库的那一份动效，出现和离开按它计时 */
  motion: Motion;
  /** 出现用哪一档：从屏幕边缘滑入的用 slow，淡入的用 normal。默认 normal，离开自动快一档 */
  speed?: PresenceSpeed;
  /**
   * 遮罩画成什么样，由组件库传一个铺满的元素，例如一层半透明的底色。它跟着 progress 淡入淡出，读屏不念。
   * 不传就看不见遮罩，点别处照样调用 onDismiss，例如气泡提示
   */
  backdrop?: ReactNode;
  /** 点遮罩、按 Android 返回键时调用。不传就是都不响应 */
  onDismiss?: () => void;
  /**
   * Android 返回键和读屏的返回手势，默认和 onDismiss 一样。两者不一样时才传，例如对话框点遮罩不关闭、返回键等于“取消”。
   * 一次只退一步：有几层浮层时只有最上面那层收到
   */
  onBack?: () => void;
  /**
   * 完全收起、里面的内容卸载以后调用一次。要接着弹系统的相册、分享面板时放在这里：iOS 上浮层没收完它们弹不出来。
   * 接着弹别的 Overlay 不用等，它们自己会排队。没轮到出现就被关掉的不会调用
   */
  onClosed?: () => void;
  /** 里面有输入框时打开，内容会让开键盘 */
  avoidKeyboard?: boolean;
  /**
   * 浮层里的内容。progress 从 0 到 1 是出现，回到 0 是离开，怎么动由组件库写（滑入、放大、淡入）。
   * 离开的过程里沿用最后一次打开时的内容，这期间参数变了不会重新渲染：使用方关闭时常会同时清掉数据。
   * 要叠在这个浮层上面的浮层，写在这里面
   */
  children: (progress: SharedValue<number>) => ReactNode;
};

export type OverlayScopeProps = {
  /** 是不是正在看的那一页，用导航库时传它的 useIsFocused() */
  active: boolean;
  children: ReactNode;
};

/**
 * 包住导航库管的一页：不在看的时候，里面的浮层都收起来，回来时还没关的再出现。
 * 不包的话，换页后旧页面的浮层在 iOS 上仍盖着新页面，新页面的浮层出不来。用 TabScenes 换页的已经包好了
 */
export function OverlayScope({ active, children }: OverlayScopeProps): ReactNode {
  const { scope } = useOverlayScope(active);
  return <Outer value={scope}>{children}</Outer>;
}

/** 等系统撤完窗口：先等 React 把改动交出去，再等界面线程画完两帧。返回的函数用来取消 */
function afterWindowGone(run: () => void): () => void {
  let canceled = false;
  const finish = () => {
    if (!canceled) run();
  };
  setTimeout(() => {
    scheduleOnUI(() => {
      "worklet";
      requestAnimationFrame(() => requestAnimationFrame(() => scheduleOnRN(finish)));
    });
  });
  return () => {
    canceled = true;
  };
}

/**
 * 放在 Modal 里面，Modal 不再渲染内容时通知。
 * 不用 Modal 的 onDismiss：Android 没有；iOS 上原生视图会复用，上一个窗口的通知可能发给下一个，自己的反而收不到
 */
function WindowEnd({ onEnd }: { onEnd: () => void }) {
  useEffect(() => onEnd, [onEnd]);
  return null;
}

/** 前面那个还开着，这一个要等它收完，只在 iOS 上会这样：多半是写错了地方，开发版里提醒 */
function warnBlocked() {
  if (!__DEV__) return;
  console.warn(
    "有一个浮层正开着，后打开的这个要等它收完才会出现。要叠在它上面，就写到它的 children 里面；要换成这个，先关掉前一个。",
  );
}

/** Android 的窗口显示出来以后，等多久才能弹键盘，单位毫秒。系统不通知，实际要几十毫秒，留足余量 */
const KEYBOARD_WAIT = 300;

/**
 * 浮层：盖住整个屏幕的一层，弹层、对话框、抽屉、菜单都放在它里面，出现和离开由它计时。
 * 要叠在一个开着的浮层上面，就写在那个浮层里面；要换成另一个，先关掉前一个，后一个会等它撤完再出现。
 * 写在外面又不关前一个的，两个系统不一样：iOS 上要等前一个撤完才出现，Android 上直接叠上去
 */
export function Overlay({
  visible,
  motion,
  speed = "normal",
  backdrop,
  onDismiss,
  onBack = onDismiss,
  onClosed,
  avoidKeyboard = false,
  children,
}: OverlayProps): ReactNode {
  const [key] = useState(() => ({}));
  const { open: outerOpen, nested, setInner: setOuterInner } = useContext(Outer);
  const wanted = visible && outerOpen;
  // 轮到它了没有：前面的还没撤完时，先不打开
  const [turn, setTurn] = useState(false);
  const open = wanted && turn;
  // Modal 显示出来以后才开始动画，不然开头几帧看不到
  const [shown, setShown] = useState(false);
  const { mounted, progress } = motion.usePresence(open, { speed, ready: shown });
  const [keyboardReady, setKeyboardReady] = useState(Platform.OS !== "android");
  useEffect(() => {
    if (Platform.OS !== "android" || !shown) return;
    const timer = setTimeout(() => setKeyboardReady(true), KEYBOARD_WAIT);
    return () => {
      clearTimeout(timer);
      setKeyboardReady(false);
    };
  }, [shown]);
  // iOS 上先撤外层的话，系统撤掉的是它上面的那个，外层会留在屏幕上挡住操作
  const [inner, setInner] = useState(0);
  const needed = mounted || inner > 0;
  if (turn && !wanted && !needed) setTurn(false);
  // 窗口还占着屏幕：从要显示开始，到系统撤完为止
  const [up, setUp] = useState(false);
  if (needed && !up) setUp(true);
  if (shown && !up) setShown(false);
  // 离开以后才用到，那时要的是最新的
  const latest = useRef({ wanted, onClosed });
  useLayoutEffect(() => {
    latest.current = { wanted, onClosed };
  }, [wanted, onClosed]);
  const [stillOpen] = useState(() => () => latest.current.wanted);
  const [onEnd] = useState(() => () => {
    latest.current.onClosed?.();
    afterWindowGone(() => setUp(false));
  });

  useEffect(() => {
    if (!open) return;
    cancelLeaving(key);
    return () => startLeaving(key);
  }, [open, key]);
  useEffect(() => {
    if (!up) gone(key);
  }, [up, key]);
  // 轮到了、还没打开就又被关掉的，up 没有变过，也要让给后面的
  useEffect(() => {
    if (!up && !wanted) gone(key);
  }, [up, wanted, key]);
  // 从没显示出来过的，系统不会通知撤完，自己放行
  useEffect(() => {
    if (!up || needed || shown) return;
    return afterWindowGone(() => setUp(false));
  }, [up, needed, shown]);
  useEffect(() => {
    if (!up) return;
    setOuterInner((count) => count + 1);
    return () => {
      afterWindowGone(() => setOuterInner((count) => count - 1));
    };
  }, [up, setOuterInner]);
  // 整个组件被卸载时 up 不再变化，自己放行。严格模式会假装卸载再装回来，装回来就不放行了
  const cancelUnmount = useRef(() => {});
  useEffect(() => {
    cancelUnmount.current();
    return () => {
      cancelUnmount.current = afterWindowGone(() => gone(key));
    };
  }, [key]);
  useEffect(() => {
    if (!wanted) return;
    return waitTurn(key, {
      nested,
      stacks: Platform.OS === "android",
      onTurn: () => setTurn(true),
      onBlocked: warnBlocked,
    });
  }, [wanted, nested, key]);

  // 离开的动画里沿用最后一次打开时的内容：使用方关闭时常会同时清掉数据
  const [content, setContent] = useState(() => children);
  if (open && content !== children) setContent(() => children);

  const context = useMemo(() => ({ open, nested: true, setInner }), [open]);
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));
  // 离开完就看不见。弹层只滑到键盘后面，窗口撤掉时键盘先收，不藏起来会露出一下
  const inside = useAnimatedStyle(() => ({ opacity: progress.get() === 0 ? 0 : 1 }));

  return (
    <Modal
      visible={needed}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onShow={() => setShown(true)}
      onRequestClose={onBack}
    >
      {/* Modal 是单独的窗口，Android 上里面的手势要有自己的根 */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        <WindowEnd onEnd={onEnd} />
        <Animated.View style={[StyleSheet.absoluteFill, fade]}>
          {/* 读屏用关闭按钮或返回手势离开，不念遮罩 */}
          <Pressable
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            onPress={onDismiss}
            style={{ flex: 1 }}
          >
            {backdrop}
          </Pressable>
        </Animated.View>
        <KeyboardAvoidingView
          enabled={avoidKeyboard}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          pointerEvents="box-none"
          style={{ flex: 1 }}
        >
          <Animated.View
            accessibilityViewIsModal
            onAccessibilityEscape={onBack}
            pointerEvents="box-none"
            style={[{ flex: 1 }, inside]}
          >
            <KeyboardReady value={keyboardReady}>
              <OverlayOpen value={stillOpen}>
                <Outer value={context}>{content(progress)}</Outer>
              </OverlayOpen>
            </KeyboardReady>
          </Animated.View>
        </KeyboardAvoidingView>
        {/* 离开时盖住内容，免得按钮点两次。不用 pointerEvents：iOS 上会让输入框马上失焦，键盘一收内容就跳。
            不写 collapsable，这个空的 View 会被省掉，挡不住 */}
        {!open && <View collapsable={false} style={StyleSheet.absoluteFill} />}
      </GestureHandlerRootView>
    </Modal>
  );
}
