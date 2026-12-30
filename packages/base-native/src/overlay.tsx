import type { ReactNode } from "react";
import type { SharedValue } from "react-native-reanimated";
import type { Motion, PresenceSpeed } from "./motion";

// 这里现在只有类型。阶段 3 的 3A 在本文件里实现 Overlay，参数就是 OverlayProps，规格见 docs/mobile/behavior.md。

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
   * 接着弹别的 Overlay 不用等，它们自己会排队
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

/** 3A 实现的 Overlay 是这个类型；实现以后删掉这一行 */
export type OverlayComponent = (props: OverlayProps) => ReactNode;
