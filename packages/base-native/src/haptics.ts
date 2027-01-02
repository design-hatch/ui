/*
 * 震动：哪些时机震、两个系统上各怎么震。应用有自己的震动封装时，在这里登记。
 *
 * 单独做成一个入口：单独用基础库、又不引用它的应用可以不装 expo-haptics。
 */

import {
  AndroidHaptics,
  impactAsync,
  ImpactFeedbackStyle,
  notificationAsync,
  NotificationFeedbackType,
  performAndroidHapticsAsync,
  selectionAsync,
} from "expo-haptics";
import { Platform } from "react-native";

/** 每种时机在两个系统上各用哪种预设的震动。普通按钮、切换页面、滚动和打字都不震 */
const HAPTICS = {
  /** 连续选值时换了一格 */
  tick: { ios: selectionAsync, android: AndroidHaptics.Segment_Tick },

  /** 拖过了界线，现在松手就会生效 */
  threshold: {
    ios: () => impactAsync(ImpactFeedbackStyle.Light),
    // expo-haptics 没有 GESTURE_THRESHOLD_ACTIVATE，用同一组里的 GESTURE_START
    android: AndroidHaptics.Gesture_Start,
  },

  /** 长按生效 */
  "long-press": {
    ios: () => impactAsync(ImpactFeedbackStyle.Medium),
    android: AndroidHaptics.Long_Press,
  },

  /** 识别到了要找的东西 */
  detect: {
    ios: () => impactAsync(ImpactFeedbackStyle.Light),
    android: AndroidHaptics.Confirm,
  },

  /** 重要的提交成功 */
  success: {
    ios: () => notificationAsync(NotificationFeedbackType.Success),
    android: AndroidHaptics.Confirm,
  },

  /** 重要的提交失败 */
  error: {
    ios: () => notificationAsync(NotificationFeedbackType.Error),
    android: AndroidHaptics.Reject,
  },
} as const;

/** 什么时候震，每一种的意思写在上面的表里 */
export type HapticMoment = keyof typeof HAPTICS;

/** 项目自己的震动封装：收到时机，自己决定怎么震 */
export type HapticHandler = (moment: HapticMoment) => void;

let registered: HapticHandler | null = null;

/** 应用启动时登记自己的震动封装，之后都交给它，组件库一起换；传 null 换回默认的 */
export function setHaptics(handler: HapticHandler | null): void {
  registered = handler;
}

/**
 * 震一下，跟随手机的震动开关。组件库在该震的时候调用；
 * 基础库里的手势自己不震，只通过回调告诉组件库到了时机
 */
export function haptic(moment: HapticMoment): void {
  if (registered) return registered(moment);

  const { ios, android } = HAPTICS[moment];
  // 震动只是附加的反馈，设备不支持时忽略
  (Platform.OS === "ios" ? ios() : performAndroidHapticsAsync(android)).catch(() => {});
}
